# HungerHub - Food Ordering Website

This repository hosts the source code for HungerHub, a dynamic food ordering website built with the MERN Stack. It offers a user-friendly platform for seamless online food ordering.

## Demo

- User Panel: [your frontend panel url]
- Admin Panel: [your admin panel url]

## Features

**Customer site**
- Modern responsive UI with light / dark mode, skeleton loaders and smooth animations
- Live search (press `Ctrl/⌘ + K`), category filters, veg-only and price filters, sorting
- Full menu page with shareable URLs (`/menu?category=Pasta&q=cheese`)
- Dish details with ratings & reviews (one review per customer, editable)
- Favourites / wishlist
- Guest cart saved in the browser, merged into the account on sign-in
- Promo codes, free-delivery progress bar, "you might also like" suggestions
- Checkout with saved address, card payment (Stripe) or Cash on Delivery
- Order tracking timeline with auto-refresh, cancel (while preparing) and one-click reorder
- Profile page: edit details, saved address, change password

**Admin panel**
- Dashboard: revenue, orders, customers, 7-day revenue chart, top dishes, recent orders
- Add / edit / delete dishes, toggle availability, veg & bestseller flags
- Order management with status filters, search and auto-refresh
- Promo code management (percent / flat, minimum order, cap, usage limit, expiry)

**Backend**
- JWT auth (7-day expiry) with bcrypt hashing and admin-only middleware
- Prices, delivery fee and discounts are always computed on the server
- Stripe payments are confirmed with Stripe before an order is marked paid
- Seed script with the 32-dish sample menu, demo promo codes and an admin account

## Run Locally

Clone the project

```bash
git clone https://github.com/aakashdeep8530/food-ordering-website.git
cd food-ordering-website
```

Backend

```bash
cd backend
npm install
cp .env.example .env   # then fill in MONGO_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD ...
npm run seed           # optional: sample menu, promo codes WELCOME10 / FLAT50 / FEAST20, admin user
npm run server         # http://localhost:4000
```

All prices are in Indian rupees (₹). Delivery is ₹40, free above ₹499 (change with `DELIVERY_FEE` / `FREE_DELIVERY_THRESHOLD`).
If your database already has dishes priced in dollars, run `npm run seed -- --update-prices` to reset the sample dishes and promo codes to rupee prices, or edit prices in the admin panel.

`STRIPE_SECRET_KEY` is optional: without it the site offers Cash on Delivery only. Card payments are charged in INR.
To promote an existing account to admin: `npm run make-admin -- you@example.com`.

### Admin login (local demo)

| Username (email) | Password |
| --- | --- |
| `admin@gmail.com` | `Admin@123` |

To use this login, set these values as `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` before running `npm run seed`, then sign in to the admin panel. For local use only: choose a different password for any deployed site.

Frontend (customer site) and admin panel

```bash
cd frontend && npm install && npm run dev   # http://localhost:5173
cd admin && npm install && npm run dev      # http://localhost:5174 (or the next free port)
```

Both read the API address from `VITE_BACKEND_URL` (see `.env.example`; defaults to `http://localhost:4000`).
Set `FRONTEND_URL` in the backend `.env` to the customer site's URL so Stripe can redirect back.

## Tech Stack
* [React](https://reactjs.org/)
* [Node.js](https://nodejs.org/en)
* [Express.js](https://expressjs.com/)
* [Mongodb](https://www.mongodb.com/)
* [Stripe](https://stripe.com/)
* [JWT-Authentication](https://jwt.io/introduction)
* [Multer](https://www.npmjs.com/package/multer)

## Deployment

The application is deployed-on Render.

