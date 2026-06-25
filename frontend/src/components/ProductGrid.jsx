import ProductCard from "./ProductCard.jsx";
import SkeletonCard from "./SkeletonCard.jsx";

const SKELETON_COUNT = 12;

export default function ProductGrid({ products, initialLoading }) {
  if (initialLoading) {
    return (
      <div className="skeleton-grid" aria-busy="true">
        {Array.from({ length: SKELETON_COUNT }, (_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  return (
    <div
      className="product-grid"
      aria-label="Product listing"
      aria-live="polite"
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
