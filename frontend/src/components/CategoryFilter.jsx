export default function CategoryFilter({ categories, activeCategory, onSelect, disabled }) {
  return (
    <section className="filter-bar" aria-label="Filter products">
      <div className="container">
        <div className="filter-inner">
          <div className="filter-label">Filter by category</div>
          <div
            className="category-chips"
            role="group"
            aria-label="Category filters"
          >
            {/* "All" chip */}
            <button
              className={`chip${activeCategory === "" ? " active" : ""}`}
              onClick={() => onSelect("")}
              aria-pressed={activeCategory === ""}
              disabled={disabled}
            >
              All Products
            </button>

            {categories.map((cat) => (
              <button
                key={cat}
                className={`chip${activeCategory === cat ? " active" : ""}`}
                onClick={() => onSelect(cat)}
                aria-pressed={activeCategory === cat}
                disabled={disabled}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
