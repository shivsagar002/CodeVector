export default function EmptyState() {
  return (
    <div className="empty-state" role="status" aria-live="polite">
      <div className="empty-icon" aria-hidden="true">🔍</div>
      <h2 className="empty-title">No products found</h2>
      <p className="empty-sub">Try selecting a different category.</p>
    </div>
  );
}
