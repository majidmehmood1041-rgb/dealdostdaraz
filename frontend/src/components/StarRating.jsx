import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

export default function StarRating({ value = 0, size = 14, count, onChange }) {
  const stars = [1, 2, 3, 4, 5].map((i) => {
    let Icon = FaRegStar;
    if (value >= i) Icon = FaStar;
    else if (value >= i - 0.5) Icon = FaStarHalfAlt;
    return onChange ? (
      <button type="button" key={i} className="star-btn" onClick={() => onChange(i)} aria-label={`${i} star`}>
        <Icon size={size} />
      </button>
    ) : <Icon key={i} size={size} />;
  });
  return (
    <span className="stars" aria-label={`Rated ${value} out of 5`}>
      {stars}
      {count !== undefined && <span className="stars-count">({count})</span>}
    </span>
  );
}
