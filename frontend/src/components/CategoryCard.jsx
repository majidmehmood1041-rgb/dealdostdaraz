import { Link } from 'react-router-dom';
import { onImgError } from '../utils/format.js';

export default function CategoryCard({ category }) {
  return (
    <Link to={`/category/${category.slug}`} className="category-card">
      <div className="category-card-img">
        <img src={category.image} alt={category.name} loading="lazy" onError={onImgError} />
      </div>
      <h3>{category.name}</h3>
      {category.description && <p>{category.description}</p>}
      <span className="category-count">{category.productCount ?? 0} products</span>
    </Link>
  );
}
