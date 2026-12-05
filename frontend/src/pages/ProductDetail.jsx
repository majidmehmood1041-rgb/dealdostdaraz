import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FaHeart, FaRegHeart, FaWhatsapp, FaTruck, FaUndo, FaShieldAlt, FaMoneyBillWave, FaExternalLinkAlt, FaCheck,
} from 'react-icons/fa';
import api, { buyNowUrl, errMsg } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import StarRating from '../components/StarRating.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Loader from '../components/Loader.jsx';
import Reviews from '../components/Reviews.jsx';
import useSEO from '../hooks/useSEO.js';
import { formatPKR, discountOf, onImgError } from '../utils/format.js';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, toggleWishlist, inWishlist } = useAuth();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [active, setActive] = useState(0);
  const [tab, setTab] = useState('description');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setProduct(null); setError(''); setActive(0);
    api.get(`/products/slug/${slug}`)
      .then(({ data }) => { setProduct(data.product); setRelated(data.related); })
      .catch((e) => setError(errMsg(e)));
  }, [slug]);

  useEffect(() => { load(); }, [load]);

  useSEO(product ? {
    title: product.metaTitle || product.title,
    description: product.metaDescription || product.shortDescription || product.title,
    image: product.images?.[0],
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.title,
      image: product.images,
      description: product.shortDescription,
      brand: { '@type': 'Brand', name: product.brand },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'PKR',
        price: product.price,
        availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        url: window.location.href,
      },
      ...(product.numReviews > 0 ? {
        aggregateRating: { '@type': 'AggregateRating', ratingValue: product.rating, reviewCount: product.numReviews },
      } : {}),
    },
  } : { title: 'Product' });

  if (error) {
    return (
      <div className="container empty">
        <h2>Product not found</h2>
        <p>{error}</p>
        <Link to="/products" className="btn btn-primary">Browse products</Link>
      </div>
    );
  }
  if (!product) return <Loader />;

  const off = discountOf(product.price, product.originalPrice);
  const wished = inWishlist(product._id);
  const shareText = encodeURIComponent(`${product.title} for ${formatPKR(product.price)} on Daraz: ${window.location.href}`);

  const handleWishlist = async () => {
    if (!user) { toast('Please log in to save products'); navigate('/login', { state: { from: `/product/${slug}` } }); return; }
    try {
      const added = await toggleWishlist(product._id);
      toast.success(added ? 'Added to wishlist' : 'Removed from wishlist');
    } catch (e) { toast.error(errMsg(e)); }
  };

  const BuyButton = ({ className = '' }) => (
    <a
      href={buyNowUrl(product._id)}
      target="_blank"
      rel="nofollow sponsored noopener noreferrer"
      className={`btn btn-buy ${className}`}
    >
      Buy Now on Daraz <FaExternalLinkAlt size={13} />
    </a>
  );

  return (
    <div className="container product-page">
      <nav className="breadcrumbs">
        <Link to="/">Home</Link> / <Link to={`/category/${product.category?.slug}`}>{product.category?.name}</Link> / <span>{product.title}</span>
      </nav>

      <div className="pd-main">
        <div className="pd-gallery">
          <div className="pd-image">
            <img src={product.images[active]} alt={product.title} onError={onImgError} />
            {off > 0 && <span className="pd-off">-{off}%</span>}
          </div>
          <div className="pd-thumbs">
            {product.images.map((img, i) => (
              <button type="button" key={img + i} className={i === active ? 'active' : ''} onMouseEnter={() => setActive(i)} onClick={() => setActive(i)}>
                <img src={img} alt={`${product.title} ${i + 1}`} onError={onImgError} />
              </button>
            ))}
          </div>
        </div>

        <div className="pd-info">
          <h1>{product.title}</h1>
          <div className="pd-meta">
            <StarRating value={product.rating} size={15} />
            <a href="#reviews">{product.numReviews} Ratings</a>
            <span className="sep">|</span>
            <span>Brand: <b className="link-color">{product.brand}</b></span>
          </div>
          <div className="pd-actions-top">
            <button type="button" className="icon-btn" onClick={handleWishlist} aria-label="Wishlist">
              {wished ? <FaHeart color="#f85606" /> : <FaRegHeart />}
            </button>
            <a className="icon-btn" href={`https://wa.me/?text=${shareText}`} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp"><FaWhatsapp /></a>
          </div>

          <div className="pd-price-box">
            <div className="pd-price">{formatPKR(product.price)}</div>
            {off > 0 && (
              <div className="pd-old">
                <s>{formatPKR(product.originalPrice)}</s> <span className="off">-{off}%</span>
              </div>
            )}
            <small className="muted">Price on Daraz may change. Check the latest price and vouchers on Daraz.</small>
          </div>

          {product.shortDescription && <p className="pd-short">{product.shortDescription}</p>}

          {product.highlights?.length > 0 && (
            <ul className="pd-highlights">
              {product.highlights.map((h) => <li key={h}><FaCheck /> {h}</li>)}
            </ul>
          )}

          <div className="pd-stock">
            {product.inStock ? <span className="in">In stock on Daraz</span> : <span className="out">Currently out of stock</span>}
          </div>

          <div className="pd-buy">
            <BuyButton />
            <p className="pd-buy-note">You will be taken to the Daraz app (or Daraz.pk) to complete your order safely.</p>
          </div>
        </div>

        <aside className="pd-side">
          <div className="side-box">
            <h4>Delivery Options</h4>
            <p><FaTruck /> {product.freeDelivery ? 'Free delivery available' : 'Standard delivery by Daraz'}</p>
            <p><FaMoneyBillWave /> Cash on Delivery available</p>
          </div>
          <div className="side-box">
            <h4>Return &amp; Warranty</h4>
            <p><FaUndo /> 7 days easy return (Daraz policy)</p>
            <p><FaShieldAlt /> Warranty as per seller</p>
          </div>
          <div className="side-box">
            <h4>Sold on</h4>
            <p className="daraz-tag">Daraz Pakistan</p>
            <BuyButton className="btn-block btn-sm-buy" />
          </div>
        </aside>
      </div>

      <section className="pd-tabs">
        <div className="tab-head">
          <button type="button" className={tab === 'description' ? 'active' : ''} onClick={() => setTab('description')}>Product Details</button>
          <button type="button" className={tab === 'specs' ? 'active' : ''} onClick={() => setTab('specs')}>Specifications</button>
        </div>
        <div className="tab-body">
          {tab === 'description' ? (
            <div className="pd-description">
              {(product.description || 'No description yet.').split('\n').filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
            </div>
          ) : (
            <table className="spec-table">
              <tbody>
                <tr><th>Brand</th><td>{product.brand}</td></tr>
                <tr><th>Category</th><td>{product.category?.name}</td></tr>
                {product.specifications?.filter((s) => s.key !== 'Brand').map((s) => (
                  <tr key={s.key}><th>{s.key}</th><td>{s.value}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <Reviews product={product} onChange={load} />

      {related.length > 0 && (
        <section className="section">
          <div className="section-head"><h2>You May Also Like</h2></div>
          <div className="product-grid six">
            {related.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}

      <div className="mobile-buy-bar">
        <div>
          <b>{formatPKR(product.price)}</b>
          {off > 0 && <small><s>{formatPKR(product.originalPrice)}</s></small>}
        </div>
        <BuyButton />
      </div>
    </div>
  );
}
