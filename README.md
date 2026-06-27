# CodeAlpha_ProjectName — Simple E-commerce Store

This project is **Task 1: Simple E-commerce Store**, built for the CodeAlpha Full Stack Development Internship.

## 🚀 Features
- Product listing page with all products
- Product details page (description, price, stock)
- Shopping cart (add / remove items, view subtotal & total)
- Order processing (places order, reduces stock, stores order history)
- User registration & login (passwords hashed with bcrypt, session-based auth)
- JSON-file database for storing products, users, and orders

## 🛠️ Tech Stack
- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** JSON file storage (`data/products.json`, `data/users.json`, `data/orders.json`)
- **Auth:** express-session + bcryptjs

## 📂 Project Structure
```
.
├── server.js              # Express server & REST API
├── data/
│   ├── products.json      # Product catalog
│   ├── users.json         # Registered users
│   └── orders.json        # Placed orders
├── public/
│   ├── index.html         # Single-page frontend
│   ├── style.css          # Styling
│   └── script.js          # Frontend logic (fetch calls, cart, auth)
└── package.json
```

## ▶️ How to Run
```bash
npm install
npm start
```
Then open **http://localhost:3000** in your browser.

## 🔑 API Endpoints
| Method | Endpoint           | Description                  |
|--------|---------------------|-------------------------------|
| GET    | /api/products        | Get all products             |
| GET    | /api/products/:id    | Get a single product         |
| POST   | /api/register        | Register a new user          |
| POST   | /api/login           | Log in                       |
| POST   | /api/logout          | Log out                      |
| GET    | /api/me               | Check current session        |
| POST   | /api/orders           | Place an order (auth required)|
| GET    | /api/orders           | Get logged-in user's orders  |

## 📹 Submission Checklist (per CodeAlpha instructions)
- [ ] Push this code to GitHub repo named `CodeAlpha_ProjectName`
- [ ] Record a short video walkthrough and post on LinkedIn + GitHub repo link
- [ ] Share internship status on LinkedIn tagging @CodeAlpha
- [ ] Submit via the official Submission Form

---
Built as part of the **CodeAlpha Full Stack Development Internship**.
