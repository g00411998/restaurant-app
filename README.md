# Sitar Indian Take-Away: order online, collect in store

A MERN take-away ordering app for Sitar Indian Take-Away in Kilcolgan, Co. Galway, built for the Data Representation & Querying Project 2026.
Customers browse and filter Sitar's menu, choose a collection time and follow their order live until it is ready to collect.
Staff run a live kitchen board and manage the menu.

## Features

**Core**
- Sitar's full menu (69 dishes across 8 sections), read from MongoDB through Mongoose
- Add, edit, remove and switch off dishes on the Manage menu page
- Basket kept in the browser, with orders saved to MongoDB
- Kitchen staff can cancel any order that has not been collected. Customers can cancel until cooking starts

**Beyond the labs**
- **Collection times set by the server**: `GET /api/orders/collection-slots` lists 15-minute slots from 4:30pm to 9:45pm, today and tomorrow, at least 20 minutes from now. When an order is placed the server checks the time again, so a time edited in the browser is still rejected
- **Menu filters in one query**: `$all` matches every selected label, `$nin` leaves out allergens, `$lte` caps the spice level and an escaped `$regex` searches names and descriptions
- **Most-ordered dishes**: an aggregation pipeline (`$unwind` → `$group` → `$lookup` → `$sort` → `$limit` → `$project`) ranks dishes by portions sold and adds a Popular flag on the menu
- **Live kitchen board**: orders move from New to Cooking to Ready to Collected and the board refreshes every 5 seconds. Tickets due within 10 minutes or running late are highlighted
- **Live order tracker**: each customer gets a page at `/track/:orderId` with their collection time, the shop address and a timeline built from the order's embedded `statusHistory`
- **Today's takings**: a second aggregation (`$match` → `$group`) counts today's orders by status for the stats bar
- **The server sets prices**: the client sends only dish ids and quantities. The server looks up each price and works out the total, so prices cannot be changed in the browser
- **Sold-out handling**: ordering a dish that has just sold out returns `409`, and the basket removes it automatically
- **Allergen numbers** match the numbering on Sitar's own menu, and the menu explains them in an allergy note
- **Live preview** while adding or editing a dish
- Mongoose validation messages written for customers, CORS limited to the client's origin, and no database credentials in the code

## Tech

| Layer | Used |
|---|---|
| Client | React 19, Vite, React Router, React Bootstrap, axios |
| Server | Node.js, Express 5, Mongoose 9, cors, dotenv |
| Database | MongoDB Atlas |

## Project structure

```
client/
  src/
    api/restaurantApi.js     every axios call to the server
    components/              reusable UI pieces (DishCard, MenuFilters, OrderTicket, …)
    context/ + hooks/        basket state, polling and menu options
    pages/                   one file per route
    utils/formatters.js      prices, collection times and order codes
server/
  config/database.js         Mongoose connection
  models/                    Dish and Order schemas
  routes/                    /api/dishes and /api/orders
  middleware/                404 and error responses
  utils/collectionTimes.js   collection slots and the checks on them
  data/sitarMenu.js          Sitar's menu, loaded by seed.js
  server.js                  Express app on port 4000
```

## Running it

You need Node.js 20 or newer and a free MongoDB Atlas cluster.

1. **Connection string.** In Atlas, open your cluster, choose **Connect → Drivers** and copy the connection string.
   Under **Network Access**, allow your current IP address.
2. **Server settings.**
   ```bash
   cd server
   cp .env.example .env
   ```
   Paste the connection string into `MONGODB_URI` in `server/.env`. Keep `/sitar-takeaway` as the database name.
3. **Install and load the menu.**
   ```bash
   cd server && npm install && npm run seed
   cd ../client && npm install
   ```
4. **Start both apps** in two terminals:
   ```bash
   cd server && npm run dev
   ```
   ```bash
   cd client && npm run dev
   ```
5. Open http://localhost:5173.

`npm run seed -- --fresh` replaces whatever is in the dishes collection with Sitar's menu.

## API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/dishes?category=&tag=&avoid=&maxSpice=&search=` | Menu, filtered |
| GET | `/api/dishes/options` | Menu sections, labels, allergens and the top spice level |
| GET | `/api/dishes/popular?limit=3` | Most-ordered dishes (aggregation) |
| GET | `/api/dishes/:dishId` | One dish |
| POST | `/api/dishes` | Add a dish |
| PATCH | `/api/dishes/:dishId` | Edit a dish or mark it sold out |
| DELETE | `/api/dishes/:dishId` | Remove a dish |
| GET | `/api/orders?status=received,preparing` | Orders, filtered by status, soonest collection first |
| GET | `/api/orders/collection-slots` | Collection times a customer can pick |
| GET | `/api/orders/summary` | Today's orders and takings (aggregation) |
| GET | `/api/orders/:orderId` | One order |
| POST | `/api/orders` | Place an order: name, phone, collection time, note and dishes |
| PATCH | `/api/orders/:orderId/advance` | Move an order to its next status |
| DELETE | `/api/orders/:orderId` | Cancel an order |

`tag` and `avoid` can be repeated, for example `?tag=vegetarian&avoid=dairy&avoid=tree-nuts`.

## Menu source

Dish names, descriptions, prices and allergens come from Sitar Indian Take-Away's own menu. Spice levels follow the dish descriptions. The menu has no rice, breads or sides because the source menu does not list them; staff can add them on the Manage menu page.

## Brief checklist

| Requirement | Where |
|---|---|
| Vite client | `client/` |
| Client-side routing | `client/src/App.jsx` (7 routes) |
| At least 4 components | `client/src/components/` (12 components) |
| Server on port 4000 | `server/server.js` |
| Cloud MongoDB with Mongoose | `server/config/database.js`, `server/models/` |
| axios for every request | `client/src/api/restaurantApi.js` |
| Read, add and delete | Menu, Manage menu, Basket and Kitchen pages |
| User Guide | GitHub Wiki (copy kept in `docs/User-Guide.md`) |
