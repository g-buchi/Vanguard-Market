/* ==========================================================================
   Vanguard Market - Shopping Cart State & Calculations
   ========================================================================== */

function getCart() {
  try {
    const items = JSON.parse(localStorage.getItem(STORAGE_KEYS.CART));
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function saveCart(cartItems) {
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cartItems));
  updateCartBadge();
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + Number(item.qty || 0), 0);
}

function getCartSubtotal() {
  return getCart().reduce((sum, item) => {
    const product = getProductById(item.id);
    const unitPrice = product ? getEffectivePrice(product) : Number(item.price || 0);
    return sum + unitPrice * Number(item.qty || 1);
  }, 0);
}

function addToCart(productId, qty = 1) {
  const product = getProductById(productId);
  if (!product) {
    showToast("Product not found.");
    return;
  }

  const quantityToAdd = Math.max(1, parseInt(qty, 10) || 1);
  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id);

  if (existing) {
    existing.qty += quantityToAdd;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: getEffectivePrice(product),
      image: product.image,
      category: product.category,
      qty: quantityToAdd
    });
  }

  saveCart(cart);
  showToast(`Added "${product.name}" to cart`);
}

function updateCartItemQty(productId, newQty) {
  const qty = parseInt(newQty, 10);
  if (Number.isNaN(qty) || qty <= 0) {
    removeFromCart(productId);
    return;
  }
  const cart = getCart();
  const item = cart.find((i) => i.id === productId);
  if (item) {
    item.qty = qty;
    saveCart(cart);
  }
}

function removeFromCart(productId) {
  const updated = getCart().filter((item) => item.id !== productId);
  saveCart(updated);
  showToast("Removed item from cart");
}

function clearCart() {
  saveCart([]);
}

function updateCartBadge() {
  const count = getCartCount();
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = String(count);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();

  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-add-to-cart]");
    if (btn) {
      const productId = btn.getAttribute("data-add-to-cart");
      addToCart(productId, 1);
    }
  });
});