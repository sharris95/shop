const CART_KEY = "micro_store_cart_v1";
const ORDER_KEY = "micro_store_last_order_v1";

function readCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && Array.isArray(parsed.lines) ? parsed : { lines: [] };
  } catch {
    return { lines: [] };
  }
}

function writeCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

export function getCart() {
  return readCart();
}

export function clearCart() {
  writeCart({ lines: [] });
}

export function cartCount() {
  return readCart().lines.reduce((sum, l) => sum + Number(l.qty || 0), 0);
}

export function cartSubtotal() {
  return readCart().lines.reduce((sum, l) => sum + Number(l.price || 0) * Number(l.qty || 0), 0);
}

export function addToCart(line) {
  const cart = readCart();
  const existing = cart.lines.find(l => l.variantId === line.variantId);

  if (existing) {
    existing.qty += line.qty;
    if (!existing.image && line.image) existing.image = line.image;
    if (!existing.imageAlt && line.imageAlt) existing.imageAlt = line.imageAlt;
  } else {
    cart.lines.push({
      variantId: line.variantId,
      productHandle: line.productHandle,
      title: line.title,
      variantTitle: line.variantTitle,
      price: Number(line.price),
      qty: Number(line.qty),
      image: line.image || "",
      imageAlt: line.imageAlt || line.title
    });
  }

  writeCart(cart);
}

export function updateQty(variantId, qty) {
  const cart = readCart();
  const item = cart.lines.find(l => l.variantId === variantId);
  if (!item) return;

  const next = Number(qty);
  if (!Number.isFinite(next)) return;

  if (next <= 0) {
    cart.lines = cart.lines.filter(l => l.variantId !== variantId);
  } else {
    item.qty = next;
  }

  writeCart(cart);
}

export function removeLine(variantId) {
  const cart = readCart();
  cart.lines = cart.lines.filter(l => l.variantId !== variantId);
  writeCart(cart);
}

export function setCartCountBadge() {
  const el = document.getElementById("cartCount");
  if (!el) return;
  el.textContent = String(cartCount());
}

export function saveLastOrder(order) {
  localStorage.setItem(ORDER_KEY, JSON.stringify(order));
}

export function loadLastOrder() {
  try {
    const raw = localStorage.getItem(ORDER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
