const API = "/api";
let products = [];
let cart = [];
let activeCategory = "All";

const grid = document.getElementById("productGrid");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");

async function loadProducts() {
  try {
    const params = new URLSearchParams();
    if (activeCategory !== "All") params.set("category", activeCategory);
    const search = document.getElementById("searchInput").value.trim();
    if (search) params.set("search", search);
    const response = await fetch(`${API}/products?${params}`);
    if (!response.ok) throw new Error("Could not load products");
    products = await response.json();
    renderProducts();
  } catch (error) {
    grid.innerHTML = '<div class="no-results">Could not connect to the server. Please check that the app is running.</div>';
  }
}

function renderProducts() {
  document.getElementById("resultLabel").textContent = `${products.length} products available`;
  if (!products.length) {
    grid.innerHTML = '<div class="no-results">No products found. Try another search.</div>';
    return;
  }
  grid.innerHTML = products.map(p => `
    <article class="product-card">
      <div class="product-visual"><span class="product-category">${p.category}</span>${p.emoji}</div>
      <h3>${escapeHTML(p.name)}</h3>
      <p class="product-desc">${escapeHTML(p.description || p.unit)}</p>
      <div class="product-meta">
        <span class="price">₹${p.price}<small> / ${escapeHTML(p.unit)}</small></span>
        ${p.stock > 0 ? `<button class="add-button" onclick="addToCart('${p._id}')">＋ Add</button>` : '<span class="out-stock">Out of stock</span>'}
      </div>
    </article>`).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}

function addToCart(id) {
  const product = products.find(p => p._id === id);
  if (!product) return;
  const existing = cart.find(item => item.product._id === id);
  if (existing) {
    if (existing.quantity >= product.stock) return alert("You have added all available stock.");
    existing.quantity++;
  } else cart.push({ product, quantity: 1 });
  renderCart();
}

function changeQuantity(id, amount) {
  const item = cart.find(row => row.product._id === id);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) cart = cart.filter(row => row.product._id !== id);
  else if (item.quantity > item.product.stock) { item.quantity = item.product.stock; alert("Maximum available stock reached."); }
  renderCart();
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartTotal").textContent = `₹${total}`;
  document.getElementById("checkoutTotal").textContent = `₹${total}`;
  document.getElementById("checkoutButton").disabled = !cart.length;
  const holder = document.getElementById("cartItems");
  if (!cart.length) {
    holder.innerHTML = '<div class="empty-cart">🛒<h3>Your cart is empty</h3><p>Add some fresh groceries to get started.</p></div>';
    return;
  }
  holder.innerHTML = cart.map(item => `
    <div class="cart-row">
      <div class="cart-emoji">${item.product.emoji}</div>
      <div><h4>${escapeHTML(item.product.name)}</h4><small>₹${item.product.price} / ${escapeHTML(item.product.unit)}</small>
        <div class="quantity"><button onclick="changeQuantity('${item.product._id}',-1)">−</button><b>${item.quantity}</b><button onclick="changeQuantity('${item.product._id}',1)">＋</button></div>
      </div>
      <span class="cart-price">₹${item.product.price * item.quantity}</span>
    </div>`).join("");
}

function openCart() { cartDrawer.classList.add("open"); overlay.classList.add("show"); }
function closeCart() { cartDrawer.classList.remove("open"); overlay.classList.remove("show"); }

document.getElementById("cartToggle").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.getElementById("searchInput").addEventListener("input", debounce(loadProducts, 250));
document.getElementById("categories").addEventListener("click", event => {
  const button = event.target.closest("button[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".category").forEach(el => el.classList.toggle("active", el === button));
  loadProducts();
});

document.getElementById("checkoutButton").addEventListener("click", () => {
  closeCart();
  document.getElementById("checkoutModal").classList.add("show");
});
document.getElementById("closeCheckout").addEventListener("click", () => document.getElementById("checkoutModal").classList.remove("show"));

document.getElementById("checkoutForm").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = document.getElementById("placeOrderButton");
  const message = document.getElementById("formMessage");
  button.disabled = true;
  button.textContent = "Placing order...";
  message.textContent = "";
  const customer = Object.fromEntries(new FormData(form).entries());
  try {
    const response = await fetch(`${API}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customer, items: cart.map(item => ({ productId: item.product._id, quantity: item.quantity })) })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Order could not be placed.");
    message.textContent = `✓ ${result.message} Order ID: ${result.orderId}`;
    cart = [];
    renderCart();
    form.reset();
    await loadProducts();
    setTimeout(() => {
      document.getElementById("checkoutModal").classList.remove("show");
      message.textContent = "";
    }, 3500);
  } catch (error) {
    message.style.color = "#b45a4e";
    message.textContent = error.message;
  } finally {
    button.disabled = false;
    button.textContent = "Place order";
  }
});

function debounce(fn, delay) {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
}

loadProducts();
renderCart();
