export default function Header({
  productsSeen,
  totalCount,
  activeCategory,
  initialLoading = false,
}) {
  const category = activeCategory || "All";
  let label;

  if (initialLoading) {
    label = "Loading…";
  } else if (totalCount > 0) {
    label = `Showing ${productsSeen} of ${totalCount.toLocaleString()} products in ${category}`;
  } else {
    label = `0 products in ${category}`;
  }

  return (
    <header className="header" role="banner">
      <div className="header-inner container">
        <div className="logo">
          <span className="logo-icon" aria-hidden="true">
            ◈
          </span>
          <span className="logo-text">Catalog</span>
        </div>
        <div aria-live="polite">
          <span className="meta-badge">{label}</span>
        </div>
      </div>
    </header>
  );
}
