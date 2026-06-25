import { useState, useEffect, useCallback, useRef } from "react";
import { fetchProducts, fetchCategories } from "./api/products.js";

import Header from "./components/Header.jsx";
import CategoryFilter from "./components/CategoryFilter.jsx";
import ProductGrid from "./components/ProductGrid.jsx";
import EmptyState from "./components/EmptyState.jsx";
import Pagination from "./components/Pagination.jsx";
import Toast from "./components/Toast.jsx";

export default function App() {
  // ── Product state ─────────────────────────────────────────────────────────
  const [products, setProducts] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageCursors, setPageCursors] = useState({ 1: null });

  // ── UI state ──────────────────────────────────────────────────────────────
  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [toast, setToast] = useState({ message: null, type: "info" });

  // Guard against concurrent fetches
  const fetchingRef = useRef(false);

  // ── Toast helper ──────────────────────────────────────────────────────────
  const showToast = useCallback((message, type = "info") => {
    setToast({ message, type });
  }, []);

  const dismissToast = useCallback(() => {
    setToast({ message: null, type: "info" });
  }, []);

  // ── Fetch categories on mount ─────────────────────────────────────────────
  useEffect(() => {
    fetchCategories()
      .then(({ categories }) => setCategories(categories))
      .catch(() => {
        // Non-critical — chips just won't render
      });
  }, []);

  // ── Core fetch function ───────────────────────────────────────────────────
  const loadProducts = useCallback(
    async ({ cursor, page = 1, category }) => {
      if (fetchingRef.current) return;
      fetchingRef.current = true;

      setLoading(true);

      try {
        const { data, pagination } = await fetchProducts({ cursor, category });

        setProducts(data);
        setNextCursor(pagination.nextCursor ?? null);
        setHasNextPage(Boolean(pagination.hasNextPage));
        setTotalCount(pagination.totalCount);
        setCurrentPage(page);

        if (pagination.nextCursor) {
          setPageCursors((prev) => ({
            ...prev,
            [page + 1]: pagination.nextCursor,
          }));
        }
      } catch (err) {
        showToast(err.message || "Failed to load products", "error");
      } finally {
        setInitialLoading(false);
        setLoading(false);
        fetchingRef.current = false;
      }
    },
    [showToast],
  );

  // ── Initial load ──────────────────────────────────────────────────────────
  useEffect(() => {
    loadProducts({ page: 1, category: "" });
  }, [loadProducts]);

  // ── Category change ───────────────────────────────────────────────────────
  const handleCategorySelect = useCallback(
    (category) => {
      if (category === activeCategory || fetchingRef.current) return;

      setActiveCategory(category);
      setProducts([]);
      setNextCursor(null);
      setHasNextPage(false);
      setTotalCount(0);
      setCurrentPage(1);
      setPageCursors({ 1: null });

      loadProducts({ cursor: null, page: 1, category });
    },
    [activeCategory, loadProducts],
  );

  // ── Page change ───────────────────────────────────────────────────────────
  const handlePageChange = useCallback((newPage) => {
    if (newPage === currentPage || newPage < 1 || fetchingRef.current) return;
    const targetCursor = pageCursors[newPage];
    if (newPage > 1 && targetCursor === undefined) return;
    loadProducts({ cursor: targetCursor, page: newPage, category: activeCategory });
  }, [currentPage, pageCursors, activeCategory, loadProducts]);

  // ── Render ────────────────────────────────────────────────────────────────
  const isEmpty = !initialLoading && products.length === 0;

  return (
    <>
      <Header
        productsSeen={products.length}
        totalCount={totalCount}
        activeCategory={activeCategory}
        initialLoading={initialLoading}
      />

      <CategoryFilter
        categories={categories}
        activeCategory={activeCategory}
        onSelect={handleCategorySelect}
        disabled={initialLoading || loading}
      />

      <main className="main container" role="main">
        {initialLoading ? (
          <ProductGrid products={[]} initialLoading={true} />
        ) : isEmpty ? (
          <EmptyState />
        ) : (
          <>
            <ProductGrid products={products} initialLoading={false} />
            <Pagination
              currentPage={currentPage}
              hasNextPage={hasNextPage}
              onPageChange={handlePageChange}
              disabled={loading}
            />
          </>
        )}
      </main>

      <Toast
        message={toast.message}
        type={toast.type}
        onDismiss={dismissToast}
      />
    </>
  );
}
