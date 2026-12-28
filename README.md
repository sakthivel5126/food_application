# FoodHub — Food Ordering Application

**[Live demo](https://foodhub-sv.vercel.app)** (simulated payments)

A full-stack food ordering web application built with **React**, **Node.js**, **Express**, and **MongoDB** (with an automatic local JSON persistence fallback for zero-config local development).

## Overview & Problem Statement

Users need an intuitive way to browse restaurants, filter dishes by dietary preference (Veg / Non-Veg) and category, save favourites, manage delivery addresses, place orders with Cash-on-Delivery or simulated payment, and track order statuses—while administrators need a dashboard to manage menu items and fulfill orders.

## Key Features

- **Customer Authentication**: Registration and login with bcrypt password hashing and JWT tokens.
- **Restaurant & Dish Discovery**: Search, category pills, Pure Veg / Non-Veg filters, and restaurant detail menus.
- **Favourites & Delivery Addresses**: Save favourite restaurants and manage multiple delivery addresses.
- **Cart & Checkout**: Quantity controls, delivery address selection, Cash-on-Delivery (COD), and clearly labeled **Simulated UPI / Simulated Card** demo modes (no real payments).
- **Order Confirmation & Tracking**: Live order history and status tracking (`Placed`, `Preparing`, `Out for Delivery`, `Delivered`, `Cancelled`).
- **Administrator Dashboard**: Food item CRUD and order status management.

## Technology Stack

- **Frontend**: React 19, React Router 7, CSS3
- **Backend**: Node.js, Express 4, Helmet, CORS, Express Rate Limit, JWT, bcryptjs
- **Database**: MongoDB (Mongoose 8) with local JSON fallback (`backend/data/db.json`) when `MONGODB_URI` is unset

## System Architecture

```mermaid
flowchart LR
    Client["React SPA (Vercel)"] -- "REST + JWT" --> API["Express API (Render)"]
    API -- "Mongoose ODM" --> Mongo[("MongoDB Atlas")]
    API -. "Fallback when MONGODB_URI unset" .-> Local[("backend/data/db.json")]
```

## Database Design (ER Diagram)

```mermaid
erDiagram
    USER {
        string id PK
        string name
        string email
        string role
        array favourites
        array addresses
    }
    FOOD_ITEM {
        string id PK
        string name
        string category
        number price
        boolean isVeg
    }
    ORDER {
        string id PK
        string userId FK
        array items
        number totalAmount
        string paymentMethod
        string status
    }
    USER ||--o{ ORDER : "places"
```

## Local Setup & Run

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm start
```

### 2. Frontend
```bash
cp .env.example .env
npm install
npm start
```

## Testing

```bash
# Backend API integration tests
cd backend && npm test

# Frontend production build
npm run build
```

## Deployment

- **Frontend (Vercel)**: Import repo, use `vercel.json`, set `REACT_APP_API_URL` to your Render backend URL.
- **Backend (Render)**: Use `render.yaml` (`rootDir: backend`), set `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL`.
