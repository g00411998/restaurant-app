const express = require('express');
const { Dish, DISH_CATEGORIES, MENU_TAGS, ALLERGENS, MAX_SPICE_LEVEL } = require('../models/Dish');
const { Order } = require('../models/Order');
const { toList, escapeForRegex } = require('../utils/queryHelpers');

const dishRouter = express.Router();

const EDITABLE_DISH_FIELDS = [
  'name',
  'description',
  'category',
  'price',
  'tags',
  'spiceLevel',
  'allergens',
  'imageUrl',
  'isAvailable',
];

function pickDishFields(requestBody = {}) {
  return Object.fromEntries(
    EDITABLE_DISH_FIELDS
      .filter((field) => requestBody[field] !== undefined)
      .map((field) => [field, requestBody[field]])
  );
}

function buildMenuFilter({ category, tag, avoid, maxSpice, search }) {
  const menuFilter = {};

  if (typeof category === 'string' && category) {
    menuFilter.category = category;
  }

  const requiredTags = toList(tag);
  if (requiredTags.length > 0) {
    menuFilter.tags = { $all: requiredTags };
  }

  const avoidedAllergens = toList(avoid);
  if (avoidedAllergens.length > 0) {
    menuFilter.allergens = { $nin: avoidedAllergens };
  }

  const spiceLimit = Number.parseInt(maxSpice, 10);
  if (spiceLimit >= 0 && spiceLimit < MAX_SPICE_LEVEL) {
    menuFilter.spiceLevel = { $lte: spiceLimit };
  }

  if (typeof search === 'string' && search.trim()) {
    const searchPattern = { $regex: escapeForRegex(search.trim()), $options: 'i' };
    menuFilter.$or = [{ name: searchPattern }, { description: searchPattern }];
  }

  return menuFilter;
}

function sendDishNotFound(res) {
  return res.status(404).json({ message: 'That dish is not on the menu' });
}

dishRouter.get('/', async (req, res) => {
  const dishes = await Dish.find(buildMenuFilter(req.query)).sort({ name: 1 });
  res.json(dishes);
});

dishRouter.get('/options', (req, res) => {
  res.json({ categories: DISH_CATEGORIES, tags: MENU_TAGS, allergens: ALLERGENS, maxSpiceLevel: MAX_SPICE_LEVEL });
});

dishRouter.get('/popular', async (req, res) => {
  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const limit = requestedLimit > 0 ? Math.min(requestedLimit, 10) : 3;

  const popularDishes = await Order.aggregate([
    { $unwind: '$lines' },
    { $group: { _id: '$lines.dish', portionsSold: { $sum: '$lines.quantity' } } },
    { $lookup: { from: Dish.collection.name, localField: '_id', foreignField: '_id', as: 'dish' } },
    { $unwind: '$dish' },
    { $sort: { portionsSold: -1, 'dish.name': 1 } },
    { $limit: limit },
    {
      $project: {
        _id: 0,
        dishId: '$_id',
        name: '$dish.name',
        category: '$dish.category',
        portionsSold: 1,
      },
    },
  ]);

  res.json(popularDishes);
});

dishRouter.get('/:dishId', async (req, res) => {
  const dish = await Dish.findById(req.params.dishId);

  if (!dish) {
    return sendDishNotFound(res);
  }

  res.json(dish);
});

dishRouter.post('/', async (req, res) => {
  const createdDish = await Dish.create(pickDishFields(req.body));
  res.status(201).json(createdDish);
});

dishRouter.patch('/:dishId', async (req, res) => {
  const updatedDish = await Dish.findByIdAndUpdate(req.params.dishId, pickDishFields(req.body), {
    returnDocument: 'after',
    runValidators: true,
  });

  if (!updatedDish) {
    return sendDishNotFound(res);
  }

  res.json(updatedDish);
});

dishRouter.delete('/:dishId', async (req, res) => {
  const removedDish = await Dish.findByIdAndDelete(req.params.dishId);

  if (!removedDish) {
    return sendDishNotFound(res);
  }

  res.json({ removedDishId: removedDish._id, name: removedDish.name });
});

module.exports = dishRouter;
