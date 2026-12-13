# Online Grocery Shopping System

A beginner-friendly full-stack project with:
- Frontend: HTML, CSS and JavaScript
- Backend: Node.js and Express
- Database: MongoDB with Mongoose

## Main features
1. Product listing by category
2. Product search
3. Add products to cart and change quantities
4. Checkout form and order placement
5. Orders saved in MongoDB
6. Stock quantity reduced after a successful order

## Requirements
Install Node.js and MongoDB Community Server, or create a MongoDB Atlas database.

## Run the project
1. Extract the ZIP folder.
2. Open the project folder in VS Code.
3. Open the terminal in that folder.
4. Run: `npm install`
5. Copy `.env.example` to a new file named `.env`.
6. If MongoDB is running locally, keep the default connection string in `.env`.
   For MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string.
7. Run: `npm start`
8. Open `http://localhost:5000` in your browser.

The server inserts sample products the first time it connects to an empty database.

## API endpoints
- `GET /api/products` — list all products
- `GET /api/products?search=apple` — search products by name
- `GET /api/products?category=Fruits` — filter by category
- `POST /api/orders` — place an order
- `GET /api/health` — check server and database status

## Example order request
POST `/api/orders`
Content-Type: application/json

{
  "customer": {
    "name": "Asha",
    "phone": "9876543210",
    "address": "Hyderabad"
  },
  "items": [
    { "productId": "PRODUCT_MONGODB_ID", "quantity": 2 }
  ]
}

## Project structure
online-grocery-shopping-system/
├── models/
│   ├── Product.js
│   └── Order.js
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js

Note: This is a learning/demo project. It does not include online payment integration, login, or an admin dashboard.
