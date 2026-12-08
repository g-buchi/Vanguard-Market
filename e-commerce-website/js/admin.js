/* ==========================================================================
   Vanguard Market - Admin Dashboard (Products & Customer Orders)
   ========================================================================== */

function initAdminPage() {
  const productForm = document.getElementById("admin-product-form");
  const productsTableBody = document.getElementById("admin-products-tbody");
  const ordersTableBody = document.getElementById("admin-orders-tbody");
  if (!productForm || !productsTableBody || !ordersTableBody) return;

  const formTitle = document.getElementById("admin-form-title");
  const editIdInput = document.getElementById("admin-edit-id");
  const cancelEditBtn = document.getElementById("admin-cancel-edit");

  function updateStats() {
    const products = getProducts();
    const orders = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || "[]");
    const revenue = orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + Number(o.total || 0), 0);

    document.getElementById("stat-products").textContent = String(products.length);
    document.getElementById("stat-orders").textContent = String(orders.length);
    document.getElementById("stat-revenue").textContent = formatMoney(revenue);
    document.getElementById("stat-pending").textContent = String(
      orders.filter((o) => o.status === "Processing").length
    );
  }

  function renderAdminProducts() {
    const products = getProducts();
    productsTableBody.innerHTML = products
      .map((p) => {
        const eff = getEffectivePrice(p);
        return `
          <tr>
            <td>
              <strong>${escapeHTML(p.name)}</strong><br/>
              <small style="color: var(--text-muted);">${escapeHTML(p.id)}</small>
            </td>
            <td>${escapeHTML(p.category)}</td>
            <td>
              <strong>${formatMoney(eff)}</strong>
              ${eff < Number(p.price) ? `<br/><small style="text-decoration: line-through; color: var(--text-muted);">${formatMoney(p.price)}</small>` : ""}
            </td>
            <td>
              <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
                <button type="button" class="btn btn-outline btn-sm admin-edit-btn" data-id="${escapeHTML(p.id)}">Edit</button>
                <button type="button" class="btn btn-danger btn-sm admin-del-btn" data-id="${escapeHTML(p.id)}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function getStatusClass(status) {
    const map = {
      Processing: "status-processing",
      Shipped: "status-shipped",
      Delivered: "status-delivered",
      Cancelled: "status-cancelled"
    };
    return map[status] || "status-processing";
  }

  function renderAdminOrders() {
    const orders = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || "[]");
    if (!orders.length) {
      ordersTableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No orders yet.</td></tr>`;
      return;
    }

    const statuses = ["Processing", "Shipped", "Delivered", "Cancelled"];
    ordersTableBody.innerHTML = orders
      .map((o) => {
        const optionsHTML = statuses
          .map((st) => `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`)
          .join("");
        return `
          <tr>
            <td><strong>${escapeHTML(o.id)}</strong><br/><small style="color: var(--text-muted);">${escapeHTML(o.createdAt || "")}</small></td>
            <td>${escapeHTML(o.customerName)}<br/><small style="color: var(--text-muted);">${escapeHTML(o.city)}, ${escapeHTML(o.state)}</small></td>
            <td><strong>${formatMoney(o.total)}</strong></td>
            <td><span class="status-pill ${getStatusClass(o.status)}">${escapeHTML(o.status)}</span></td>
            <td>
              <select class="admin-order-status" data-order-id="${escapeHTML(o.id)}" aria-label="Order status for ${escapeHTML(o.id)}" style="padding: 0.35rem 0.5rem; border: 1px solid var(--border-strong); border-radius: var(--radius-sm);">
                ${optionsHTML}
              </select>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function resetForm() {
    productForm.reset();
    editIdInput.value = "";
    formTitle.textContent = "Add New Product";
    cancelEditBtn.style.display = "none";
  }

  productForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("prod-name").value.trim();
    const category = document.getElementById("prod-category").value.trim();
    const price = parseFloat(document.getElementById("prod-price").value);
    const discountRaw = document.getElementById("prod-discount").value.trim();
    const discountPrice = discountRaw === "" ? null : parseFloat(discountRaw);
    const image = document.getElementById("prod-image").value.trim() || FALLBACK_IMAGE;
    const description = document.getElementById("prod-description").value.trim();
    const featured = document.getElementById("prod-featured").checked;
    const trending = document.getElementById("prod-trending").checked;
    const isNew = document.getElementById("prod-new").checked;

    if (!name || !category || Number.isNaN(price) || price <= 0) {
      showToast("Please provide a valid product name, category, and positive price.");
      return;
    }

    const products = getProducts();
    const editingId = editIdInput.value;

    if (editingId) {
      const idx = products.findIndex((p) => p.id === editingId);
      if (idx !== -1) {
        products[idx] = {
          ...products[idx],
          name,
          category,
          price,
          discountPrice: Number.isNaN(discountPrice) ? null : discountPrice,
          image,
          description: description || products[idx].description,
          featured,
          trending,
          isNew
        };
        saveProducts(products);
        showToast(`Updated "${name}".`);
      }
    } else {
      const newProduct = {
        id: `prod-${Date.now().toString().slice(-6)}`,
        name,
        category,
        price,
        discountPrice: Number.isNaN(discountPrice) ? null : discountPrice,
        rating: 4.7,
        reviewsCount: 1,
        featured,
        trending,
        isNew,
        createdAt: new Date().toISOString().slice(0, 10),
        image,
        description: description || "Quality item managed via Vanguard Market Admin."
      };
      products.unshift(newProduct);
      saveProducts(products);
      showToast(`Added "${name}" to catalog.`);
    }

    resetForm();
    renderAdminProducts();
    updateStats();
  });

  cancelEditBtn?.addEventListener("click", resetForm);

  productsTableBody.addEventListener("click", (e) => {
    const editBtn = e.target.closest(".admin-edit-btn");
    const delBtn = e.target.closest(".admin-del-btn");

    if (editBtn) {
      const product = getProductById(editBtn.getAttribute("data-id"));
      if (!product) return;
      editIdInput.value = product.id;
      formTitle.textContent = `Edit Product (${product.id})`;
      cancelEditBtn.style.display = "inline-flex";

      document.getElementById("prod-name").value = product.name;
      document.getElementById("prod-category").value = product.category;
      document.getElementById("prod-price").value = String(product.price);
      document.getElementById("prod-discount").value =
        product.discountPrice !== null && product.discountPrice !== undefined
          ? String(product.discountPrice)
          : "";
      document.getElementById("prod-image").value = product.image || "";
      document.getElementById("prod-description").value = product.description || "";
      document.getElementById("prod-featured").checked = Boolean(product.featured);
      document.getElementById("prod-trending").checked = Boolean(product.trending);
      document.getElementById("prod-new").checked = Boolean(product.isNew);
      productForm.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    if (delBtn) {
      const id = delBtn.getAttribute("data-id");
      const target = getProductById(id);
      const remaining = getProducts().filter((p) => p.id !== id);
      saveProducts(remaining);
      if (editIdInput.value === id) resetForm();
      renderAdminProducts();
      updateStats();
      showToast(`Deleted "${target?.name || id}".`);
    }
  });

  ordersTableBody.addEventListener("change", (e) => {
    if (!e.target.classList.contains("admin-order-status")) return;
    const orderId = e.target.getAttribute("data-order-id");
    const nextStatus = e.target.value;
    const orders = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || "[]");
    const order = orders.find((o) => o.id === orderId);
    if (order) {
      order.status = nextStatus;
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
      renderAdminOrders();
      updateStats();
      showToast(`Order ${orderId} marked as ${nextStatus}.`);
    }
  });

  renderAdminProducts();
  renderAdminOrders();
  updateStats();
}

document.addEventListener("DOMContentLoaded", initAdminPage);