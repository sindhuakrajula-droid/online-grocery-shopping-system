require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const Product = require("./models/Product");
const Order = require("./models/Order");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const starterProducts = [
  { name: "Fresh Apples", category: "Fruits", price: 140, unit: "1 kg", emoji: "🍎", description: "Crisp and juicy red apples", stock: 30 },
  { name: "Bananas", category: "Fruits", price: 50, unit: "1 dozen", emoji: "🍌", description: "Naturally sweet ripe bananas", stock: 40 },
  { name: "Oranges", category: "Fruits", price: 80, unit: "1 kg", emoji: "🍊", description: "Fresh, juicy oranges", stock: 25 },
  { name: "Tomatoes", category: "Vegetables", price: 35, unit: "1 kg", emoji: "🍅", description: "Farm fresh tomatoes", stock: 50 },
  { name: "Potatoes", category: "Vegetables", price: 40, unit: "1 kg", emoji: "🥔", description: "Good quality potatoes", stock: 50 },
  { name: "Carrots", category: "Vegetables", price: 60, unit: "1 kg", emoji: "🥕", description: "Fresh crunchy carrots", stock: 35 },
  { name: "Milk", category: "Dairy", price:  trenta, unit: "1 litre", emoji: "🥛", description: "Fresh toned milk", stock: 40 },
  { name: "Cheese", category: "Dairy", price: 120, unit: "200 g", emoji: "🧀", description: "Creamy cheese slices", stock: 20 },
  { name: "Brown Bread", category: "Bakery", price: 45, unit: "1 pack", emoji: "🍞", description: "Soft whole wheat bread", stock: 25 },
  { name: "Eggs", category: "Dairy", price: 75, unit: "6 pieces", emoji: "🥚", description: "Farm fresh eggs", stock: 30 },
  { name: "Rice", category: "Staples", price: 70, unit: "1 kg", emoji: "🍚", description: "Everyday quality rice", stock: 60 },
  { name: "Cooking Oil", category: "Staples", price: 155, unit: "1 litre", emoji: "🫗", description: "Refined cooking oil", stock: 20 }
];

async function seedProducts() {
  if ( await Product.countDocuments() === 0) {
    await Product.insertMany(starterProducts.filter(p => Number.isFinite(p.price)));
    console.log("Sample grocery products added.");
  }
}

app.get("/api/products", async (req, res) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== "All") filter.category = req.query.category;
    if (req.query.search) filter.name = { $regex: req.query.search, $options: "i" };
    const products = await Product.find(filter).sort({ name: 1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Unable to load products." });
  }
});

app.post("/api/orders", async (req, res) => {
  try {
    const { customer, items } = req.body;
    if (!customer?.name || !customer?.phone || !customer?.address || !Array.isArray(items) || !items.length) {
      return res.status(400).json({ message: "Please provide customer details and at least one cart item." });
    }

    let total = 0;
    const orderItems = [];
    for (const item of items) {
      const product = await Product.findById(item.productId);
      const quantity = Number(item.quantity);
      if (!product || !Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({ message: "An item in your cart is invalid." });
      }
      if (product.stock < quantity) {
        return res.status(400).json({ message: `${product.name} does not have enough stock.` });
      }
      total += product.price * quantity;
      orderItems.push({ productId: product._id, name: product.name, price: product.price, quantity });
    }

    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } });
    }

    const order = await Order.create({ customer, items: orderItems, total });
    res.status(201).json({ message: "Order placed successfully!", orderId: order._id, total });
  } catch (error) {
    res.status(500).json({ message: "Unable to place your order. Please try again." });
  }
});

app.get("/api/health", (req, res) => res.json({ status: "OK", database: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected" }));

app.get("*", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/grocery_store")
  .then(async () => {
    console.log("Connected to MongoDB.");
    await seedProducts();
    app.listen(PORT, () => console.log(`Grocery app running at http://localhost:${PORT}`));
  })
  .catch(error => {
    console.error("MongoDB connection failed:", error.message);
    console.error("Start MongoDB or update MONGODB_URI in your .env file.");
    process.exit(1);
  });
