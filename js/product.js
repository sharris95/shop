import { getProductByHandle } from "./api.js";
import { addToCart, setCartCountBadge } from "./store.js";
import { getParam, money } from "./utils.js";

const els = {
  media: document.getElementById("media"),
  title: document.getElementById("title"),
  meta: document.getElementById("meta"),
  priceNow: document.getElementById("priceNow"),
  priceWas: document.getElementById("priceWas"),
  desc: document.getElementById("desc"),
  variant: document.getElementById("variant"),
  qty: document.getElementById("qty"),
  addBtn: document.getElementById("addBtn"),
  status: document.getElementById("status"),
  error: document.getElementById("error")
};

let currentImageSrc = "";

function getColorFromVariantTitle(title) {
  if (!title) return "";
  return String(title).split("/")[0].trim();
}

function pickImageForColor(p, color) {
  if (p && color && p.imagesByColor && p.imagesByColor[color]) {
    return p.imagesByColor[color];
  }
  return p.image || "";
}

function renderMedia(p, color) {
  const src = pickImageForColor(p, color);
  currentImageSrc = src;

  const img = src
    ? `<img id="productImg" src="${src}" alt="${p.imageAlt || p.title}" />`
    : `<div class="mediaPh" aria-hidden="true">IMG</div>`;
  els.media.innerHTML = img;
}

function renderVariants(p) {
  els.variant.innerHTML = p.variants.map(v => {
    const disabled = v.available ? "" : "disabled";
    const label = v.available ? v.title : `${v.title} (Sold out)`;
    return `<option value="${v.id}" ${disabled}>${label}</option>`;
  }).join("");
}

async function init() {
  const handle = getParam("handle");
  if (!handle) {
    els.error.textContent = "Missing product handle.";
    els.addBtn.disabled = true;
    return;
  }

  const p = await getProductByHandle(handle);
  document.title = p.title;

  renderMedia(p, "");

  els.title.textContent = p.title;
  els.meta.textContent = p.category;
  els.priceNow.textContent = money(p.price);

  if (p.compareAt) {
    els.priceWas.hidden = false;
    els.priceWas.textContent = money(p.compareAt);
  }

  els.desc.textContent = p.description || "";
  renderVariants(p);

  const syncMediaToVariant = () => {
    const variantId = els.variant.value;
    const v = p.variants.find(x => x.id === variantId);
    const color = getColorFromVariantTitle(v ? v.title : "");
    const src = pickImageForColor(p, color);
    currentImageSrc = src;
    const img = document.getElementById("productImg");
    if (img && src) img.src = src;
  };

  syncMediaToVariant();
  els.variant.addEventListener("change", syncMediaToVariant);

  els.addBtn.addEventListener("click", () => {
    els.status.textContent = "";
    els.error.textContent = "";

    const variantId = els.variant.value;
    const v = p.variants.find(x => x.id === variantId);

    if (!v || !v.available) {
      els.error.textContent = "That variant is not available.";
      return;
    }

    const qty = Math.max(1, Number(els.qty.value || 1));

    addToCart({
      variantId: v.id,
      productHandle: p.handle,
      title: p.title,
      variantTitle: v.title,
      price: Number(v.price),
      image: currentImageSrc || p.image || "",
      imageAlt: p.imageAlt || p.title,
      qty
    });

    setCartCountBadge();
    els.status.textContent = "Added to cart.";
  });
}

init().catch(err => {
  console.error(err);
  els.error.textContent = "Failed to load product.";
  els.addBtn.disabled = true;
});
