/* ==========================================================================
   Vanguard Market - Product Catalog & Shared Utilities
   ========================================================================== */

const STORAGE_KEYS = {
  PRODUCTS: "vm_products_v1",
  CART: "vm_cart_v1",
  ORDERS: "vm_orders_v1",
  USERS: "vm_users_v1",
  SESSION: "vm_session_v1",
  NEWSLETTER: "vm_newsletter_v1"
};

const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
      <rect width="600" height="450" fill="#e2e8f0"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#475569" font-family="sans-serif" font-size="22" font-weight="600">Vanguard Market Product</text>
    </svg>`
  );

const DEFAULT_PRODUCTS = [
  {
    id: "prod-101",
    name: "AeroStride Carbon Running Shoes",
    category: "Footwear",
    price: 149.0,
    discountPrice: 119.0,
    rating: 4.8,
    reviewsCount: 214,
    featured: true,
    trending: true,
    isNew: true,
    createdAt: "2026-11-18",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    description: "Engineered with a responsive dual-density midsole and breathable knit upper for daily road miles and tempo sessions."
  },
  {
    id: "prod-102",
    name: "Studio ANC Wireless Headphones",
    category: "Electronics",
    price: 229.0,
    discountPrice: 179.0,
    rating: 4.9,
    reviewsCount: 382,
    featured: true,
    trending: true,
    isNew: false,
    createdAt: "2026-10-04",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    description: "Adaptive active noise cancellation, 40-hour battery life, and plush memory-foam ear cushions for uninterrupted focus."
  },
  {
    id: "prod-103",
    name: "Nomad Commuter Backpack 26L",
    category: "Accessories",
    price: 125.0,
    discountPrice: null,
    rating: 4.7,
    reviewsCount: 129,
    featured: true,
    trending: false,
    isNew: true,
    createdAt: "2026-11-12",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
    description: "Weather-resistant ballistic nylon pack with a suspended 16-inch laptop sleeve, quick-access tech pocket, and luggage pass-through."
  },
  {
    id: "prod-104",
    name: "ChronoFit AMOLED Smart Watch",
    category: "Electronics",
    price: 199.0,
    discountPrice: 164.0,
    rating: 4.6,
    reviewsCount: 176,
    featured: true,
    trending: true,
    isNew: true,
    createdAt: "2026-11-20",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    description: "Bright always-on display, multi-sport GPS tracking, heart-rate and recovery insights, and 7-day battery endurance."
  },
  {
    id: "prod-105",
    name: "TechWeave Lightweight Shell Jacket",
    category: "Apparel",
    price: 165.0,
    discountPrice: 128.0,
    rating: 4.7,
    reviewsCount: 94,
    featured: false,
    trending: true,
    isNew: true,
    createdAt: "2026-11-15",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80",
    description: "Wind-blocking, water-repellent outer layer tailored with articulated sleeves and packable pocket storage."
  },
  {
    id: "prod-106",
    name: "Polarized Aviator Sun Shades",
    category: "Accessories",
    price: 89.0,
    discountPrice: 69.0,
    rating: 4.5,
    reviewsCount: 88,
    featured: false,
    trending: false,
    isNew: false,
    createdAt: "2026-09-22",
    image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80",
    description: "UV400 polarized lenses in a lightweight stainless-steel frame with anti-glare coating for bright outdoor days."
  },
  {
    id: "prod-107",
    name: "CourtLite Low-Top Court Sneaker",
    category: "Footwear",
    price: 115.0,
    discountPrice: null,
    rating: 4.6,
    reviewsCount: 151,
    featured: false,
    trending: true,
    isNew: false,
    createdAt: "2026-10-19",
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80",
    description: "Clean court-inspired silhouette crafted with smooth leather panels, cushioned insole, and durable rubber cup sole."
  },
  {
    id: "prod-108",
    name: "Merino Everyday Crewneck Hoodie",
    category: "Apparel",
    price: 110.0,
    discountPrice: 88.0,
    rating: 4.8,
    reviewsCount: 112,
    featured: true,
    trending: false,
    isNew: true,
    createdAt: "2026-11-08",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80",
    description: "Soft temperature-regulating blend that stays cozy without overheating—built for travel, lounging, and layering."
  }
];

const DEFAULT_ORDERS = [
  {
    id: "ORD-8492",
    customerName: "Jordan Taylor",
    email: "jordan.taylor@example.com",
    phone: "+1 (555) 234-8910",
    address: "742 Evergreen Terrace, Apt 4B",
    city: "Austin",
    state: "TX",
    items: [
      { id: "prod-102", name: "Studio ANC Wireless Headphones", price: 179.0, qty: 1 }
    ],
    total: 179.0,
    status: "Shipped",
    createdAt: "2026-11-20"
  },
  {
    id: "ORD-8493",
    customerName: "Maya Patel",
    email: "maya.patel@example.com",
    phone: "+1 (555) 876-4321",
    address: "190 Market Street",
    city: "Seattle",
    state: "WA",
    items: [
      { id: "prod-101", name: "AeroStride Carbon Running Shoes", price: 119.0, qty: 1 },
      { id: "prod-103", name: "Nomad Commuter Backpack 26L", price: 125.0, qty: 1 }
    ],
    total: 244.0,
    status: "Processing",
    createdAt: "2026-11-22"
  }
];

function initStorageDefaults() {
  if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CART)) {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(DEFAULT_ORDERS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    const demoUsers = [
      {
        name: "Demo Shopper",
        email: "shopper@vanguard.store",
        password: "Password123!"
      }
    ];
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(demoUsers));
  }
}

initStorageDefaults();

function getProducts() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS));
    return Array.isArray(parsed) && parsed.length ? parsed : [...DEFAULT_PRODUCTS];
  } catch {
    return [...DEFAULT_PRODUCTS];
  }
}

function saveProducts(products) {
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
}

function getProductById(id) {
  return getProducts().find((p) => p.id === id) || null;
}

function getEffectivePrice(product) {
  if (
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice !== "" &&
    Number(product.discountPrice) > 0 &&
    Number(product.discountPrice) < Number(product.price)
  ) {
    return Number(product.discountPrice);
  }
  return Number(product.price);
}

function formatMoney(amount) {
  return `$${Number(amount || 0).toFixed(2)}`;
}

function renderStars(rating) {
  const rounded = Math.round(Number(rating) || 4.5);
  const full = "★".repeat(Math.min(5, Math.max(0, rounded)));
  const empty = "☆".repeat(Math.max(0, 5 - rounded));
  return `${full}${empty}`;
}

function escapeHTML(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function showToast(message) {
  let toast = document.getElementById("vm-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "vm-toast";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}

function createProductCardHTML(product) {
  const effectivePrice = getEffectivePrice(product);
  const hasDiscount = effectivePrice < Number(product.price);
  const badgeHTML = hasDiscount
    ? `<span class="badge badge-sale">Sale</span>`
    : product.isNew
    ? `<span class="badge badge-new">New</span>`
    : "";

  return `
    <article class="product-card">
      <div class="product-img-wrap">
        <a href="product.html?id=${encodeURIComponent(product.id)}" aria-label="${escapeHTML(product.name)}">
          <img
            src="${escapeHTML(product.image || FALLBACK_IMAGE)}"
            alt="${escapeHTML(product.name)}"
            loading="lazy"
            onerror="this.src='${FALLBACK_IMAGE}'"
          />
        </a>
        ${badgeHTML}
      </div>
      <div class="product-body">
        <div class="product-category">${escapeHTML(product.category)}</div>
        <h3 class="product-title">
          <a href="product.html?id=${encodeURIComponent(product.id)}">${escapeHTML(product.name)}</a>
        </h3>
        <div class="product-rating" aria-label="Rated ${product.rating} out of 5 stars">
          ${renderStars(product.rating)} <span>(${Number(product.reviewsCount || 0)})</span>
        </div>
        <div class="product-price-row">
          <span class="price-current">${formatMoney(effectivePrice)}</span>
          ${hasDiscount ? `<span class="price-original">${formatMoney(product.price)}</span>` : ""}
        </div>
        <div class="product-actions">
          <button type="button" class="btn btn-primary btn-sm" data-add-to-cart="${escapeHTML(product.id)}">
            Add to Cart
          </button>
          <a href="product.html?id=${encodeURIComponent(product.id)}" class="btn btn-outline btn-sm">
            Details
          </a>
        </div>
      </div>
    </article>
  `;
}