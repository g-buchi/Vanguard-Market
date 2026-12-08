/* ==========================================================================
   Vanguard Market - Navigation, Storefront, Search, Filtering & Product View
   ========================================================================== */

function getSessionUser() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION)) || null;
  } catch {
    return null;
  }
}

function initSharedHeaderAndFooter() {
  // Mobile navigation toggle
  const menuBtn = document.getElementById("mobile-menu-btn");
  const mobileNav = document.getElementById("mobile-nav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", () => {
      const isOpen = mobileNav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Header search form redirects to shop.html with ?q=
  const searchForm = document.getElementById("header-search-form");
  const searchInput = document.getElementById("header-search-input");
  if (searchForm && searchInput) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const query = searchInput.value.trim();
      const target = query ? `shop.html?q=${encodeURIComponent(query)}` : "shop.html";
      window.location.href = target;
    });
  }

  // Account button label based on active session
  const sessionUser = getSessionUser();
  const accountLink = document.getElementById("account-nav-link");
  if (accountLink && sessionUser) {
    const firstName = sessionUser.name.split(" ")[0];
    accountLink.innerHTML = `👤 <span class="btn-label">${escapeHTML(firstName)}</span>`;
  }

  // Footer dynamic year & newsletter form
  const yearEl = document.getElementById("footer-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const newsletterForm = document.getElementById("newsletter-form");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const emailInput = newsletterForm.querySelector('input[type="email"]');
      const email = emailInput ? emailInput.value.trim() : "";
      if (!email || !email.includes("@")) {
        showToast("Please enter a valid email address.");
        return;
      }
      const list = JSON.parse(localStorage.getItem(STORAGE_KEYS.NEWSLETTER) || "[]");
      if (!list.includes(email)) {
        list.push(email);
        localStorage.setItem(STORAGE_KEYS.NEWSLETTER, JSON.stringify(list));
      }
      newsletterForm.reset();
      showToast("Subscribed! Check your inbox for 15% off.");
    });
  }
}

/* ---------------- Homepage Rendering ---------------- */
function initHomePage() {
  const featuredContainer = document.getElementById("featured-products-grid");
  const trendingContainer = document.getElementById("trending-products-grid");
  const newArrivalsContainer = document.getElementById("new-arrivals-grid");
  if (!featuredContainer && !trendingContainer && !newArrivalsContainer) return;

  const products = getProducts();

  if (featuredContainer) {
    const featured = products.filter((p) => p.featured).slice(0, 4);
    featuredContainer.innerHTML = (featured.length ? featured : products.slice(0, 4))
      .map(createProductCardHTML)
      .join("");
  }

  if (trendingContainer) {
    const trending = products.filter((p) => p.trending).slice(0, 4);
    trendingContainer.innerHTML = (trending.length ? trending : products.slice(0, 4))
      .map(createProductCardHTML)
      .join("");
  }

  if (newArrivalsContainer) {
    const arrivals = [...products]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 4);
    newArrivalsContainer.innerHTML = arrivals.map(createProductCardHTML).join("");
  }
}

/* ---------------- Shop Search, Filter & Sort ---------------- */
function initShopPage() {
  const grid = document.getElementById("shop-products-grid");
  if (!grid) return;

  const params = new URLSearchParams(window.location.search);
  const initialCategory = params.get("category") || "All";
  const initialQuery = params.get("q") || "";

  const searchInput = document.getElementById("shop-search-input");
  const maxPriceInput = document.getElementById("max-price-input");
  const maxPriceLabel = document.getElementById("max-price-label");
  const sortSelect = document.getElementById("sort-select");
  const resetBtn = document.getElementById("reset-filters-btn");
  const countLabel = document.getElementById("shop-results-count");
  const categoryListEl = document.getElementById("category-filter-list");

  const products = getProducts();
  const categories = ["All", ...new Set(products.map((p) => p.category).filter(Boolean))];

  if (categoryListEl) {
    categoryListEl.innerHTML = categories
      .map((cat) => {
        const checked = cat.toLowerCase() === initialCategory.toLowerCase() ? "checked" : "";
        return `
          <label class="filter-option">
            <input type="radio" name="category" value="${escapeHTML(cat)}" ${checked} />
            <span>${escapeHTML(cat)}</span>
          </label>
        `;
      })
      .join("");
  }

  if (searchInput) searchInput.value = initialQuery;

  const highestPrice = Math.max(250, ...products.map((p) => Math.ceil(getEffectivePrice(p))));
  if (maxPriceInput) {
    maxPriceInput.max = String(highestPrice);
    maxPriceInput.value = String(highestPrice);
  }
  if (maxPriceLabel) {
    maxPriceLabel.textContent = formatMoney(highestPrice);
  }

  function applyFiltersAndSort() {
    const selectedCategoryRadio = document.querySelector('input[name="category"]:checked');
    const selectedCategory = selectedCategoryRadio ? selectedCategoryRadio.value : "All";
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    const maxPrice = maxPriceInput ? Number(maxPriceInput.value) : Infinity;
    const sortBy = sortSelect ? sortSelect.value : "newest";

    if (maxPriceLabel) {
      maxPriceLabel.textContent = formatMoney(maxPrice);
    }

    let filtered = getProducts().filter((product) => {
      const matchesCategory =
        selectedCategory === "All" ||
        product.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      const matchesPrice = getEffectivePrice(product) <= maxPrice;
      return matchesCategory && matchesQuery && matchesPrice;
    });

    if (sortBy === "price-asc") {
      filtered.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    } else if (sortBy === "price-desc") {
      filtered.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    } else if (sortBy === "newest") {
      filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }

    if (countLabel) {
      countLabel.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? "product" : "products"}`;
    }

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3>No matching products found</h3>
          <p>Try clearing your search term or expanding your category and price filters.</p>
          <button type="button" class="btn btn-primary" id="empty-reset-btn">Reset Filters</button>
        </div>
      `;
      document.getElementById("empty-reset-btn")?.addEventListener("click", () => resetBtn?.click());
      return;
    }

    grid.innerHTML = filtered.map(createProductCardHTML).join("");
  }

  categoryListEl?.addEventListener("change", applyFiltersAndSort);
  searchInput?.addEventListener("input", applyFiltersAndSort);
  maxPriceInput?.addEventListener("input", applyFiltersAndSort);
  sortSelect?.addEventListener("change", applyFiltersAndSort);

  resetBtn?.addEventListener("click", () => {
    const allRadio = document.querySelector('input[name="category"][value="All"]');
    if (allRadio) allRadio.checked = true;
    if (searchInput) searchInput.value = "";
    if (sortSelect) sortSelect.value = "newest";
    if (maxPriceInput) maxPriceInput.value = String(highestPrice);
    applyFiltersAndSort();
  });

  applyFiltersAndSort();
}

/* ---------------- Product Detail Page ---------------- */
function initProductPage() {
  const detailRoot = document.getElementById("product-detail-container");
  if (!detailRoot) return;

  const params = new URLSearchParams(window.location.search);
  const allProducts = getProducts();
  const product = getProductById(params.get("id")) || allProducts[0];

  if (!product) {
    detailRoot.innerHTML = `<div class="empty-state"><h3>Product unavailable</h3><a href="shop.html" class="btn btn-primary">Back to Shop</a></div>`;
    return;
  }

  document.title = `${product.name} | Vanguard Market`;

  const effectivePrice = getEffectivePrice(product);
  const hasDiscount = effectivePrice < Number(product.price);
  const savingsPct = hasDiscount
    ? Math.round(((Number(product.price) - effectivePrice) / Number(product.price)) * 100)
    : 0;

  detailRoot.innerHTML = `
    <div class="product-detail-grid">
      <div class="product-detail-img">
        <img
          src="${escapeHTML(product.image || FALLBACK_IMAGE)}"
          alt="${escapeHTML(product.name)}"
          onerror="this.src='${FALLBACK_IMAGE}'"
        />
      </div>
      <div class="product-detail-info">
        <span class="product-category">${escapeHTML(product.category)}</span>
        <h1>${escapeHTML(product.name)}</h1>
        <div class="product-rating">
          ${renderStars(product.rating)}
          <span>${Number(product.rating).toFixed(1)} (${Number(product.reviewsCount || 0)} verified reviews)</span>
        </div>

        <div class="detail-price-box">
          <span class="price-current">${formatMoney(effectivePrice)}</span>
          ${hasDiscount ? `<span class="price-original">${formatMoney(product.price)}</span>` : ""}
          ${hasDiscount ? `<span class="discount-pill">Save ${savingsPct}%</span>` : ""}
        </div>

        <p style="color: var(--text-secondary);">${escapeHTML(product.description)}</p>

        <div class="detail-actions">
          <div class="qty-selector" aria-label="Quantity selector">
            <button type="button" id="qty-dec" aria-label="Decrease quantity">−</button>
            <input type="number" id="detail-qty" value="1" min="1" max="25" aria-label="Quantity" />
            <button type="button" id="qty-inc" aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="btn btn-primary" id="detail-add-cart">Add to Cart</button>
          <button type="button" class="btn btn-secondary" id="detail-buy-now">Buy Now</button>
        </div>
      </div>
    </div>
  `;

  const qtyInput = document.getElementById("detail-qty");
  document.getElementById("qty-dec")?.addEventListener("click", () => {
    const val = Math.max(1, (parseInt(qtyInput.value, 10) || 1) - 1);
    qtyInput.value = String(val);
  });
  document.getElementById("qty-inc")?.addEventListener("click", () => {
    const val = Math.min(25, (parseInt(qtyInput.value, 10) || 1) + 1);
    qtyInput.value = String(val);
  });

  document.getElementById("detail-add-cart")?.addEventListener("click", () => {
    addToCart(product.id, parseInt(qtyInput.value, 10) || 1);
  });

  document.getElementById("detail-buy-now")?.addEventListener("click", () => {
    addToCart(product.id, parseInt(qtyInput.value, 10) || 1);
    window.location.href = "checkout.html";
  });

  // Related products
  const relatedGrid = document.getElementById("related-products-grid");
  if (relatedGrid) {
    const related = allProducts
      .filter((p) => p.id !== product.id)
      .sort((a, b) => (b.category === product.category ? 1 : 0) - (a.category === product.category ? 1 : 0))
      .slice(0, 4);
    relatedGrid.innerHTML = related.map(createProductCardHTML).join("");
  }
}

/* ---------------- Cart Page ---------------- */
function initCartPage() {
  const cartItemsContainer = document.getElementById("cart-items-container");
  if (!cartItemsContainer) return;

  const subtotalEl = document.getElementById("cart-subtotal");
  const shippingEl = document.getElementById("cart-shipping");
  const totalEl = document.getElementById("cart-total");
  const checkoutBtn = document.getElementById("proceed-checkout-btn");

  function renderCartView() {
    const cart = getCart();
    if (!cart.length) {
      cartItemsContainer.innerHTML = `
        <div class="empty-state">
          <h3>Your cart is currently empty</h3>
          <p>Explore curated gear, footwear, and everyday essentials to fill your bag.</p>
          <a href="shop.html" class="btn btn-primary">Browse Products</a>
        </div>
      `;
      if (subtotalEl) subtotalEl.textContent = formatMoney(0);
      if (shippingEl) shippingEl.textContent = formatMoney(0);
      if (totalEl) totalEl.textContent = formatMoney(0);
      if (checkoutBtn) checkoutBtn.style.pointerEvents = "none";
      if (checkoutBtn) checkoutBtn.style.opacity = "0.5";
      return;
    }

    if (checkoutBtn) {
      checkoutBtn.style.pointerEvents = "auto";
      checkoutBtn.style.opacity = "1";
    }

    cartItemsContainer.innerHTML = cart
      .map((item) => {
        const product = getProductById(item.id);
        const unitPrice = product ? getEffectivePrice(product) : Number(item.price || 0);
        const imgSrc = product?.image || item.image || FALLBACK_IMAGE;
        const lineTotal = unitPrice * Number(item.qty || 1);

        return `
          <div class="cart-item" data-cart-id="${escapeHTML(item.id)}">
            <img src="${escapeHTML(imgSrc)}" alt="${escapeHTML(item.name)}" onerror="this.src='${FALLBACK_IMAGE}'" />
            <div>
              <a href="product.html?id=${encodeURIComponent(item.id)}" style="font-weight: 700;">${escapeHTML(item.name)}</a>
              <div style="font-size: 0.85rem; color: var(--text-muted);">${formatMoney(unitPrice)} each</div>
              <div class="cart-item-controls">
                <div class="qty-selector" style="margin-right: 0;">
                  <button type="button" class="cart-qty-dec" aria-label="Decrease quantity">−</button>
                  <input type="number" class="cart-qty-input" value="${item.qty}" min="1" max="50" aria-label="Item quantity" />
                  <button type="button" class="cart-qty-inc" aria-label="Increase quantity">+</button>
                </div>
                <button type="button" class="btn btn-danger btn-sm cart-remove-btn">Remove</button>
              </div>
            </div>
            <div style="text-align: right; font-weight: 800;">${formatMoney(lineTotal)}</div>
          </div>
        `;
      })
      .join("");

    const subtotal = getCartSubtotal();
    const shipping = subtotal >= 100 || subtotal === 0 ? 0 : 9.99;
    const total = subtotal + shipping;

    if (subtotalEl) subtotalEl.textContent = formatMoney(subtotal);
    if (shippingEl) shippingEl.textContent = shipping === 0 ? "FREE" : formatMoney(shipping);
    if (totalEl) totalEl.textContent = formatMoney(total);
  }

  cartItemsContainer.addEventListener("click", (e) => {
    const row = e.target.closest("[data-cart-id]");
    if (!row) return;
    const id = row.getAttribute("data-cart-id");
    const input = row.querySelector(".cart-qty-input");
    const currentQty = parseInt(input?.value, 10) || 1;

    if (e.target.classList.contains("cart-qty-dec")) {
      updateCartItemQty(id, currentQty - 1);
      renderCartView();
    } else if (e.target.classList.contains("cart-qty-inc")) {
      updateCartItemQty(id, currentQty + 1);
      renderCartView();
    } else if (e.target.classList.contains("cart-remove-btn")) {
      removeFromCart(id);
      renderCartView();
    }
  });

  cartItemsContainer.addEventListener("change", (e) => {
    if (!e.target.classList.contains("cart-qty-input")) return;
    const row = e.target.closest("[data-cart-id]");
    if (!row) return;
    const id = row.getAttribute("data-cart-id");
    updateCartItemQty(id, e.target.value);
    renderCartView();
  });

  renderCartView();
}

document.addEventListener("DOMContentLoaded", () => {
  initSharedHeaderAndFooter();
  initHomePage();
  initShopPage();
  initProductPage();
  initCartPage();
});