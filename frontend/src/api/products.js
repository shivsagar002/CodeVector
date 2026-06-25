/**
 * API client — all fetch calls go through here.
 * VITE_API_URL is read from .env at build time via import.meta.env.
 */

const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  throw new Error("VITE_API_URL is not set. Add it to frontend/.env");
}

async function request(path) {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }
  return res.json();
}

/**
 * Fetch a page of products.
 * @param {{ page?: number, category?: string, limit?: number }} params
 */
export async function fetchProducts({ cursor = null, category, limit = 20 } = {}) {
  const url = new URL(`${API_URL}/api/products`);
  if (cursor) url.searchParams.set("cursor", cursor);
  url.searchParams.set("limit", String(limit));
  if (category) url.searchParams.set("category", category);

  const res = await fetch(url.toString());
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }
  return res.json();
}

/**
 * Fetch the list of valid category strings.
 */
export async function fetchCategories() {
  return request("/api/categories"); // { categories: string[] }
}
