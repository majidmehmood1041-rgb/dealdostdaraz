import { Link } from 'react-router-dom';
import StarRating from './StarRating.jsx';
import { formatPKR, discountOf, onImgError } from '../utils/format.js';

export default function ProductCard({ product }) {
  const off = discountOf(product.price, product.originalPrice);
  return (
    <Link to={`/product/${product.slug}`} className="product-card">
      <div className="product-card-img">
        <img src={product.images?.[0]} alt={product.title} loading="lazy" onError={onImgError} />
        {product.freeDelivery && <span className="badge-free">Free Delivery</span>}
      </div>
      <div className="product-card-body">
        <h3 className="product-card-title">{product.title}</h3>
        <div className="price">{formatPKR(product.price)}</div>
        {off > 0 && (
          <div className="price-old">
            <s>{formatPKR(product.originalPrice)}</s>
            <span className="off">-{off}%</span>
          </div>
        )}
        <StarRating value={product.rating} count={product.numReviews} size={12} />
      </div>
    </Link>
  );
}
