document.addEventListener("DOMContentLoaded", function(){
  // ---- ADMIN AUTO-INSERT START ----
  let users = JSON.parse(localStorage.getItem('users') || "[]");
  if (!users.some(u => u.email === "admin@dressshop.com")) {
    users.push({email: "admin@dressshop.com", password: "admin123", type: "admin"});
    localStorage.setItem('users', JSON.stringify(users));
  }
  // ---- ADMIN AUTO-INSERT END ----

  // Registration
  const regForm = document.getElementById('registerForm');
  if(regForm){
    regForm.onsubmit = function(e){
      e.preventDefault();
      const email = document.getElementById('regEmail').value.trim().toLowerCase();
      const password = document.getElementById('regPassword').value;
      const type = document.getElementById('regType').value;
      let users = JSON.parse(localStorage.getItem('users') || "[]");
      if(users.some(u => u.email === email)){
        document.getElementById('registerMsg').innerText = "Email already registered.";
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
      const email = document.getElementById('loginEmail').value.trim().toLowerCase();
      const password = document.getElementById('loginPassword').value;
      let users = JSON.parse(localStorage.getItem('users') || "[]");
      const user = users.find(u => u.email === email && u.password === password);
      if(user){
        localStorage.setItem('currentUser', JSON.stringify(user));
        window.location = user.type === 'admin' ? "add-product.html" : "products.html";
      }else{
        document.getElementById('loginMsg').innerText = "Invalid email or password.";
      }
    }
  }
});