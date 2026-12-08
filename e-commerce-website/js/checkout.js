/* ==========================================================================
   Vanguard Market - Checkout Validation & Order Processing
   ========================================================================== */

function getOrders() {
  try {
    const orders = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS));
    return Array.isArray(orders) ? orders : [];
  } catch {
    return [];
  }
}

function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
}

function initCheckoutPage() {
  const form = document.getElementById("checkout-form");
  const summaryItemsEl = document.getElementById("checkout-summary-items");
  if (!form || !summaryItemsEl) return;

  const subtotalEl = document.getElementById("checkout-subtotal");
  const shippingEl = document.getElementById("checkout-shipping");
  const totalEl = document.getElementById("checkout-total");
  const confirmationEl = document.getElementById("order-confirmation");

  const cart = getCart();
  const subtotal = getCartSubtotal();
  const shipping = subtotal >= 100 || subtotal === 0 ? 0 : 9.99;
  const total = subtotal + shipping;

  if (!cart.length) {
    summaryItemsEl.innerHTML = `<p style="color: var(--text-secondary);">Your cart is empty. <a href="shop.html" style="color: var(--accent); font-weight: 600;">Add items first</a>.</p>`;
  } else {
    summaryItemsEl.innerHTML = cart
      .map((item) => {
        const product = getProductById(item.id);
        const unitPrice = product ? getEffectivePrice(product) : Number(item.price || 0);
        return `
          <div class="summary-row">
            <span>${escapeHTML(item.name)} × ${item.qty}</span>
            <strong>${formatMoney(unitPrice * item.qty)}</strong>
          </div>
        `;
      })
      .join("");
  }

  if (subtotalEl) subtotalEl.textContent = formatMoney(subtotal);
  if (shippingEl) shippingEl.textContent = shipping === 0 ? "FREE" : formatMoney(shipping);
  if (totalEl) totalEl.textContent = formatMoney(total);

  // Prefill from logged-in user if available
  const session = getSessionUser();
  if (session) {
    const nameInput = document.getElementById("checkout-name");
    const emailInput = document.getElementById("checkout-email");
    if (nameInput && !nameInput.value) nameInput.value = session.name || "";
    if (emailInput && !emailInput.value) emailInput.value = session.email || "";
  }

  function setFieldError(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!getCart().length) {
      showToast("Your cart is empty. Add products before placing an order.");
      return;
    }

    const fullName = document.getElementById("checkout-name").value.trim();
    const email = document.getElementById("checkout-email").value.trim();
    const phone = document.getElementById("checkout-phone").value.trim();
    const address = document.getElementById("checkout-address").value.trim();
    const city = document.getElementById("checkout-city").value.trim();
    const state = document.getElementById("checkout-state").value.trim();

    ["err-name", "err-email", "err-phone", "err-address", "err-city", "err-state"].forEach((id) =>
      setFieldError(id, "")
    );

    let valid = true;
    if (fullName.length < 2) {
      setFieldError("err-name", "Please enter your full name.");
      valid = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError("err-email", "Please enter a valid email address.");
      valid = false;
    }
    if (phone.replace(/\D/g, "").length < 7) {
      setFieldError("err-phone", "Please enter a valid phone number.");
      valid = false;
    }
    if (address.length < 5) {
      setFieldError("err-address", "Please enter a street delivery address.");
      valid = false;
    }
    if (city.length < 2) {
      setFieldError("err-city", "Please enter your city.");
      valid = false;
    }
    if (state.length < 2) {
      setFieldError("err-state", "Please enter your state or region.");
      valid = false;
    }

    if (!valid) {
      showToast("Please fix the highlighted checkout fields.");
      return;
    }

    const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder = {
      id: orderId,
      customerName: fullName,
      email,
      phone,
      address,
      city,
      state,
      items: getCart().map((item) => {
        const product = getProductById(item.id);
        return {
          id: item.id,
          name: item.name,
          price: product ? getEffectivePrice(product) : Number(item.price || 0),
          qty: Number(item.qty || 1)
        };
      }),
      total,
      status: "Processing",
      createdAt: new Date().toISOString().slice(0, 10)
    };

    const orders = getOrders();
    orders.unshift(newOrder);
    saveOrders(orders);
    clearCart();

    form.style.display = "none";
    if (summaryItemsEl) summaryItemsEl.innerHTML = `<p style="color: var(--text-muted);">Order placed.</p>`;
    if (subtotalEl) subtotalEl.textContent = formatMoney(0);
    if (shippingEl) shippingEl.textContent = formatMoney(0);
    if (totalEl) totalEl.textContent = formatMoney(0);

    if (confirmationEl) {
      confirmationEl.style.display = "block";
      confirmationEl.innerHTML = `
        <div class="alert alert-success">
          <strong>Order Confirmed — ${escapeHTML(orderId)}</strong><br/>
          Thank you, ${escapeHTML(fullName)}. Your demo order has been recorded and is now visible in the Admin Dashboard.
        </div>
        <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
          <a href="shop.html" class="btn btn-primary">Continue Shopping</a>
          <a href="admin.html" class="btn btn-outline">View in Admin Orders</a>
        </div>
      `;
    }

    showToast(`Order ${orderId} placed successfully!`);
  });
}

document.addEventListener("DOMContentLoaded", initCheckoutPage);