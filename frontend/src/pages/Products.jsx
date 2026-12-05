import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { FaFilter, FaTimes } from 'react-icons/fa';
import api from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import Pagination from '../components/Pagination.jsx';
import Loader from '../components/Loader.jsx';
import StarRating from '../components/StarRating.jsx';
import useSEO from '../hooks/useSEO.js';

const PRESETS = {
  arrivals: { title: 'Just Arrivals', sort: 'newest', desc: 'The newest Daraz products added to DealDost.' },
  deals: { title: 'Top Deals', sort: 'popular', featured: true, desc: 'Our hand-picked best-value Daraz deals right now.' },
};

export default function Products({ preset }) {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState(null);
  const [data, setData] = useState({ products: [], total: 0, pages: 0, page: 1 });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [priceDraft, setPriceDraft] = useState({ min: params.get('minPrice') || '', max: params.get('maxPrice') || '' });

  const p = PRESETS[preset];
  const q = params.get('q') || '';
  const sort = params.get('sort') || p?.sort || 'newest';
  const page = Number(params.get('page')) || 1;
  const rating = params.get('rating') || '';

  useEffect(() => { api.get('/categories').then(({ data: d }) => setCategories(d)).catch(() => {}); }, []);

  useEffect(() => {
    if (!slug) { setCategory(null); return; }
    api.get(`/categories/${slug}`).then(({ data: d }) => setCategory(d)).catch(() => setCategory(null));
  }, [slug]);

  useEffect(() => {
    setLoading(true);
    api.get('/products', {
      params: {
        q: q || undefined,
        category: slug || undefined,
        sort,
        page,
        limit: 20,
        rating: rating || undefined,
        minPrice: params.get('minPrice') || undefined,
        maxPrice: params.get('maxPrice') || undefined,
        featured: p?.featured || undefined,
      },
    })
      .then(({ data: d }) => setData(d))
      .catch(() => setData({ products: [], total: 0, pages: 0, page: 1 }))
      .finally(() => setLoading(false));
  }, [slug, params.toString(), preset]);

  const title = q ? `Search results for “${q}”` : category?.name || p?.title || 'All Products';
  useSEO({
    title: category?.name || p?.title || (q ? `Search: ${q}` : 'All Products'),
    description: category?.description || p?.desc || 'Browse the best Daraz products with prices in PKR.',
  });

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v === '' || v == null ? next.delete(k) : next.set(k, v)));
    if (!('page' in changes)) next.delete('page');
    setParams(next);
  };

  const applyPrice = (e) => {
    e.preventDefault();
    update({ minPrice: priceDraft.min, maxPrice: priceDraft.max });
    setShowFilters(false);
  };

  return (
    <div className="container listing">
      <nav className="breadcrumbs">
        <Link to="/">Home</Link> / {slug ? <><Link to="/categories">Categories</Link> / </> : null}<span>{title}</span>
      </nav>

      {category && (
        <div className="category-hero">
          <img src={category.image} alt="" />
          <div>
            <h1>{category.icon} {category.name}</h1>
            <p>{category.description}</p>
          </div>
        </div>
      )}

      <div className="listing-layout">
        <aside className={`filters ${showFilters ? 'open' : ''}`}>
          <div className="filters-head">
            <h3>Filters</h3>
            <button type="button" className="icon-btn show-sm" onClick={() => setShowFilters(false)} aria-label="Close"><FaTimes /></button>
          </div>
          <div className="filter-group">
            <h4>Category</h4>
            <Link to="/products" className={!slug ? 'active' : ''}>All Categories</Link>
            {categories.map((c) => (
              <Link key={c._id} to={`/category/${c.slug}`} className={slug === c.slug ? 'active' : ''}>{c.name}</Link>
            ))}
          </div>
          <form className="filter-group" onSubmit={applyPrice}>
            <h4>Price (PKR)</h4>
            <div className="price-inputs">
              <input type="number" min="0" placeholder="Min" value={priceDraft.min} onChange={(e) => setPriceDraft({ ...priceDraft, min: e.target.value })} />
              <span>-</span>
              <input type="number" min="0" placeholder="Max" value={priceDraft.max} onChange={(e) => setPriceDraft({ ...priceDraft, max: e.target.value })} />
              <button type="submit" className="btn btn-primary btn-sm">Go</button>
            </div>
          </form>
          <div className="filter-group">
            <h4>Rating</h4>
            {[4, 3, 2].map((r) => (
              <button type="button" key={r} className={`rating-filter ${rating === String(r) ? 'active' : ''}`} onClick={() => update({ rating: rating === String(r) ? '' : r })}>
                <StarRating value={r} size={13} /> &amp; Up
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-outline btn-block" onClick={() => { setPriceDraft({ min: '', max: '' }); setParams(q ? { q } : {}); }}>
            Clear Filters
          </button>
        </aside>

        <section className="listing-main">
          <div className="listing-toolbar">
            <div>
              <h1 className="listing-title">{title}</h1>
              <span className="muted">{data.total} items found</span>
            </div>
            <div className="toolbar-right">
              <button type="button" className="btn btn-outline btn-sm show-sm" onClick={() => setShowFilters(true)}><FaFilter /> Filters</button>
              <label className="sort">
                Sort by:
                <select value={sort} onChange={(e) => update({ sort: e.target.value })}>
                  <option value="newest">Newest</option>
                  <option value="popular">Popularity</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </label>
            </div>
          </div>

          {loading ? <Loader /> : data.products.length === 0 ? (
            <div className="empty">
              <h3>No products found</h3>
              <p>Try a different search or clear the filters.</p>
              <Link to="/products" className="btn btn-primary">Browse all products</Link>
            </div>
          ) : (
            <>
              <div className="product-grid five">
                {data.products.map((prod) => <ProductCard key={prod._id} product={prod} />)}
              </div>
              <Pagination page={data.page} pages={data.pages} onChange={(n) => { update({ page: n }); window.scrollTo(0, 0); }} />
            </>
          )}
        </section>
      </div>
      {showFilters && <div className="backdrop show-sm" onClick={() => setShowFilters(false)} aria-hidden="true" />}
    </div>
  );
}
