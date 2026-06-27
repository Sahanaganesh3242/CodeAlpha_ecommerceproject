const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const PRODUCTS_PATH = path.join(__dirname, 'data', 'products.json');
const USERS_PATH = path.join(__dirname, 'data', 'users.json');
const ORDERS_PATH = path.join(__dirname, 'data', 'orders.json');

// ---------- Helpers ----------
function readJSON(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}
function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// ---------- Middleware ----------
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: 'codealpha-ecommerce-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
}));

function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Please log in first.' });
  }
  next();
}

// ---------- Auth Routes ----------
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  const users = readJSON(USERS_PATH);
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'Email already registered.' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = {
    id: Date.now(),
    name,
    email,
    password: hashedPassword
  };
  users.push(newUser);
  writeJSON(USERS_PATH, users);

  res.json({ message: 'Registration successful. Please log in.' });
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const users = readJSON(USERS_PATH);
  const user = users.find(u => u.email === email);

  if (!user) return res.status(400).json({ error: 'Invalid email or password.' });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ error: 'Invalid email or password.' });

  req.session.userId = user.id;
  req.session.userName = user.name;
  res.json({ message: 'Login successful', name: user.name });
});

app.post('/api/logout', (req, res) => {
  req.session.destroy(() => res.json({ message: 'Logged out' }));
});

app.get('/api/me', (req, res) => {
  if (!req.session.userId) return res.json({ loggedIn: false });
  res.json({ loggedIn: true, name: req.session.userName });
});

// ---------- Product Routes ----------
app.get('/api/products', (req, res) => {
  const products = readJSON(PRODUCTS_PATH);
  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const products = readJSON(PRODUCTS_PATH);
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

// ---------- Order Routes ----------
app.post('/api/orders', requireLogin, (req, res) => {
  const { items } = req.body; // [{ productId, quantity }]
  if (!items || !items.length) {
    return res.status(400).json({ error: 'Cart is empty.' });
  }

  const products = readJSON(PRODUCTS_PATH);
  let total = 0;
  const orderItems = [];

  for (const item of items) {
    const product = products.find(p => p.id === item.productId);
    if (!product) continue;
    if (product.stock < item.quantity) {
      return res.status(400).json({ error: `Not enough stock for ${product.name}` });
    }
    total += product.price * item.quantity;
    orderItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: item.quantity
    });
    product.stock -= item.quantity; // reduce stock
  }

  writeJSON(PRODUCTS_PATH, products);

  const orders = readJSON(ORDERS_PATH);
  const newOrder = {
    id: Date.now(),
    userId: req.session.userId,
    userName: req.session.userName,
    items: orderItems,
    total,
    status: 'Processing',
    date: new Date().toISOString()
  };
  orders.push(newOrder);
  writeJSON(ORDERS_PATH, orders);

  res.json({ message: 'Order placed successfully!', order: newOrder });
});

app.get('/api/orders', requireLogin, (req, res) => {
  const orders = readJSON(ORDERS_PATH);
  const myOrders = orders.filter(o => o.userId === req.session.userId);
  res.json(myOrders);
});

app.listen(PORT, () => {
  console.log(`✅ CodeAlpha E-commerce server running at http://localhost:${PORT}`);
});
