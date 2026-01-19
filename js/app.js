import { setCartCountBadge } from "./store.js";

function ready(fn) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn);
  } else {
    fn();
  }
}

function initMenu() {
  const btn = document.querySelector(".menuBtn");
  const drawer = document.getElementById("navDrawer");
  if (!btn || !drawer) return;

  function closeMenu() {
    drawer.hidden = true;
    btn.setAttribute("aria-expanded", "false");
  }

  btn.addEventListener("click", () => {
    const next = drawer.hidden;
    drawer.hidden = !next ? true : false;
    btn.setAttribute("aria-expanded", String(next));
  });

  document.addEventListener("click", e => {
    if (drawer.hidden) return;
    if (drawer.contains(e.target) || btn.contains(e.target)) return;
    closeMenu();
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeMenu();
  });
}

ready(() => {
  setCartCountBadge();
  initMenu();
});
