const mongoose = require('mongoose');

const ORDER_STATUSES = ['received', 'preparing', 'ready', 'collected'];
const MAX_QUANTITY_PER_LINE = 20;

function isCallablePhoneNumber(phone) {
  return /^\+?\d{7,15}$/.test(phone.replace(/[\s-]/g, ''));
}

const orderLineSchema = new mongoose.Schema(
  {
    dish: { type: mongoose.Schema.Types.ObjectId, ref: 'Dish', required: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
      max: [MAX_QUANTITY_PER_LINE, `Quantity can be at most ${MAX_QUANTITY_PER_LINE}`],
      validate: { validator: Number.isInteger, message: 'Quantity must be a whole number' },
    },
  },
  { _id: false }
);

const statusChangeSchema = new mongoose.Schema(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: [true, 'Tell us the name for the order'],
      trim: true,
      maxlength: [40, 'Names can be at most 40 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Add a phone number so we can call you'],
      trim: true,
      validate: { validator: isCallablePhoneNumber, message: 'Enter a phone number we can call, like 087 123 4567' },
    },
    collectAt: { type: Date, required: [true, 'Pick a collection time'] },
    orderNote: {
      type: String,
      trim: true,
      maxlength: [200, 'Notes can be at most 200 characters'],
      default: '',
    },
    lines: {
      type: [orderLineSchema],
      validate: {
        validator: (lines) => lines.length > 0,
        message: 'An order needs at least one dish',
      },
    },
    totalPrice: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ORDER_STATUSES, default: 'received' },
    statusHistory: { type: [statusChangeSchema], default: () => [{ status: 'received' }] },
  },
  { timestamps: true }
);

orderSchema.index({ status: 1, collectAt: 1 });

orderSchema.methods.moveToNextStatus = function moveToNextStatus() {
  const nextStatus = ORDER_STATUSES[ORDER_STATUSES.indexOf(this.status) + 1];

  if (!nextStatus) {
    return false;
  }

  this.status = nextStatus;
  this.statusHistory.push({ status: nextStatus });
  return true;
};

const Order = mongoose.model('Order', orderSchema);

module.exports = { Order, ORDER_STATUSES, MAX_QUANTITY_PER_LINE };
