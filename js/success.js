import { loadLastOrder } from "./store.js";

const el = document.getElementById("receipt");

function money(n) {
  return `$${Number(n).toFixed(2)}`;
}

const order = loadLastOrder();

if (!order) {
  el.innerHTML = `<p class="muted">No recent order found.</p>`;
} else {
  el.innerHTML = `
    <div class="receiptRow"><span>Order</span><strong>${order.id}</strong></div>
    <div class="receiptRow"><span>Placed</span><strong>${new Date(order.placedAt).toLocaleString()}</strong></div>
    <div class="receiptRow"><span>Subtotal</span><strong>${money(order.subtotal)}</strong></div>
    <hr class="rule" />
    <h2 class="h2">Items</h2>
    <ul class="receiptList">
      ${order.lines.map(l => `<li>${l.title} (${l.variantTitle}) x${l.qty}</li>`).join("")}
    </ul>
  `;
}
