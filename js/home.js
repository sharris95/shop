import { getProducts } from "./api.js";
import { money } from "./utils.js";

const featured = document.getElementById("featured");
const status = document.getElementById("featuredStatus");

function card(p) {
  const img = p.image
    ? `<img src="${p.image}" alt="${p.imageAlt || p.title}" loading="lazy" />`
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

async function init() {
  const products = await getProducts();
  const pick = products.slice(0, 3);
  featured.innerHTML = pick.map(card).join("");
  status.textContent = "";
}

init().catch(err => {
  console.error(err);
  status.textContent = "Failed to load featured products.";
});
