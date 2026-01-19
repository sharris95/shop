export function money(n) {
  return `$${Number(n).toFixed(2)}`;
}

export function getParam(name) {
  const url = new URL(location.href);
  return url.searchParams.get(name);
}
