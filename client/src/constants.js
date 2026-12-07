export const MAX_QUANTITY_PER_LINE = 20;
export const MAX_SPICE_LEVEL = 4;
export const REFRESH_INTERVAL_MS = 5000;
export const DUE_SOON_MINUTES = 10;

export const BASKET_STORAGE_KEY = 'sitar-basket';
export const LAST_ORDER_STORAGE_KEY = 'sitar-last-order';
export const CUSTOMER_STORAGE_KEY = 'sitar-customer';

export const SHOP_DETAILS = {
  name: 'Sitar Indian Take-Away',
  phone: '091 776172',
  phoneLink: 'tel:+35391776172',
  address: 'Unit 5B, Colgan House, Kilcolgan, Co. Galway',
  openingHours: 'Open 7 days, 4:30pm to 10pm',
};

export const EMPTY_MENU_FILTERS = { search: '', category: '', tag: [], avoid: [], maxSpice: '' };

export const CATEGORY_ICONS = {
  'Dinner for Two': '🍽️',
  Appetisers: '🥟',
  Tandoori: '🔥',
  Biryani: '🍚',
  "Chef's Picks": '⭐',
  Chicken: '🍗',
  Lamb: '🍖',
  Beef: '🥩',
};

export const TAG_LABELS = {
  vegetarian: '🌿 Vegetarian',
  'house-favourite': '★ House favourite',
  'hot-and-sour': '🍋 Hot & sour',
};

export const ALLERGEN_DETAILS = {
  gluten: { number: 2, label: 'Gluten' },
  crustaceans: { number: 3, label: 'Crab / Prawns' },
  egg: { number: 4, label: 'Egg' },
  fish: { number: 5, label: 'Fish' },
  lupin: { number: 6, label: 'Lupin' },
  dairy: { number: 7, label: 'Dairy' },
  molluscs: { number: 8, label: 'Molluscs' },
  mustard: { number: 9, label: 'Mustard' },
  'tree-nuts': { number: 10, label: 'Tree nuts' },
  peanuts: { number: 11, label: 'Peanuts' },
  soya: { number: 12, label: 'Soya' },
  sulphites: { number: 13, label: 'Sulphites' },
};

export const SPICE_FILTER_OPTIONS = [
  { value: '', label: 'Any heat' },
  { value: '0', label: 'Mild only' },
  { value: '1', label: 'Up to 🌶️' },
  { value: '2', label: 'Up to 🌶️🌶️' },
  { value: '3', label: 'Up to 🌶️🌶️🌶️' },
];

export const ORDER_STEPS = [
  { status: 'received', label: 'Order received', icon: '🧾' },
  { status: 'preparing', label: 'Cooking', icon: '🔥' },
  { status: 'ready', label: 'Ready to collect', icon: '🛍️' },
  { status: 'collected', label: 'Collected', icon: '✅' },
];

export const KITCHEN_COLUMNS = [
  { status: 'received', title: 'New orders', actionLabel: 'Start cooking' },
  { status: 'preparing', title: 'Cooking', actionLabel: 'Mark ready' },
  { status: 'ready', title: 'Ready to collect', actionLabel: 'Mark collected' },
];
