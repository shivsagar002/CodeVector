function formatPrice(priceStr) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(parseFloat(priceStr));
}

function formatDate(isoStr) {
  const diff = Math.floor((Date.now() - new Date(isoStr)) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 30)  return `${diff}d ago`;
  if (diff < 365) return `${Math.floor(diff / 30)}mo ago`;
  return `${Math.floor(diff / 365)}y ago`;
}

export default function ProductCard({ product }) {
  const { id, name, description, price, category, imageUrl, createdAt } = product;

  return (
    <article className="product-card" aria-label={name}>
      <div className="card-image-wrap">
        <img
          className="card-image"
          src={imageUrl || `https://picsum.photos/seed/${id}/400/300`}
          alt={name}
          loading="lazy"
          decoding="async"
          width={400}
          height={300}
        />
        <div className="card-category-badge">{category}</div>
      </div>

      <div className="card-body">
        <h2 className="card-name">{name}</h2>
        <p className="card-desc">{description}</p>
        <div className="card-footer">
          <span className="card-price">{formatPrice(price)}</span>
          <span className="card-id">#{id} · {formatDate(createdAt)}</span>
        </div>
      </div>
    </article>
  );
}
