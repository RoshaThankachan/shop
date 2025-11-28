// js/products.js

function getProducts() {
  return JSON.parse(localStorage.getItem('products') || "[]");
}

function setProducts(products) {
  localStorage.setItem('products', JSON.stringify(products));
}

function isAdmin() {
  const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
  return user.type === 'admin';
}

// Render Products
function renderProducts(containerId) {
  const products = getProducts();
  let html = '';

  for (let p of products) {
    let imgPath = p.photo
      ? (p.photo.startsWith('data:image/') ? p.photo : 'assets/' + p.photo)
      : 'https://via.placeholder.com/250x250?text=No+Image';

    html += `
      <div class="col-md-4">
        <div class="card material-shadow mb-4">
          <img src="${imgPath}" class="card-img-top" height="250" style="object-fit:cover;">
          <div class="card-body">
            <h5 class="card-title">${p.name}</h5>
            <p class="card-text">₹${p.price}</p>

            <button onclick="addToCart('${p.id}')" class="btn btn-primary">
              Add to Cart
            </button>

            ${isAdmin() ? `
              <button onclick="deleteProduct('${p.id}')" class="btn btn-danger mt-2">
                Delete
              </button>
            ` : ""}
          </div>
        </div>
      </div>`;
  }

  document.getElementById(containerId).innerHTML =
    html || "<p>No products found.</p>";
}

// Delete product
function deleteProduct(id) {
  if (!confirm("Are you sure you want to delete this product?")) return;

  let products = getProducts();
  const updated = products.filter(p => String(p.id).trim() !== String(id).trim());

  setProducts(updated);
  alert("Product deleted!");
  window.location.href = "products.html";
}

// Add to cart
function addToCart(id) {
  const userEmail = currentUserEmail ? currentUserEmail() : null;

  if (!userEmail) {
    alert("Please login to add to cart");
    return;
  }

  const products = getProducts();
  const product = products.find(p => String(p.id).trim() === String(id).trim());

  if (!product) {
    alert("Product not found");
    return;
  }

  let cart = getCartForUser();
  let existing = cart.find(i => String(i.id) === String(id));

  if (existing) existing.qty++;
  else cart.push({ id: id, qty: 1 });

  saveCartForUser(cart);

  alert("Added to cart!");
}
