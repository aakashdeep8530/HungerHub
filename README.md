# HungerHub - Food Ordering Website

HungerHub is a full-stack food ordering website built with the MERN stack (MongoDB, Express, React, Node.js). Customers browse the menu and place orders, and admins manage dishes, orders and promo codes from a separate panel.

## Contents

- [Project structure](#project-structure)
- [Requirements](#requirements)
- [Setup](#setup)
- [Admin login](#admin-login)
- [Running it again later](#running-it-again-later)
- [Environment variables](#environment-variables)
- [Using MongoDB Atlas instead](#using-mongodb-atlas-instead)
- [Useful commands](#useful-commands)
- [Troubleshooting](#troubleshooting)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Deployment](#deployment)

## Project structure

The project has three apps. Each has its own `package.json` and runs in its own terminal.

| Folder | What it is | Local address |
| --- | --- | --- |
| `backend/` | API server (Express + MongoDB) | http://localhost:4000 |
| `frontend/` | Customer website (React + Vite) | http://localhost:5173 |
| `admin/` | Admin panel (React + Vite) | http://localhost:5174 |

## Requirements

- [Node.js](https://nodejs.org/) 18 or newer (includes npm)
- [Git](https://git-scm.com/)
- MongoDB, either installed locally, run with Docker, or hosted on Atlas

## Setup

### 1. Get the code

```bash
git clone https://github.com/aakashdeep8530/HungerHub.git
cd HungerHub
```

### 2. Start MongoDB locally

Choose **one** option.

**Option A: Docker**

```bash
docker run -d --name hungerhub-mongo -p 127.0.0.1:27017:27017 -v hungerhub-data:/data/db mongo:7
```

To start it again later, for example after a reboot: `docker start hungerhub-mongo`

**Option B: Install MongoDB**

Install MongoDB Community Edition using the official guide for [Ubuntu](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-ubuntu/), [macOS](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-os-x/) or [Windows](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-windows/).

On Ubuntu, start it and check that it is running:

```bash
sudo systemctl start mongod
sudo systemctl status mongod
```

You don't need to create a database. The `hungerhub` database is created automatically in step 3.

To look at the data, install [MongoDB Compass](https://www.mongodb.com/products/tools/compass) and connect to `mongodb://127.0.0.1:27017`.

### 3. Set up and run the backend

From the `HungerHub` folder:

```bash
cd backend
npm install
cp .env.example .env
```

On Windows Command Prompt, use `copy .env.example .env` instead of `cp`.

Open `backend/.env` and set these values. The others can stay as they are.

```env
MONGO_URL=mongodb://127.0.0.1:27017/hungerhub
JWT_SECRET=replace-with-a-long-random-string
ADMIN_EMAIL=admin@gmail.com
ADMIN_PASSWORD=Admin@123
```

To generate a random `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Add the sample menu, promo codes and admin account, then start the server:

```bash
npm run seed
npm run server
```

You should see `Server Started on port: 4000` and `DB Connected`. Opening http://localhost:4000 shows `API Working`.

### 4. Run the customer website

Open a **second terminal** in the `HungerHub` folder:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

### 5. Run the admin panel

Open a **third terminal** in the `HungerHub` folder:

```bash
cd admin
npm install
npm run dev -- --port 5174
```

Open http://localhost:5174 and sign in with the admin login below.

## Admin login

For the local demo:

| Username (email) | Password |
| --- | --- |
| `admin@gmail.com` | `Admin@123` |

This works after you set these values in `backend/.env` and run `npm run seed` (step 3).

> **Local use only.** Use a different, strong password on any deployed site.

**Change the password:** sign in to the customer website with the admin login, then change it on the **Profile** page. Editing `ADMIN_PASSWORD` in `.env` does not change an existing account.

**Add another admin:** register the account on the customer website, then run this in `backend/`:

```bash
npm run make-admin -- person@example.com
```

## Running it again later

After the first setup, make sure MongoDB is running, then use three terminals, each starting in the `HungerHub` folder:

| Terminal | Command |
| --- | --- |
| Backend | `cd backend && npm run server` |
| Customer website | `cd frontend && npm run dev` |
| Admin panel | `cd admin && npm run dev -- --port 5174` |

Press `Ctrl + C` in a terminal to stop that app.

## Environment variables

### Backend (`backend/.env`)

Restart the backend after changing any of these.

| Variable | Required | Description |
| --- | --- | --- |
| `MONGO_URL` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Long random string used to sign login tokens |
| `PORT` | No | API port (default `4000`) |
| `JWT_EXPIRES_IN` | No | How long a login lasts (default `7d`) |
| `SALT` | No | bcrypt salt rounds (default `10`) |
| `STRIPE_SECRET_KEY` | No | Turns on card payments. If empty, only Cash on Delivery is offered |
| `FRONTEND_URL` | No | Customer website address. Allowed to call the API, and Stripe returns to it (default `http://localhost:5173`) |
| `ADMIN_URL` | No | Admin panel address, allowed to call the API (default `http://localhost:5174`) |
| `DELIVERY_FEE` | No | Delivery charge in rupees (default `40`) |
| `FREE_DELIVERY_THRESHOLD` | No | Order value in rupees for free delivery (default `499`) |
| `CURRENCY` | No | Currency code for payments (default `inr`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | No | Admin account created by `npm run seed` |

### Customer website and admin panel

These work without a `.env` file. If the backend is not at `http://localhost:4000`, copy `.env.example` to `.env` in both `frontend/` and `admin/`, then set:

```env
VITE_BACKEND_URL=http://localhost:4000
```

Never commit `.env` files. They are already listed in `.gitignore`.

## Using MongoDB Atlas instead

1. Create a cluster at [MongoDB Atlas](https://cloud.mongodb.com).
2. Under **Database Access**, create a database user. This is separate from the admin panel login.
3. Under **Network Access**, allow your IP address.
4. Copy the connection string and add `/hungerhub` before the `?`:

   ```env
   MONGO_URL=mongodb+srv://DB_USER:DB_PASSWORD@YOUR_CLUSTER.mongodb.net/hungerhub?retryWrites=true&w=majority
   ```

5. Run `npm run seed` in `backend/`, then restart the backend.

If the database password contains characters such as `@` or `#`, URL-encode them (`@` becomes `%40`).

## Useful commands

Run these in `backend/`:

| Command | What it does |
| --- | --- |
| `npm run server` | Start the API and restart it when code changes |
| `npm start` | Start the API without auto-restart |
| `npm run seed` | Add any missing sample dishes, promo codes and the admin account |
| `npm run seed -- --update-prices` | Also reset sample dish prices and promo codes to their defaults |
| `npm run make-admin -- <email>` | Make a registered user an admin |

Run these in `frontend/` or `admin/`:

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Check the code with ESLint |

Sample promo codes: `WELCOME10`, `FLAT50` and `FEAST20`.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `connect ECONNREFUSED 127.0.0.1:27017` | MongoDB is not running. Start it (step 2). |
| `MONGO_URL is not set` or `JWT_SECRET is not set` | Create `backend/.env` and fill it in (step 3). |
| `EADDRINUSE` on port 4000 | Another program is using the port. Stop it, or change `PORT` and update `VITE_BACKEND_URL` to match. |
| The menu is empty | Check that the backend is running and that you ran `npm run seed`. |
| Admin login fails | Run `npm run seed`. If it says `promoted`, the account already existed and kept its old password. |
| "You are not an admin" | Run `npm run make-admin -- <email>` in `backend/`. |

## Features

**Customer website**
- Responsive design with light and dark mode
- Live search (`Ctrl/⌘ + K`), category, veg-only and price filters, and sorting
- Dish details with ratings and reviews
- Favourites, and a guest cart that merges into the account on sign-in
- Promo codes and a free-delivery progress bar
- Checkout with card payment (Stripe) or Cash on Delivery
- Order tracking, cancellation while preparing, and one-click reorder
- Profile page with saved address and password change

**Admin panel**
- Dashboard with revenue, orders, customers, a 7-day chart and top dishes
- Add, edit and delete dishes, and set availability, veg and bestseller flags
- Order management with search and status filters
- Promo code management with limits and expiry

**Backend**
- JWT login, bcrypt password hashing and admin-only routes
- Prices, delivery fees and discounts are calculated on the server
- Stripe payments are confirmed with Stripe before an order is marked paid

## Tech stack

- **Customer website and admin panel:** React, Vite, React Router, Axios
- **Backend:** Node.js, Express, Mongoose, JWT, Multer
- **Database:** MongoDB
- **Payments:** Stripe

## Deployment

The application is deployed on Render. When deploying your own copy:

- Set the backend variables above in the hosting settings, with a hosted `MONGO_URL` such as Atlas, a new `JWT_SECRET` and a strong admin password.
- Set `FRONTEND_URL` and `ADMIN_URL` on the backend to the live customer website and admin panel addresses. Browsers block requests from any other address.
- Set `VITE_BACKEND_URL` to the live API address **before** building `frontend` and `admin`.
