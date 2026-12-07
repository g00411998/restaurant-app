# Sitar Indian Take-Away: User Guide

Sitar Indian Take-Away is a web app for ordering food online and collecting it from the shop in Kilcolgan, Co. Galway.
Customers browse the menu, place an order for a collection time and follow it live until it is ready.
Staff run the kitchen board and keep the menu up to date.

The top bar has four pages:

| Page | Who it is for | What it does |
|---|---|---|
| **Menu** | Customers | Browse, search and filter the menu, and add dishes to the basket |
| **Basket** | Customers | Change quantities, enter collection details and place the order |
| **Kitchen** | Staff | See every open order and move it from New to Cooking to Ready to Collected |
| **Manage menu** | Staff | Add, edit, switch off and remove dishes |

Each order also gets its own tracking page at `/track/<order id>`.

---

## 1. Getting started

Full set-up steps are in the project's README. In short:

1. Copy `server/.env.example` to `server/.env` and paste in your MongoDB Atlas connection string.
2. Install and load the menu:
   ```bash
   cd server && npm install && npm run seed
   cd ../client && npm install
   ```
3. Start the server (`cd server && npm run dev`) and the client (`cd client && npm run dev`) in two terminals.
4. Open http://localhost:5173.

`npm run seed -- --fresh` puts Sitar's menu back as it was, replacing any changes made on the Manage menu page.

---

## 2. Ordering (customers)

### 2.1 Browse the menu

The **Menu** page opens with the shop's opening hours and phone number, and a **Most ordered** box listing the dishes that have sold the most portions.

Dishes are grouped into eight sections: Dinner for Two, Appetisers, Tandoori, Biryani, Chef's Picks, Chicken, Lamb and Beef.
Each dish shows:

- its name and price
- a short description
- labels such as **Vegetarian**, **House favourite** or **Hot & sour**
- chillies for the spice level, from none (mild) up to four (very hot)
- the allergens it contains, under **Contains**
- a **Popular** flag if it is one of the most-ordered dishes, or **Sold out** if the kitchen has switched it off

### 2.2 Find a dish

The filter panel above the menu narrows the list. The filters work together, so you can combine as many as you like.

| Filter | How to use it |
|---|---|
| **Search** | Type part of a dish name or description, for example `korma` or `prawn` |
| **Menu section** | Pick one section, or **Full menu** to see everything |
| **Show only** | Show only dishes with every label you select, for example Vegetarian |
| **How hot** | Pick **Mild only**, or a maximum number of chillies |
| **Leave out** | Hide every dish that contains the allergens you select. Selected allergens show a ✕ |

**Clear filters** resets everything. If nothing matches, the page says so and gives the shop's phone number.

### 2.3 Add dishes to your basket

Press **+ Add** on a dish to put one in your basket. Press it again to add another; the button shows how many are already in your basket.
A bar at the bottom of the screen shows the number of items and the running total. Press it, or **Basket** in the top bar, to check out.

Your basket is saved in the browser, so it is still there if you close the tab and come back.

### 2.4 Check out

On the **Basket** page:

1. Use **−** and **+** to change quantities, or **Remove** to take a dish out. You can have up to 20 of each dish.
2. Fill in **Collection details**:
   - **Name for the order**: the name the shop will call out.
   - **Phone number**: used only if something changes with your order.
   - **Collection time**: choose a 15-minute slot between 4:30pm and 9:45pm, today or tomorrow. The first option, **As soon as possible**, is the earliest slot the kitchen can manage (at least 20 minutes away).
   - **Note for the kitchen** (optional): for example, "Make the Madras extra hot" or an allergy in the house.
3. Press **Place order**. You pay when you collect.

Your name and phone number are remembered for next time.

If something is wrong, a message explains what to fix:

| Message | What to do |
|---|---|
| Tell us the name for the order | Enter a name |
| Enter a phone number we can call, like 087 123 4567 | Enter 7 to 15 digits. Spaces, dashes and a leading `+` are fine |
| That collection time is too soon | The list of times refreshes. Pick a later one |
| Some dishes in your basket are no longer available | Those dishes have sold out and are taken out of your basket for you. Check the basket and place the order again |

The server works out every price itself, so the total you pay is always the price on the menu.

### 2.5 Track your order

After you place an order you are taken to its tracking page. It shows:

- the collection time and the shop address
- a timeline: **Order received → Cooking → Ready to collect → Collected**, with the time of each step
- what you ordered, your note and the total to pay on collection

The page updates by itself every few seconds, so there is no need to refresh. When the timeline reaches **Ready to collect**, your food is waiting for you.

**Cancel an order:** while the order still says *Order received*, press **Cancel order** and confirm. Once the kitchen starts cooking you can no longer cancel online; call the shop instead.

**Lost the page?** Go to **Basket**. When it is empty it shows a **Track my last order** button.

---

## 3. Running the kitchen (staff)

### 3.1 The kitchen board

Open **Kitchen** in the top bar. The board refreshes every 5 seconds.

The stats bar at the top shows today's **orders**, **takings**, **average order** and the number of **orders in progress**.

Below it, orders sit in three columns, soonest collection time first:

| Column | Button | What the button does |
|---|---|---|
| **New orders** | **Start cooking** | Moves the order to Cooking. The customer can no longer cancel it online |
| **Cooking** | **Mark ready** | Moves the order to Ready to collect. The customer's tracking page shows that the food is ready |
| **Ready to collect** | **Mark collected** | Closes the order and takes it off the board |

Each ticket shows the customer's name, the order code (for example `#49EF`), the collection time, how long until it is due, each dish with its menu section, the customer's note, their phone number and the total.

- A ticket with a **gold outline** is due within 10 minutes.
- A ticket with a **red outline** is late and not yet ready.

### 3.2 Cancel an order

Press **Cancel** on a ticket and confirm. The confirmation shows the customer's phone number so you can call them. Collected orders cannot be cancelled.

---

## 4. Managing the menu (staff)

Open **Manage menu** in the top bar.

### 4.1 Add a dish

Fill in the **Add a dish** form:

| Field | Notes |
|---|---|
| Dish name | Required, up to 60 characters |
| Menu section | Required. One of the eight sections |
| Price | Required, between €0.50 and €200 |
| Description | Optional, up to 300 characters |
| Labels | Vegetarian, House favourite, Hot & sour |
| Spice level | Not spicy, or 1 to 4 chillies |
| Allergens | Tick every allergen the dish contains |
| Photo URL | Optional link to a photo |

The **Live preview** shows the dish exactly as customers will see it. Press **Add to menu** to save it.

### 4.2 Switch a dish on or off

In the **Current menu** table, the **On today** switch takes a dish off sale without deleting it. Customers see it as **Sold out**, and any basket holding it is told when they try to order.

### 4.3 Edit a dish

Press **Edit** next to a dish, change any field and press **Save changes**.

### 4.4 Remove a dish

Press **Remove** and confirm with **Remove dish**. This deletes the dish for good. Use the **On today** switch instead if it is only off for the day.

---

## 5. Allergen key

The numbers match Sitar's own menu. Hover over an allergen on a dish to see its number.

| No. | Allergen |
|---|---|
| 2 | Gluten |
| 3 | Crab / Prawns |
| 4 | Egg |
| 5 | Fish |
| 6 | Lupin |
| 7 | Dairy |
| 8 | Molluscs |
| 9 | Mustard |
| 10 | Tree nuts |
| 11 | Peanuts |
| 12 | Soya |
| 13 | Sulphites |

If you have a severe allergy, add it to your order note or call the shop on 091 776172 before ordering.

---

## 6. Troubleshooting

| Problem | Fix |
|---|---|
| "Could not reach the server. Check that it is running on port 4000." | Start the server with `cd server && npm run dev` |
| The server stops with a MongoDB error | Check `MONGODB_URI` in `server/.env`, and that your IP address is allowed under **Network Access** in Atlas |
| The menu is empty | Run `cd server && npm run seed` |
| No collection times to choose from | The shop takes orders for today and tomorrow, 4:30pm to 9:45pm. Reload the Basket page to fetch the latest times |
| A page says it could not be found | Use the top bar to get back to the menu |
