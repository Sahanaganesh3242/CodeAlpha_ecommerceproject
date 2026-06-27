let products = [];
let cart = []; // [{ productId, quantity }]
let currentUser = null;

const productList = document.getElementById('productList');
const productDetailContent = document.getElementById('productDetailContent');
const cartCount = document.getElementById('cartCount');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const authArea = document.getElementById('authArea');

// ---------- Init ----------
init();
async function init() {
  await loadProducts();
  await checkAuth();
  renderProducts();
}

async function loadProducts() {
  const res = await fetch('/api/products');
  products = await res.json();
}

async function checkAuth() {
  const res = await fetch('/api/me');
  const data = await res.json();
  currentUser = data.loggedIn ? data.name : null;
  renderAuthArea();
}

function renderAuthArea() {
  if (currentUser) {
    authArea.innerHTML = `
      <button class="icon-btn" onclick="showOrders()">📦 My Orders</button>
      <span style="font-weight:600;">Hi, ${currentUser}</span>
      <button class="secondary-btn" onclick="logout()">Logout</button>
    `;
  } else {
    authArea.innerHTML = `<button class="primary-btn" onclick="openAuthModal()">Login / Register</button>`;
  }
}

// ---------- View switching ----------
function hideAllViews() {
  document.getElementById('productsView').classList.add('hidden');
  document.getElementById('productDetailView').classList.add('hidden');
  document.getElementById('cartView').classList.add('hidden');
  document.getElementById('ordersView').classList.add('hidden');
}

function showProducts() {
  hideAllViews();
  document.getElementById('productsView').classList.remove('hidden');
}

function showCart() {
  hideAllViews();
  document.getElementById('cartView').classList.remove('hidden');
  renderCart();
}

async function showOrders() {
  hideAllViews();
  document.getElementById('ordersView').classList.remove('hidden');
  const res = await fetch('/api/orders');
  if (res.status === 401) {
    document.getElementById('ordersList').innerHTML = '<p>Please log in to view orders.</p>';
    return;
  }
  const orders = await res.json();
  const ordersList = document.getElementById('ordersList');
  if (!orders.length) {
    ordersList.innerHTML = '<p>You have no orders yet.</p>';
    return;
  }
  ordersList.innerHTML = orders.reverse().map(o => `
    <div class="order-card">
      <strong>Order #${o.id}</strong> — <span class="status">${o.status}</span>
      <p>${new Date(o.date).toLocaleString()}</p>
      <ul>
        ${o.items.map(i => `<li>${i.name} × ${i.quantity} — ₹${i.price * i.quantity}</li>`).join('')}
      </ul>
      <p><strong>Total: ₹${o.total}</strong></p>
    </div>
  `).join('');
}

document.getElementById('cartBtn').addEventListener('click', showCart);

// ---------- Product listing ----------
function renderProducts() {
  productList.innerHTML = products.map(p => `
    <div class="product-card" onclick="showProductDetail(${p.id})">
      <img src="${p.image}" alt="${p.name}" />
      <h3>${p.name}</h3>
      <div class="price">₹${p.price}</div>
    </div>
  `).join('');
}

// ---------- Product detail ----------
function showProductDetail(id) {
  hideAllViews();
  document.getElementById('productDetailView').classList.remove('hidden');
  const p = products.find(prod => prod.id === id);
  productDetailContent.innerHTML = `
    <img src="${p.image}" alt="${p.name}" />
    <div class="detail-info">
      <h2>${p.name}</h2>
      <p>${p.description}</p>
      <div class="price">₹${p.price}</div>
      <p>In stock: ${p.stock}</p>
      <div class="qty-control">
        <button onclick="changeQty(-1)">−</button>
        <span id="qtyValue">1</span>
        <button onclick="changeQty(1)">+</button>
      </div>
      <button class="primary-btn" onclick="addToCart(${p.id})">Add to Cart</button>
    </div>
  `;
}

let currentQty = 1;
function changeQty(delta) {
  currentQty = Math.max(1, currentQty + delta);
  document.getElementById('qtyValue').textContent = currentQty;
}

function addToCart(productId) {
  const existing = cart.find(c => c.productId === productId);
  if (existing) {
    existing.quantity += currentQty;
  } else {
    cart.push({ productId, quantity: currentQty });
  }
  currentQty = 1;
  updateCartCount();
  alert('Added to cart!');
}

function updateCartCount() {
  cartCount.textContent = cart.reduce((sum, c) => sum + c.quantity, 0);
}

// ---------- Cart ----------
function renderCart() {
  if (!cart.length) {
    cartItemsEl.innerHTML = '<p>Your cart is empty.</p>';
    cartTotalEl.textContent = '';
    return;
  }
  let total = 0;
  cartItemsEl.innerHTML = cart.map(c => {
    const p = products.find(prod => prod.id === c.productId);
    const subtotal = p.price * c.quantity;
    total += subtotal;
    return `
      <div class="cart-item">
        <div class="item-info">
          <img src="${p.image}" alt="${p.name}" />
          <div>
            <strong>${p.name}</strong>
            <p>₹${p.price} × ${c.quantity} = ₹${subtotal}</p>
          </div>
        </div>
        <button class="secondary-btn" onclick="removeFromCart(${p.id})">Remove</button>
      </div>
    `;
  }).join('');
  cartTotalEl.textContent = `Total: ₹${total}`;
}

function removeFromCart(productId) {
  cart = cart.filter(c => c.productId !== productId);
  updateCartCount();
  renderCart();
}

document.getElementById('checkoutBtn').addEventListener('click', async () => {
  if (!currentUser) {
    alert('Please log in to place an order.');
    openAuthModal();
    return;
  }
  if (!cart.length) {
    alert('Your cart is empty.');
    return;
  }
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: cart })
  });
  const data = await res.json();
  if (!res.ok) {
    alert(data.error);
    return;
  }
  alert('Order placed successfully!');
  cart = [];
  updateCartCount();
  await loadProducts();
  showOrders();
});

// ---------- Auth ----------
const authModal = document.getElementById('authModal');
function openAuthModal() { authModal.classList.remove('hidden'); }
function closeAuthModal() { authModal.classList.add('hidden'); }

function toggleAuthForm() {
  document.getElementById('loginForm').classList.toggle('hidden');
  document.getElementById('registerForm').classList.toggle('hidden');
}

async function register() {
  const name = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  const res = await fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  });
  const data = await res.json();
  const errorEl = document.getElementById('regError');
  if (!res.ok) {
    errorEl.textContent = data.error;
    return;
  }
  errorEl.textContent = '';
  alert('Registered! Please log in.');
  toggleAuthForm();
}

async function login() {
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  const errorEl = document.getElementById('loginError');
  if (!res.ok) {
    errorEl.textContent = data.error;
    return;
  }
  errorEl.textContent = '';
  currentUser = data.name;
  renderAuthArea();
  closeAuthModal();
}

async function logout() {
  await fetch('/api/logout', { method: 'POST' });
  currentUser = null;
  renderAuthArea();
  showProducts();
}
