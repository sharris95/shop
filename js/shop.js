import { getProducts, getCategories } from "./api.js";
import { getParam, money } from "./utils.js";

const els = {
  q: document.getElementById("q"),
  category: document.getElementById("category"),
  sort: document.getElementById("sort"),
  colorList: document.getElementById("colorList"),
  grid: document.getElementById("grid"),
  empty: document.getElementById("empty"),
  meta: document.getElementById("resultMeta"),
  error: document.getElementById("error"),
  title: document.getElementById("pageTitle"),
  subtitle: document.getElementById("pageSubtitle")
};

let all = [];
let scoped = [];
let activeColor = "all";
let currentDept = getParam("dept") || "all";

const deptCopy = {
  all: {
    title: "Shop",
    subtitle: "A minimal storefront for browsing, filtering, and demo checkout."
  },
  mens: {
    title: "Men",
    subtitle: "Daily layers and clean basics."
  },
  womens: {
    title: "Women",
    subtitle: "Simple pieces with flexible fits."
  },
  else: {
    title: "Objects",
    subtitle: "Accessories and small goods."
  },
  sale: {
    title: "Sale",
    subtitle: "Selected pieces with seasonal reductions."
  }
};

const COLOR_FROM_FILENAME = {
  black: "Black",
  white: "White",
  grey: "Heather Grey",
  gray: "Heather Grey",
  olive: "Olive",
  khaki: "Khaki",
  charcoal: "Charcoal",
  navy: "Navy",
  natural: "Natural",
  cream: "Cream",
  stone: "Stone",
  tan: "Tan"
};

function inferColorFromImagePath(src) {
  if (!src) return "";
  const clean = String(src).split("?")[0];
  const file = clean.split("/").pop() || "";
  const base = file.replace(/\.[a-z0-9]+$/i, "");
  const last = base.split("-").pop() || "";
  const key = last.trim().toLowerCase();
  return COLOR_FROM_FILENAME[key] || "";
}

function productColorKeys(p) {
  const keys = [];
  if (p && p.imagesByColor && typeof p.imagesByColor === "object") {
    Object.keys(p.imagesByColor).forEach(k => {
      if (k) keys.push(k);
    });
  }
  const inferred = inferColorFromImagePath(p.image);
  if (inferred) keys.push(inferred);
  return keys;
}

function getAvailableColors(items) {
  const set = new Set();
  items.forEach(p => productColorKeys(p).forEach(c => set.add(c)));
  const arr = Array.from(set).filter(Boolean);
  if (arr.length) return arr.sort((a, b) => a.localeCompare(b));

  const fallback = new Set();
  items.forEach(p => (p.colors || []).forEach(c => fallback.add(c)));
  return Array.from(fallback).sort((a, b) => a.localeCompare(b));
}

function productSupportsColor(p, color) {
  if (!color || color === "all") return true;
  if (p.imagesByColor && p.imagesByColor[color]) return true;
  const inferred = inferColorFromImagePath(p.image);
  return inferred === color;
}

function card(p) {
  const imgSrc = (activeColor !== "all" && p.imagesByColor && p.imagesByColor[activeColor])
    ? p.imagesByColor[activeColor]
    : p.image;

  const img = imgSrc
    ? `<img src="${imgSrc}" alt="${p.imageAlt || p.title}" loading="lazy" />`
    : `<div class="thumbPh" aria-hidden="true">IMG</div>`;

  return `
    <article class="card">
      <a class="cardLink" href="./product.html?handle=${encodeURIComponent(p.handle)}">
        <div class="thumb">
          ${img}
        </div>
        <div class="cardBody">
          <h3 class="cardTitle">${p.title}</h3>
          <p class="cardMeta">${p.category}</p>
          <p class="price">
            <span class="now">${money(p.price)}</span>
            ${p.compareAt ? `<span class="was">${money(p.compareAt)}</span>` : ""}
          </p>
        </div>
      </a>
    </article>
  `;
}

function setActiveNav() {
  document.querySelectorAll("[data-dept]").forEach(link => {
    if (link.dataset.dept === currentDept) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function filterByDept(products) {
  if (currentDept === "sale") {
    return products.filter(p => Number(p.compareAt || 0) > Number(p.price || 0));
  }
  if (currentDept === "all") {
    return products.slice();
  }
  return products.filter(p => p.department === currentDept);
}

function renderColors(items) {
  const colors = ["all", ...getAvailableColors(items)];
  const buttons = colors.map(c => {
    const label = c === "all" ? "All colors" : c;
    const active = c === activeColor ? "active" : "";
    return `<button class="colorBtn ${active}" type="button" data-color="${c}">${label}</button>`;
  });
  els.colorList.innerHTML = buttons.join("");
}

function renderCategories(items) {
  const cats = getCategories(items);
  els.category.innerHTML = `<option value="all">All</option>`;
  const opts = cats.map(c => `<option value="${c}">${c}</option>`).join("");
  els.category.insertAdjacentHTML("beforeend", opts);
  els.category.value = "all";
}

function applyDept() {
  const copy = deptCopy[currentDept] || deptCopy.mens;
  els.title.textContent = copy.title;
  els.subtitle.textContent = copy.subtitle;
  setActiveNav();

  scoped = filterByDept(all);
  activeColor = "all";
  els.q.value = "";
  renderCategories(scoped);
  renderColors(scoped);
  applyFilters();
}

function applyFilters() {
  const q = (els.q.value || "").trim().toLowerCase();
  const category = els.category.value;
  const sort = els.sort.value;

  let items = scoped.slice();

  if (category !== "all") {
    items = items.filter(p => p.category === category);
  }

  if (activeColor !== "all") {
    items = items.filter(p => productSupportsColor(p, activeColor));
  }

  if (q) {
    items = items.filter(p => {
      const hay = `${p.title} ${p.category} ${(p.tags || []).join(" ")} ${(p.colors || []).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }

  if (sort === "price-asc") items.sort((a,b) => a.price - b.price);
  if (sort === "price-desc") items.sort((a,b) => b.price - a.price);

  els.grid.innerHTML = items.map(card).join("");
  els.meta.textContent = `${items.length} piece${items.length === 1 ? "" : "s"}`;
  els.empty.hidden = items.length !== 0;
}

async function init() {
  all = await getProducts();
  applyDept();

  els.q.addEventListener("input", applyFilters);
  els.category.addEventListener("change", applyFilters);
  els.sort.addEventListener("change", applyFilters);

  els.colorList.addEventListener("click", e => {
    const btn = e.target.closest("[data-color]");
    if (!btn) return;
    activeColor = btn.dataset.color || "all";
    renderColors(scoped);
    applyFilters();
  });
}

init().catch(err => {
  console.error(err);
  els.error.textContent = "Failed to load products.";
});
