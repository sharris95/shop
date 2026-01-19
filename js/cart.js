import {
  getCart,
  updateQty,
  removeLine,
  cartSubtotal,
  cartCount,
  setCartCountBadge,
  clearCart,
  saveLastOrder
} from "./store.js";

const els = {
  list: document.getElementById("cartList"),
  empty: document.getElementById("cartEmpty"),
  subtotal: document.getElementById("subtotal"),
  form: document.getElementById("checkoutForm"),
  formError: document.getElementById("formError"),
  placeOrderBtn: document.getElementById("placeOrderBtn")
};

function money(n) {
  return `$${Number(n).toFixed(2)}`;
}

function row(l) {
  const thumb = l.image
    ? `<img src="${l.image}" alt="${l.imageAlt || l.title}" />`
    : `<div class="thumbPh" aria-hidden="true">IMG</div>`;

  return `
    <article class="cartItem" data-variant="${l.variantId}">
      <div class="cartThumb">${thumb}</div>
      <div>
        <div class="cartTop">
          <div>
            <h3 class="cartTitle">${l.title}</h3>
            <p class="cartMeta muted">${l.variantTitle}</p>
          </div>
          <button class="linkBtn" data-action="remove" type="button">Remove</button>
        </div>
        <div class="cartBottom">
          <label class="qty">
            <span class="label">Qty</span>
            <input data-action="qty" type="number" min="1" value="${l.qty}" inputmode="numeric" />
          </label>
          <div class="cartPrice">
            <span class="muted">${money(l.price)} each</span>
            <strong>${money(l.price * l.qty)}</strong>
          </div>
        </div>
      </div>
    </article>
  `;
}

function render() {
  const cart = getCart();
  const hasItems = cart.lines.length > 0;

  els.empty.hidden = hasItems;
  els.list.innerHTML = hasItems ? cart.lines.map(row).join("") : "";
  els.subtotal.textContent = money(cartSubtotal());

  setCartCountBadge();
  els.placeOrderBtn.disabled = cartCount() === 0;
}

els.list.addEventListener("click", e => {
  const btn = e.target.closest("[data-action='remove']");
  if (!btn) return;

  const item = e.target.closest(".cartItem");
  const variantId = item?.dataset?.variant;
  if (!variantId) return;

  removeLine(variantId);
  render();
});

els.list.addEventListener("change", e => {
  const input = e.target.closest("[data-action='qty']");
  if (!input) return;

  const item = e.target.closest(".cartItem");
  const variantId = item?.dataset?.variant;
  if (!variantId) return;

  updateQty(variantId, input.value);
  render();
});

function validate(fd) {
  const name = String(fd.get("name") || "").trim();
  const email = String(fd.get("email") || "").trim();
  const address = String(fd.get("address") || "").trim();
  const city = String(fd.get("city") || "").trim();
  const zip = String(fd.get("zip") || "").trim();

  if (!name || !email || !address || !city || !zip) return "Please fill out all fields.";
  if (!email.includes("@")) return "Please enter a valid email.";
  if (zip.length < 5) return "Please enter a valid ZIP code.";
  return "";
}

els.form.addEventListener("submit", e => {
  e.preventDefault();
  els.formError.textContent = "";

  if (cartCount() === 0) {
    els.formError.textContent = "Your cart is empty.";
    return;
  }

  const fd = new FormData(els.form);
  const msg = validate(fd);
  if (msg) {
    els.formError.textContent = msg;
    return;
  }

  const cart = getCart();
  const order = {
    id: `MS-${Math.random().toString(16).slice(2, 8).toUpperCase()}`,
    placedAt: new Date().toISOString(),
    subtotal: cartSubtotal(),
    lines: cart.lines,
    customer: Object.fromEntries(fd.entries())
  };

  saveLastOrder(order);
  clearCart();
  location.href = "./success.html";
});

render();
