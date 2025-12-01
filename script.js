// ===== CART FUNCTIONALITY =====

// Initialize cart from localStorage or empty array
let cart = JSON.parse(localStorage.getItem('audiophileCart')) || [];

// Save cart to localStorage
function saveCart() {
  localStorage.setItem('audiophileCart', JSON.stringify(cart));
  updateCartBadge();
}

// Update cart badge count (updates all badges on the page)
function updateCartBadge() {
  const badges = document.querySelectorAll('.cart-badge');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  badges.forEach(badge => {
    badge.textContent = totalItems;
    badge.style.display = totalItems > 0 ? 'flex' : 'none';
  });
}

// Get product info from the current page
function getProductInfo() {
  const nameEl = document.querySelector('.headphone3-text h2, .speaker3-text h2');
  const priceEl = document.querySelector('.number span');
  const imgEl = document.querySelector('.headphone3-img img, .speaker3-img img');
  const descEl = document.querySelector('.headphone3-text p, .speaker3-text p');

  if (!nameEl || !priceEl) return null;

  return {
    id: nameEl.textContent.trim().toLowerCase().replace(/\s+/g, '-'),
    name: nameEl.textContent.trim(),
    price: priceEl.textContent.trim(),
    image: imgEl ? imgEl.src : '',
    description: descEl ? descEl.textContent.trim() : '',
    quantity: 1
  };
}

// Add item to cart
function addToCart() {
  const product = getProductInfo();
  if (!product) {
    alert('Could not get product information');
    return;
  }

  // Get quantity from the page
  const qtyEl = document.querySelector('.ad1');
  const quantity = qtyEl ? parseInt(qtyEl.textContent) : 1;
  product.quantity = quantity;

  // Check if item already in cart
  const existingIndex = cart.findIndex(item => item.id === product.id);
  if (existingIndex > -1) {
    cart[existingIndex].quantity += quantity;
  } else {
    cart.push(product);
  }

  saveCart();
}

// Remove item from cart
function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  renderCart();
}

// Update item quantity
function updateQuantity(productId, change) {
  const item = cart.find(item => item.id === productId);
  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      removeFromCart(productId);
    } else {
      saveCart();
      renderCart();
    }
  }
}

// Clear entire cart
function clearCart() {
  cart = [];
  saveCart();
  renderCart();
}

// Render cart popup content
function renderCart() {
  const cartItemsContainer = document.querySelector('.cart-items');
  const cartTotalEl = document.querySelector('.cart-total span:last-child');
  const cartCountEl = document.querySelector('.cart-header h3');

  if (!cartItemsContainer) return;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
    if (cartTotalEl) cartTotalEl.textContent = '$0';
    if (cartCountEl) cartCountEl.textContent = 'CART (0)';
    return;
  }

  let html = '';
  let total = 0;

  cart.forEach(item => {
    const priceNum = parseFloat(item.price.replace(/[$,]/g, ''));
    total += priceNum * item.quantity;

    html += `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-item-info">
          <h4>${item.name.split(' ')[0]}</h4>
          <p>${item.price}</p>
        </div>
        <div class="cart-item-qty">
          <button onclick="updateQuantity('${item.id}', -1)">-</button>
          <span>${item.quantity}</span>
          <button onclick="updateQuantity('${item.id}', 1)">+</button>
        </div>
      </div>
    `;
  });

  cartItemsContainer.innerHTML = html;
  if (cartTotalEl) cartTotalEl.textContent = `$${total.toLocaleString()}`;
  if (cartCountEl) cartCountEl.textContent = `CART (${cart.reduce((sum, item) => sum + item.quantity, 0)})`;
}

// Toggle cart popup
function toggleCart() {
  const overlay = document.querySelector('.cart-overlay');
  const popup = document.querySelector('.cart-popup');

  if (overlay && popup) {
    overlay.classList.toggle('active');
    popup.classList.toggle('active');
    if (popup.classList.contains('active')) {
      renderCart();
    }
  }
}

// Close cart when clicking overlay
function closeCart() {
  const overlay = document.querySelector('.cart-overlay');
  const popup = document.querySelector('.cart-popup');
  if (overlay) overlay.classList.remove('active');
  if (popup) popup.classList.remove('active');
}

// Quantity increment/decrement on product page
function setupQuantityControls() {
  const addBtns = document.querySelectorAll('.add-opt .add');
  if (addBtns.length === 3) {
    const minusBtn = addBtns[0];
    const qtyDisplay = addBtns[1];
    const plusBtn = addBtns[2];

    minusBtn.style.cursor = 'pointer';
    plusBtn.style.cursor = 'pointer';

    minusBtn.addEventListener('click', () => {
      let qty = parseInt(qtyDisplay.textContent);
      if (qty > 1) {
        qtyDisplay.textContent = qty - 1;
      }
    });

    plusBtn.addEventListener('click', () => {
      let qty = parseInt(qtyDisplay.textContent);
      qtyDisplay.textContent = qty + 1;
    });
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
  // Update cart badge
  updateCartBadge();

  // Setup quantity controls
  setupQuantityControls();

  // Setup Add to Cart button
  const addToCartBtn = document.querySelector('.add-btn .btn');
  if (addToCartBtn && addToCartBtn.textContent.includes('ADD TO CART')) {
    addToCartBtn.addEventListener('click', addToCart);
  }

  // Setup cart icon click
  const cartIcon = document.querySelector('.img img[alt="combined shape"]');
  if (cartIcon) {
    cartIcon.style.cursor = 'pointer';
    cartIcon.addEventListener('click', toggleCart);
  }

  // Setup overlay click to close
  const overlay = document.querySelector('.cart-overlay');
  if (overlay) {
    overlay.addEventListener('click', closeCart);
  }

  // Setup Remove All button
  const removeAllBtn = document.querySelector('.remove-all');
  if (removeAllBtn) {
    removeAllBtn.addEventListener('click', clearCart);
  }

  // Mobile menu toggle
  const menuToggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('nav') || document.querySelector('.nav');
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      nav.classList.toggle('active');
      // Toggle hamburger icon between ☰ and ✕
      if (nav.classList.contains('active')) {
        menuToggle.innerHTML = '&times;'; // ✕
      } else {
        menuToggle.innerHTML = '&#9776;'; // ☰
      }
    });
  }

  // Close menu when clicking a nav link
  const navLinks = document.querySelectorAll('.nav .navbar a');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (nav) {
        nav.classList.remove('active');
        if (menuToggle) menuToggle.innerHTML = '&#9776;';
      }
    });
  });
});