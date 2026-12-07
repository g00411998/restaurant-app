const express = require('express');
const mongoose = require('mongoose');
const { Dish } = require('../models/Dish');
const { Order, ORDER_STATUSES } = require('../models/Order');
const { toList, roundToCents, startOfToday } = require('../utils/queryHelpers');
const { listCollectionSlots, describeCollectionTimeProblem } = require('../utils/collectionTimes');

const orderRouter = express.Router();

function sendOrderNotFound(res) {
  return res.status(404).json({ message: 'We could not find that order. It may have been cancelled.' });
}

orderRouter.get('/', async (req, res) => {
  const requestedStatuses = toList(req.query.status).filter((status) => ORDER_STATUSES.includes(status));
  const orderFilter = requestedStatuses.length > 0 ? { status: { $in: requestedStatuses } } : {};

  const orders = await Order.find(orderFilter).sort({ collectAt: 1, createdAt: 1 });
  res.json(orders);
});

orderRouter.get('/collection-slots', (req, res) => {
  res.json(listCollectionSlots());
});

orderRouter.get('/summary', async (req, res) => {
  const totalsByStatus = await Order.aggregate([
    { $match: { createdAt: { $gte: startOfToday() } } },
    { $group: { _id: '$status', orderCount: { $sum: 1 }, takings: { $sum: '$totalPrice' } } },
  ]);

  const ordersByStatus = Object.fromEntries(ORDER_STATUSES.map((status) => [status, 0]));
  let ordersToday = 0;
  let takingsToday = 0;

  for (const { _id: status, orderCount, takings } of totalsByStatus) {
    ordersByStatus[status] = orderCount;
    ordersToday += orderCount;
    takingsToday += takings;
  }

  res.json({
    ordersToday,
    takingsToday: roundToCents(takingsToday),
    averageOrderValue: ordersToday > 0 ? roundToCents(takingsToday / ordersToday) : 0,
    ordersByStatus,
  });
});

orderRouter.get('/:orderId', async (req, res) => {
  const order = await Order.findById(req.params.orderId);

  if (!order) {
    return sendOrderNotFound(res);
  }

  res.json(order);
});

orderRouter.post('/', async (req, res) => {
  const { customerName, phone, collectAt, orderNote, lines: requestedLines } = req.body ?? {};

  if (!Array.isArray(requestedLines) || requestedLines.length === 0) {
    return res.status(400).json({ message: 'An order needs at least one dish' });
  }

  const requestedDishIds = requestedLines.map((line) => line?.dishId);

  if (!requestedDishIds.every((dishId) => mongoose.isObjectIdOrHexString(dishId))) {
    return res.status(400).json({ message: 'One of the dishes in this order is not valid' });
  }

  const collectionTimeProblem = describeCollectionTimeProblem(collectAt);

  if (collectionTimeProblem) {
    return res.status(400).json({ message: collectionTimeProblem });
  }

  const availableDishes = await Dish.find({ _id: { $in: requestedDishIds }, isAvailable: true });
  const dishesById = new Map(availableDishes.map((dish) => [dish.id, dish]));
  const unavailableDishIds = requestedDishIds.filter((dishId) => !dishesById.has(String(dishId)));

  if (unavailableDishIds.length > 0) {
    return res.status(409).json({
      message: 'Some dishes in your basket are no longer available',
      unavailableDishIds,
    });
  }

  const orderLines = requestedLines.map((line) => {
    const dish = dishesById.get(String(line.dishId));
    return {
      dish: dish._id,
      name: dish.name,
      category: dish.category,
      unitPrice: dish.price,
      quantity: line.quantity,
    };
  });

  const totalPrice = roundToCents(
    orderLines.reduce((runningTotal, line) => runningTotal + line.unitPrice * Number(line.quantity), 0)
  );

  const placedOrder = await Order.create({
    customerName,
    phone,
    collectAt,
    orderNote,
    lines: orderLines,
    totalPrice,
  });
  res.status(201).json(placedOrder);
});

orderRouter.patch('/:orderId/advance', async (req, res) => {
  const order = await Order.findById(req.params.orderId);

  if (!order) {
    return sendOrderNotFound(res);
  }

  if (!order.moveToNextStatus()) {
    return res.status(409).json({ message: 'This order has already been collected' });
  }

  await order.save();
  res.json(order);
});

orderRouter.delete('/:orderId', async (req, res) => {
  const order = await Order.findById(req.params.orderId);

  if (!order) {
    return sendOrderNotFound(res);
  }

  if (order.status === 'collected') {
    return res.status(409).json({ message: 'Collected orders cannot be cancelled' });
  }

  await order.deleteOne();
  res.json({ cancelledOrderId: order._id });
});

module.exports = orderRouter;
