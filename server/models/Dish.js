const mongoose = require('mongoose');

const DISH_CATEGORIES = ['Dinner for Two', 'Appetisers', 'Tandoori', 'Biryani', "Chef's Picks", 'Chicken', 'Lamb', 'Beef'];
const MENU_TAGS = ['vegetarian', 'house-favourite', 'hot-and-sour'];
const ALLERGENS = [
  'gluten',
  'crustaceans',
  'egg',
  'fish',
  'lupin',
  'dairy',
  'molluscs',
  'mustard',
  'tree-nuts',
  'peanuts',
  'soya',
  'sulphites',
];
const MAX_SPICE_LEVEL = 4;

const dishSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'A dish needs a name'],
      trim: true,
      maxlength: [60, 'Dish names can be at most 60 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, 'Descriptions can be at most 300 characters'],
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Pick a menu section'],
      enum: { values: DISH_CATEGORIES, message: '{VALUE} is not a menu section' },
    },
    price: {
      type: Number,
      required: [true, 'A dish needs a price'],
      min: [0.5, 'Price must be at least €0.50'],
      max: [200, 'Price must be under €200'],
    },
    tags: [{ type: String, enum: { values: MENU_TAGS, message: '{VALUE} is not a menu tag' } }],
    spiceLevel: {
      type: Number,
      default: 0,
      min: [0, 'Spice level starts at 0'],
      max: [MAX_SPICE_LEVEL, `Spice level goes up to ${MAX_SPICE_LEVEL}`],
      validate: { validator: Number.isInteger, message: 'Spice level must be a whole number' },
    },
    allergens: [{ type: String, enum: { values: ALLERGENS, message: '{VALUE} is not an allergen we list' } }],
    imageUrl: { type: String, trim: true, default: '' },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

dishSchema.index({ category: 1, name: 1 });

const Dish = mongoose.model('Dish', dishSchema);

module.exports = { Dish, DISH_CATEGORIES, MENU_TAGS, ALLERGENS, MAX_SPICE_LEVEL };
