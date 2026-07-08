const API = "https://fakestoreapi.com/products";

let allProducts = [];
let cart = [];

const productContainer = document.getElementById("products");
const message = document.getElementById("message");
const productCount = document.getElementById("product-count");
const statusText = document.getElementById("status-text");
const cartCount = document.getElementById("cart-count");
const totalDisplay = document.getElementById("total");
const searchInput = document.getElementById("search");

const state = {
  category: "all",
  mode: "all",
  search: ""
};

// ✅ Task 1,2,3: Fetch API
async function fetchProducts() {
  message.innerText = "Loading...";

  try {
    const res = await fetch(API);
    const data = await res.json();

    message.innerText = "";
    allProducts = data;
    refreshProducts();

  } catch (error) {
    message.innerHTML = "❌ Unable to Load Products<br><br>Please try again later.";
    productContainer.innerHTML = "";
    productCount.innerText = "0";
    statusText.innerText = "";
  }
}

function getFilteredProducts() {
  let products = allProducts.slice();

  if (state.category !== "all") {
    products = products.filter(p => p.category === state.category);
  }

  if (state.search.trim()) {
    const term = state.search.trim().toLowerCase();
    products = products.filter(p => p.title.toLowerCase().includes(term));
  }

  switch (state.mode) {
    case "below100":
      products = products.filter(p => p.price < 100);
      break;
    case "above100":
      products = products.filter(p => p.price > 100);
      break;
    case "first5":
      products = products.slice(0, 5);
      break;
    case "last5":
      products = products.slice(-5);
      break;
    case "highestRated":
      if (products.length) {
        const best = products.reduce((max, item) =>
          (item.rating?.rate ?? 0) > (max.rating?.rate ?? 0) ? item : max,
          products[0]
        );
        products = [best];
      }
      break;
    case "cheapest":
      if (products.length) {
        const cheapest = products.reduce((min, item) =>
          item.price < min.price ? item : min,
          products[0]
        );
        products = [cheapest];
      }
      break;
    case "costliest":
      if (products.length) {
        const costliest = products.reduce((max, item) =>
          item.price > max.price ? item : max,
          products[0]
        );
        products = [costliest];
      }
      break;
  }

  return products;
}

function refreshProducts() {
  const filteredProducts = getFilteredProducts();
  displayProducts(filteredProducts, state.mode === "nameOnly");
  updateStatus();
}

function updateStatus() {
  const modeLabels = {
    all: "Showing all products",
    nameOnly: "Showing product names only",
    below100: "Showing products below ₹100",
    above100: "Showing products above ₹100",
    first5: "Showing first 5 products",
    last5: "Showing last 5 products",
    highestRated: "Showing highest rated product",
    cheapest: "Showing cheapest product",
    costliest: "Showing costliest product"
  };

  const categoryLabel = state.category === "all" ? "" : ` • Category: ${state.category}`;
  const searchLabel = state.search.trim() ? ` • Search: "${state.search.trim()}"` : "";

  statusText.innerText = `${modeLabels[state.mode] || "Showing products"}${categoryLabel}${searchLabel}`;
}

// ✅ Display Products
function displayProducts(products, nameOnly = false) {
  productContainer.innerHTML = "";
  productCount.innerText = products.length;

  if (products.length === 0) {
    productContainer.innerHTML = "<p class='no-products'>No Products Found</p>";
    return;
  }

  products.forEach((product, index) => {
    const div = document.createElement("div");
    div.className = "card";
    const serial = `Product ${index + 1}`;

    if (nameOnly) {
      div.innerHTML = `
        <h4>${serial} - ${product.title}</h4>
      `;
    } else {
      const description = product.description || "No description available.";
      const truncatedDescription = description.length > 100
        ? `${description.slice(0, 100)}... Read More...`
        : description;

      div.innerHTML = `
        <img src="${product.image}" onclick="addToCart(${product.id}); flyBat(event)" />
        <h4>${serial} - ${product.title}</h4>
        <p class="product-category">Category : ${product.category}</p>
        <p class="product-rating">Rating : ⭐ ${product.rating?.rate ?? 0}</p>
        <p>${truncatedDescription}</p>
        <h3>$${product.price}</h3>
        <button onclick="addToCart(${product.id}); flyBat(event)">Buy Now</button>
      `;
    }

    productContainer.appendChild(div);
  });
}


// ✅ Task 6: Search
document.getElementById("search").addEventListener("input", (e) => {
  state.search = e.target.value;
  refreshProducts();
});


// ✅ Task 7: Category Filter
function filterCategory(cat) {
  state.category = cat;
  refreshProducts();
}

function applyMode(mode) {
  state.mode = mode;
  refreshProducts();
}


// ✅ Task 8: Add to Cart
function addToCart(id) {
  const item = allProducts.find(p => p.id === id);
  cart.push(item);
  
  playBellSound();
  updateCart();
}


// ✅ Task 9: Remove from Cart
function removeFromCart(index) {
  cart.splice(index, 1);
  updateCart();
}


// ✅ Task 10: Total Price & Display Cart Items
function updateCart() {
  cartCount.innerText = cart.length;

  let total = 0;
  cart.forEach(item => total += item.price);

  totalDisplay.innerText = total.toFixed(2);
  
  // Display cart items dynamically
  const cartItemsContainer = document.getElementById("cart-items");
  cartItemsContainer.innerHTML = "";
  
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = "<p style='color: #999;'>Your cart is empty</p>";
    return;
  }
  
  cart.forEach((item, index) => {
    const cartItem = document.createElement("div");
    cartItem.className = "cart-item";
    cartItem.innerHTML = `
      <div class="cart-item-info">
        <h4>${item.title.slice(0, 30)}</h4>
        <p>Price: $${item.price}</p>
      </div>
      <button onclick="removeFromCart(${index})" class="remove-btn">Remove</button>
    `;
    cartItemsContainer.appendChild(cartItem);
  });
}


// ✅ Bell Sound Function
function playBellSound() {
  const bellSound = document.getElementById("bell-sound");
  bellSound.currentTime = 0;
  bellSound.play().catch(e => console.log("Sound play error:", e));
}

// ✅ Bat Flying Animation
function flyBat(event) {
  const batContainer = document.getElementById("bat-container");
  const bat = document.createElement("div");
  bat.className = "bat";
  bat.innerText = "🦇";
  
  // Get click position
  const x = event.clientX || event.target.offsetLeft;
  const y = event.clientY || event.target.offsetTop;
  
  bat.style.left = x + "px";
  bat.style.top = y + "px";
  
  batContainer.appendChild(bat);
  
  // Remove bat after animation
  setTimeout(() => bat.remove(), 2000);
}

// ✅ Scroll to Top Button
window.addEventListener('scroll', () => {
  const scrollBtn = document.getElementById('scrollTopBtn');
  if (window.scrollY > 300) {
    scrollBtn.classList.add('show');
  } else {
    scrollBtn.classList.remove('show');
  }
});

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

// Start app
fetchProducts();