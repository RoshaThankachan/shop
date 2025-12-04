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
  // Create snackbar element if not exists
  let snackbar = document.getElementById('snackbar');
  if (!snackbar) {
    snackbar = document.createElement('div');
    snackbar.id = 'snackbar';
    snackbar.style.cssText = `
      visibility: hidden;
      min-width: 250px;
      margin-left: -125px;
      background-color: #333;
      color: #fff;
      text-align: center;
      border-radius: 2px;
      padding: 16px;
      position: fixed;
      z-index: 1;
      left: 50%;
      bottom: 30px;
      font-size: 17px;
    `;
    document.body.appendChild(snackbar);
  }
  snackbar.innerText = msg;
  snackbar.style.visibility = 'visible';
  setTimeout(function () { snackbar.style.visibility = 'hidden'; }, 3000);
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

// Add to Cart (Global function to be used by other pages)
window.addToCart = function (productId) {
  productId = String(productId).trim();

  const cur = currentUserEmail();
  if (!cur) {
    alert('Please login to add to cart');
    window.location.href = "login.html";
    return;
  }

  // We need to get products. If getProducts is not defined (e.g. products.js not loaded), we try to load from LS directly
  let products = [];
  if (typeof getProducts === 'function') {
    products = getProducts();
  } else {
    products = JSON.parse(localStorage.getItem('products') || "[]");
  }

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
  showSnackbar('Item removed from cart');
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
  const cart = getCartForUser();
  if (cart.length === 0) {
    showSnackbar("Your cart is empty!");
    return;
  }

  if (!confirm("Proceed to checkout?")) return;

  // Mock Checkout Process
  // In a real app, this would redirect to payment
  // Here we just clear cart and show success
  saveCartForUser([]);
  renderCart();

  // Create Order History (Mock)
  const email = currentUserEmail();
  let orders = readLS('orders_' + email) || [];
  orders.push({
    id: 'ord-' + Date.now(),
    date: new Date().toLocaleDateString(),
    items: cart,
    total: document.getElementById('totalAmountDisplay') ? document.getElementById('totalAmountDisplay').innerText : '0'
  });
  writeLS('orders_' + email, orders);

  alert("Order placed successfully! Thank you for shopping.");
}

// Render Cart
function renderCart() {
  const container = document.getElementById('cartContainer');
  if (!container) return; // Not on cart page

  const cur = currentUser();
  if (!cur) {
    window.location = 'login.html';
    return;
  }

  const cart = getCartForUser();
  // Get products from LS directly to avoid dependency issues if products.js not loaded
  const products = JSON.parse(localStorage.getItem('products') || "[]");

  container.innerHTML = '';

  if (!cart.length) {
    container.innerHTML = `
      <div class="text-center py-5">
        <span class="material-icons text-muted" style="font-size: 64px;">shopping_cart_checkout</span>
        <h3 class="mt-3 text-muted">Your cart is empty</h3>
        <a href="products.html" class="btn btn-primary mt-3">Start Shopping</a>
      </div>
    `;
    if (document.getElementById('totalAmountDisplay')) document.getElementById('totalAmountDisplay').innerText = '₹0';
    return;
  }

  const table = document.createElement('div');
  table.className = 'table-responsive';

  let html = `
    <table class="table table-hover align-middle">
      <thead class="table-light">
        <tr>
          <th>Product</th>
          <th>Price</th>
          <th>Quantity</th>
          <th>Subtotal</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
  `;

  let total = 0;

  cart.forEach(item => {
    const p = products.find(x => String(x.id) === String(item.id));
    if (!p) return;

    const subtotal = p.price * item.qty;
    total += subtotal;

    let imgPath = p.photo
      ? (p.photo.startsWith('data:image/') ? p.photo : p.photo)
      : 'https://via.placeholder.com/50';

    html += `
      <tr>
        <td>
          <div class="d-flex align-items-center">
            <img src="${imgPath}" class="rounded me-3" width="50" height="50" style="object-fit:cover;">
            <span class="fw-bold">${p.name}</span>
          </div>
        </td>
        <td>₹${p.price}</td>
        <td>
          <input type="number" min="1" value="${item.qty}" 
                 class="form-control form-control-sm qty-box" 
                 onchange="updateQty('${p.id}', this.value)">
        </td>
        <td>₹${subtotal}</td>
        <td>
          <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart('${p.id}')">
            <span class="material-icons" style="font-size: 18px; vertical-align: middle;">delete</span>
          </button>
        </td>
      </tr>
    `;
  });

  html += `</tbody></table>`;
  table.innerHTML = html;

  container.appendChild(table);

  if (document.getElementById('totalAmountDisplay')) {
    document.getElementById('totalAmountDisplay').innerText = '₹' + total;
  }
}

document.addEventListener("DOMContentLoaded", renderCart);
