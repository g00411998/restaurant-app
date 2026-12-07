require('dotenv').config({ quiet: true });

const mongoose = require('mongoose');
const connectToDatabase = require('./config/database');
const { Dish } = require('./models/Dish');
const sitarMenu = require('./data/sitarMenu');

async function seedMenu() {
  await connectToDatabase(process.env.MONGODB_URI);

  const replaceExistingMenu = process.argv.includes('--fresh');
  const existingDishCount = await Dish.countDocuments();

  if (existingDishCount > 0 && !replaceExistingMenu) {
    console.log(`The menu already has ${existingDishCount} dishes. Run "npm run seed -- --fresh" to replace them.`);
    return;
  }

  if (replaceExistingMenu) {
    await Dish.deleteMany({});
  }

  const insertedDishes = await Dish.insertMany(sitarMenu);
  console.log(`Added ${insertedDishes.length} dishes from the Sitar menu.`);
}

seedMenu()
  .catch((error) => {
    console.error(`Seeding failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
