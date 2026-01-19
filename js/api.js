const PRODUCTS_URL = "./data/products.json";

export async function getProducts() {
  const res = await fetch(PRODUCTS_URL, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load products.json");
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error("Invalid products.json");
  return data;
}

export async function getProductByHandle(handle) {
  const products = await getProducts();
  const p = products.find(x => x.handle === handle);
  if (!p) throw new Error("Product not found");
  return p;
}

export function getCategories(products) {
  const set = new Set(products.map(p => p.category).filter(Boolean));
  return Array.from(set).sort((a,b) => a.localeCompare(b));
}
