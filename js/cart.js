// js/cart.js

function readLS(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch (e) {
    return null;
  }
}

function writeLS(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function currentUserEmail() {
  const u = JSON.parse(localStorage.getItem('currentUser') || "null");
  return u ? u.email : null;
}

function currentUser() {
  return JSON.parse(localStorage.getItem('currentUser') || "null");
}

function showSnackbar(msg) {
  alert(msg);
}

function getCartForUser() {
  const email = currentUserEmail();
  if (!email) return [];
  return readLS('cart_' + email) || [];
}

function saveCartForUser(cart) {
  const email = currentUserEmail();
  if (!email) return;
  writeLS('cart_' + email, cart);
}

// Add to Cart
function addToCart(productId) {
  productId = String(productId).trim();

  const cur = currentUserEmail();
  if (!cur) {
    showSnackbar('Please login to add to cart');
    return;
  }

  const products = getProducts();
  const prod = products.find(p => String(p.id) === productId);

  if (!prod) {
    showSnackbar('Product not found');
    return;
  }

  let cart = getCartForUser();
  let item = cart.find(i => String(i.id) === productId);

  if (item) item.qty++;
  else cart.push({ id: productId, qty: 1 });

  saveCartForUser(cart);
  showSnackbar('Added to cart');
}

// Remove Item
function removeFromCart(pid) {
  pid = String(pid);

  let cart = getCartForUser();
  cart = cart.filter(i => String(i.id) !== pid);

  saveCartForUser(cart);
  renderCart();
  showSnackbar('Removed');
}

// Update quantity
function updateQty(pid, qty) {
  pid = String(pid);

  qty = Number(qty);
  if (qty < 1) qty = 1;

  let cart = getCartForUser();
  const idx = cart.findIndex(i => String(i.id) === pid);

  if (idx === -1) return;

  cart[idx].qty = qty;
  saveCartForUser(cart);
  renderCart();
}

// Checkout
function checkout() {
  if (!confirm("Place order?")) return;

  saveCartForUser([]);
  renderCart();
  showSnackbar("Order placed — cart cleared");
}

// Render Cart
function renderCart() {
  const cur = currentUser();
  if (!cur) {
    window.location = 'index.html';
    return;
  }

  const cart = getCartForUser();
  const products = getProducts();
  const container = document.getElementById('cartContainer');

  container.innerHTML = '';

  if (!cart.length) {
    container.innerHTML = '<p>Your cart is empty.</p>';
    return;
  }

  const table = document.createElement('table');
  table.className = 'table';

  table.innerHTML = `
    <thead>
      <tr>
        <th>Product</th>
        <th>Price</th>
        <th>Qty</th>
        <th>Subtotal</th>
        <th></th>
      </tr>
    </thead>
  `;

  const tbody = document.createElement('tbody');
  let total = 0;

  cart.forEach(item => {
    const p = products.find(x => String(x.id) === String(item.id));
    if (!p) return;

    const subtotal = p.price * item.qty;
    total += subtotal;

    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td>${p.name}</td>
      <td>₹ ${p.price}</td>
      <td>
        <input type="number" min="1" value="${item.qty}" 
               style="width:70px" 
               onchange="updateQty('${p.id}', this.value)">
      </td>
      <td>₹ ${subtotal}</td>
      <td>
        <button class="btn btn-sm btn-danger" onclick="removeFromCart('${p.id}')">Remove</button>
      </td>
    `;

    tbody.appendChild(tr);
  });

  table.appendChild(tbody);

  const foot = document.createElement('div');
  foot.className = 'mt-3';
  foot.innerHTML = `
    <h5>Total: ₹ ${total}</h5>
    <button class="btn btn-success" onclick="checkout()">Checkout</button>
  `;

  container.appendChild(table);
  container.appendChild(foot);
}

document.addEventListener("DOMContentLoaded", renderCart);
