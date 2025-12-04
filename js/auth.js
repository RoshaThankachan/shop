document.addEventListener("DOMContentLoaded", function(){
  // ---- ADMIN AUTO-INSERT START ----
  let users = JSON.parse(localStorage.getItem('users') || "[]");
  if (!users.some(u => u.email === "admin@dressshop.com")) {
    users.push({email: "admin@dressshop.com", password: "admin123", type: "admin"});
    localStorage.setItem('users', JSON.stringify(users));
  }
  // ---- ADMIN AUTO-INSERT END ----

  // Redirect if already logged in
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  const path = window.location.pathname;
  if (currentUser && (path.includes('login.html') || path.includes('register.html'))) {
    window.location.href = currentUser.type === 'admin' ? 'admin-home.html' : 'products.html';
  }

  // Registration
  const regForm = document.getElementById('registerForm');
  if(regForm){
    regForm.onsubmit = function(e){
      e.preventDefault();
      const emailInput = document.getElementById('regEmail');
      const passwordInput = document.getElementById('regPassword');
      const typeInput = document.getElementById('regType');
      const msgDiv = document.getElementById('registerMsg');

      const email = emailInput.value.trim().toLowerCase();
      const password = passwordInput.value;
      const type = typeInput.value;

      // Simple Validation
      if (!email || !password) {
        showError(msgDiv, "Please fill in all fields.");
        return;
      }
      if (password.length < 6) {
        showError(msgDiv, "Password must be at least 6 characters.");
        return;
      }

      let users = JSON.parse(localStorage.getItem('users') || "[]");
      if(users.some(u => u.email === email)){
        showError(msgDiv, "Email already registered.");
        return;
      }

      users.push({email, password, type});
      localStorage.setItem('users', JSON.stringify(users));
      
      alert('Registration successful! Please login.');
      window.location = "login.html";
    }
  }

  // Login
  const loginForm = document.getElementById('loginForm');
  if(loginForm){
    loginForm.onsubmit = function(e){
      e.preventDefault();
      const emailInput = document.getElementById('loginEmail');
      const passwordInput = document.getElementById('loginPassword');
      const msgDiv = document.getElementById('loginMsg');

      const email = emailInput.value.trim().toLowerCase();
      const password = passwordInput.value;

      if (!email || !password) {
        showError(msgDiv, "Please enter email and password.");
        return;
      }

      let users = JSON.parse(localStorage.getItem('users') || "[]");
      const user = users.find(u => u.email === email && u.password === password);

      if(user){
        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('loggedIn', 'true'); // Keep for compatibility with existing code if any
        window.location = user.type === 'admin' ? "admin-home.html" : "products.html";
      }else{
        showError(msgDiv, "Invalid email or password.");
      }
    }
  }

  function showError(element, message) {
    element.innerText = message;
    element.style.display = 'block';
    element.className = 'text-danger mt-2 fade-in';
    setTimeout(() => {
      element.innerText = '';
    }, 3000);
  }
});

function logout() {
  localStorage.removeItem('currentUser');
  localStorage.setItem('loggedIn', 'false');
  window.location = "login.html";
}