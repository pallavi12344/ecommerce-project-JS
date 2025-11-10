// Global variables
let products = [];
let cart = [];

// Initialize app when the page loads
document.addEventListener("DOMContentLoaded", initApp);

async function initApp() {
  // Load saved cart from localStorage
  const storedCart = localStorage.getItem("cart");
  if (storedCart) {
    cart = JSON.parse(storedCart);
  }

  // Load products (from localStorage cache or API)
  const storedProducts = localStorage.getItem("products");
  if (storedProducts) {
    products = JSON.parse(storedProducts);
    displayProducts(products);
  } else {
    await loadProductsFromAPI();
  }

  // Display cart
  displayCart();

  // Add event listeners for filters
  document.getElementById("category-filter").addEventListener("change", filterProducts);
  document.getElementById("search-box").addEventListener("input", filterProducts);
}

// Fetch products from Fake Store API
async function loadProductsFromAPI() {
  try {
    const response = await fetch("https://fakestoreapi.com/products");
    const data = await response.json();

    // Map API data to our structure
    products = data.map(item => ({
      id: item.id,
      name: item.title,
      price: item.price,
      category: item.category,
      imageURL: item.image
    }));

    // Cache in localStorage
    saveProductsToStorage();

    // Show products
    displayProducts(products);
  } catch (error) {
    console.error("❌ Failed to load products from API", error);
    document.getElementById("product-list").innerHTML =
      "<p style='color:red;'>Failed to load products. Please refresh.</p>";
  }
}

// Display products dynamically
function displayProducts(filteredProducts) {
  const productList = document.getElementById("product-list");
  productList.innerHTML = "";

  filteredProducts.forEach(product => {
    const card = document.createElement("div");
    card.classList.add("product-card");

    card.innerHTML = `
      <img src="${product.imageURL}" alt="${product.name}">
      <h3>${product.name}</h3>
      <p>Price: $${product.price}</p>
      <button class="add-to-cart">Add to Cart</button>
    `;

    const button = card.querySelector(".add-to-cart");
    button.addEventListener("click", () => addToCart(product));

    productList.appendChild(card);
  });
}

// Filter by category + search
function filterProducts() {
  const category = document.getElementById("category-filter").value;
  const searchTerm = document.getElementById("search-box").value.toLowerCase();

  const filtered = products.filter(product => {
    const matchCategory = category === "all" || product.category === category;
    const matchSearch = product.name.toLowerCase().includes(searchTerm);
    return matchCategory && matchSearch;
  });

  displayProducts(filtered);
}

// Add to cart
function addToCart(product) {
  const existingItem = cart.find(item => item.id === product.id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCartToStorage();
  displayCart();
}

// Display cart contents
function displayCart() {
  const cartContainer = document.getElementById("cart");
  cartContainer.innerHTML = "";

  if (cart.length === 0) {
    cartContainer.innerHTML = "<p>Your cart is empty.</p>";
    return;
  }

  let total = 0;
  cart.forEach(item => {
    const cartItem = document.createElement("p");
    cartItem.textContent = `${item.name} - $${item.price} × ${item.quantity} = $${(item.price * item.quantity).toFixed(2)}`;

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => removeFromCart(item.id));

    cartItem.appendChild(removeBtn);
    cartContainer.appendChild(cartItem);
    total += item.price * item.quantity;
  });

  const totalDisplay = document.createElement("h3");
  totalDisplay.textContent = `Total: $${total.toFixed(2)}`;
  cartContainer.appendChild(totalDisplay);

  const clearBtn = document.createElement("button");
  clearBtn.textContent = "Clear Cart";
  clearBtn.addEventListener("click", clearCart);
  cartContainer.appendChild(clearBtn);

  const checkoutBtn = document.createElement("button");
  checkoutBtn.textContent = "Check Out";
  checkoutBtn.addEventListener("click", checkOut);
  cartContainer.appendChild(checkoutBtn);
}

// Remove single item
function removeFromCart(productId) {
  const item = cart.find(i => i.id === productId);
  if (item.quantity > 1) {
    item.quantity -= 1;
  } else {
    cart = cart.filter(i => i.id !== productId);
  }

  saveCartToStorage();
  displayCart();
}

// Clear cart
function clearCart() {
  cart = [];
  saveCartToStorage();
  displayCart();
}

// Checkout
function checkOut() {
  document.getElementById("cart").innerHTML = "<p>✅ Thank you for shopping!</p>";
  cart = [];
  saveCartToStorage();
}

// Save cart to localStorage
function saveCartToStorage() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

//save products to local storage
function saveProductsToStorage() {
    localStorage.setItem("products", JSON.stringify(products));
  }