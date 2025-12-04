// js/products.js

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("productList")) {
    renderProducts("productList");
  }

  // Search Listener
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("keyup", (e) => {
      filterProducts(e.target.value, currentCategory);
    });
  }
});

let currentCategory = 'all';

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
function renderProducts(containerId, productsToRender = null) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const products = productsToRender || getProducts();
  let html = '';

  if (products.length === 0) {
    container.innerHTML = '<div class="col-12 text-center"><p class="text-muted">No products found.</p></div>';
    return;
  }

  for (let p of products) {
    let imgPath = p.photo
      ? (p.photo.startsWith('data:image/') ? p.photo : p.photo)
      : 'https://via.placeholder.com/300x300?text=No+Image';

    html += `
      <div class="col-md-4 mb-4 fade-in">
        <div class="card product-card h-100 border-0 shadow-sm">
          <div style="position: relative; overflow: hidden; border-radius: 16px 16px 0 0;">
             <img src="${imgPath}" class="card-img-top" height="280" style="object-fit:cover; transition: transform 0.5s ease;">
             <div class="overlay d-flex align-items-center justify-content-center" 
                  style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.3); opacity: 0; transition: 0.3s;">
                <button class="btn btn-light rounded-circle m-2" onclick="addToCart('${p.id}')" title="Add to Cart">
                  <span class="material-icons">shopping_cart</span>
                </button>
                <button class="btn btn-light rounded-circle m-2" onclick="toggleWishlist('${p.id}')" title="Wishlist">
                  <span class="material-icons">favorite_border</span>
                </button>
             </div>
          </div>
          <div class="card-body text-center">
            <h5 class="card-title fw-bold mb-1">${p.name}</h5>
            <p class="text-primary fw-bold mb-2">₹${p.price}</p>
            
            ${isAdmin() ? `
              <div class="d-flex justify-content-center gap-2 mt-3">
                <a href="edit-product.html?id=${p.id}" class="btn btn-sm btn-outline-warning">Edit</a>
                <button onclick="deleteProduct('${p.id}')" class="btn btn-sm btn-outline-danger">Delete</button>
              </div>
            ` : `
               <button onclick="addToCart('${p.id}')" class="btn btn-primary w-100 mt-2 material-shadow">Add to Cart</button>
            `}
          </div>
        </div>
      </div>`;
  }

  container.innerHTML = html;

  // Add hover effect for overlay
  document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      const overlay = card.querySelector('.overlay');
      const img = card.querySelector('img');
      if (overlay) overlay.style.opacity = '1';
      if (img) img.style.transform = 'scale(1.1)';
    });
    card.addEventListener('mouseleave', () => {
      const overlay = card.querySelector('.overlay');
      const img = card.querySelector('img');
      if (overlay) overlay.style.opacity = '0';
      if (img) img.style.transform = 'scale(1)';
    });
  });
}

// Filter Logic
function filterCategory(category) {
  currentCategory = category;
  const searchVal = document.getElementById("searchInput") ? document.getElementById("searchInput").value : "";
  filterProducts(searchVal, category);

  // Update active button state
  document.querySelectorAll('.filter-btns button').forEach(btn => {
    btn.classList.remove('active', 'btn-primary');
    btn.classList.add('btn-outline-dark');
    if (btn.innerText.toLowerCase() === category || (category === 'all' && btn.innerText === 'All')) {
      btn.classList.remove('btn-outline-dark');
      btn.classList.add('btn-primary');
    }
  });
}

function filterProducts(keyword = "", category = "all") {
  let products = getProducts();

  if (category !== 'all') {
    products = products.filter(p => (p.category || "").toLowerCase() === category.toLowerCase());
  }

  if (keyword) {
    products = products.filter(p => p.name.toLowerCase().includes(keyword.toLowerCase()));
  }

  renderProducts("productList", products);
}

// Delete product
function deleteProduct(id) {
  if (!confirm("Are you sure you want to delete this product?")) return;

  let products = getProducts();
  const updated = products.filter(p => String(p.id).trim() !== String(id).trim());

  setProducts(updated);
  alert("Product deleted!");
  renderProducts("productList");
}

// Wishlist (Mock)
function toggleWishlist(id) {
  alert("Added to wishlist (feature coming soon)!");
}

// Add to cart (Requires cart.js functions, but we'll inline a safe version or rely on global scope if loaded)
// Ideally, we should move shared logic to a utils.js or similar, but for now we'll check if addToCart exists in global scope from cart.js
// If not, we implement a basic version here.

// We will overwrite the global addToCart to ensure it works even if cart.js isn't loaded or to use this specific logic
window.addToCart = function (id) {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  if (!user) {
    alert("Please login to add to cart");
    window.location.href = "login.html";
    return;
  }

  const products = getProducts();
  const product = products.find(p => String(p.id).trim() === String(id).trim());

  if (!product) {
    alert("Product not found");
    return;
  }

  let cartKey = 'cart_' + user.email;
  let cart = JSON.parse(localStorage.getItem(cartKey) || "[]");

  let existing = cart.find(i => String(i.id) === String(id));

  if (existing) existing.qty++;
  else cart.push({ id: id, qty: 1 });

  localStorage.setItem(cartKey, JSON.stringify(cart));
  alert("Added to cart!");
};
