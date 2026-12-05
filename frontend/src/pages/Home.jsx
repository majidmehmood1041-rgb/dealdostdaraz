import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaShieldAlt, FaTruck, FaTags, FaMobileAlt, FaBolt } from 'react-icons/fa';
import api from '../api.js';
import HeroSlider from '../components/HeroSlider.jsx';
import CategoryCard from '../components/CategoryCard.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Loader from '../components/Loader.jsx';
import useSEO from '../hooks/useSEO.js';

export default function Home() {
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [arrivals, setArrivals] = useState([]);
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useSEO({
    description: 'Hand-picked Daraz deals, honest reviews and lowest prices in PKR. Mobiles, laptops, fashion, home appliances and more.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'DealDost',
      url: window.location.origin,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${window.location.origin}/products?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  });

  useEffect(() => {
    Promise.all([
      api.get('/banners'),
      api.get('/categories'),
      api.get('/products', { params: { sort: 'newest', limit: 12 } }),
      api.get('/products', { params: { featured: true, limit: 6, sort: 'popular' } }),
    ])
      .then(([b, c, a, d]) => {
        setBanners(b.data.slice(0, 8));
        setCategories(c.data.slice(0, 15));
        setArrivals(a.data.products);
        setDeals(d.data.products);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="home">
      <div className="container">
        <HeroSlider slides={banners} />

        <div className="trust-strip">
          <div><FaShieldAlt /> <span><b>100% Daraz</b> Genuine sellers</span></div>
          <div><FaTags /> <span><b>Best Prices</b> in PKR</span></div>
          <div><FaTruck /> <span><b>Cash on Delivery</b> via Daraz</span></div>
          <div><FaMobileAlt /> <span><b>Opens in</b> Daraz app</span></div>
        </div>

        {loading ? <Loader /> : (
          <>
            {deals.length > 0 && (
              <section className="section">
                <div className="section-head">
                  <h2><FaBolt className="accent" /> Top Deals</h2>
                  <Link to="/deals" className="btn btn-outline btn-sm">Shop All Deals</Link>
                </div>
                <div className="section-box">
                  <div className="product-grid six">
                    {deals.map((p) => <ProductCard key={p._id} product={p} />)}
                  </div>
                </div>
              </section>
            )}

            <section className="section">
              <div className="section-head">
                <h2>Categories</h2>
                <Link to="/categories" className="btn btn-outline btn-sm">View All</Link>
              </div>
              <div className="category-grid">
                {categories.map((c) => <CategoryCard key={c._id} category={c} />)}
              </div>
            </section>

            <section className="section">
              <div className="section-head">
                <h2>Just Arrivals</h2>
                <Link to="/just-arrivals" className="btn btn-outline btn-sm">View All</Link>
              </div>
              <div className="product-grid">
                {arrivals.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>
              <div className="center mt">
                <Link to="/just-arrivals" className="btn btn-primary btn-wide">Load More</Link>
              </div>
            </section>

            <section className="section how-it-works">
              <h2>How DealDost Works</h2>
              <div className="steps">
                <div><span>1</span><h4>Browse deals</h4><p>We compare thousands of Daraz listings and pick the best value products.</p></div>
                <div><span>2</span><h4>Read reviews</h4><p>Check ratings, specs and real buyer reviews before you decide.</p></div>
                <div><span>3</span><h4>Buy on Daraz</h4><p>Tap “Buy Now” to open the product in the Daraz app or website and order safely.</p></div>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
