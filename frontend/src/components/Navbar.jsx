import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  FaSearch, FaUser, FaBars, FaTimes, FaChevronDown, FaHeart, FaSignOutAlt, FaTachometerAlt,
} from 'react-icons/fa';
import api from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatPKR, onImgError } from '../utils/format.js';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [q, setQ] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSug, setShowSug] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const searchRef = useRef(null);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data)).catch(() => {});
  }, []);

  useEffect(() => { setMenuOpen(false); setUserOpen(false); setShowSug(false); }, [location.pathname, location.search]);

  // Live search suggestions (debounced)
  useEffect(() => {
    if (q.trim().length < 2) { setSuggestions([]); return undefined; }
    const t = setTimeout(() => {
      api.get('/products', { params: { q, limit: 6 } })
        .then(({ data }) => setSuggestions(data.products))
        .catch(() => {});
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const close = (e) => { if (searchRef.current && !searchRef.current.contains(e.target)) setShowSug(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    navigate(`/products?q=${encodeURIComponent(q.trim())}`);
  };

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <header className="site-header">
      <div className="topbar">
        <div className="container topbar-inner">
          <span className="topbar-note">We earn a commission when you buy through our Daraz links — at no extra cost to you.</span>
          <nav className="topbar-links">
            <Link to="/page/how-it-works">How It Works</Link>
            <Link to="/contact">Help &amp; Support</Link>
            {!user && <Link to="/login">Login</Link>}
            {!user && <Link to="/signup">Sign Up</Link>}
          </nav>
        </div>
      </div>

      <div className="header-main">
        <div className="container header-main-inner">
          <button type="button" className="icon-btn menu-toggle" onClick={() => setMenuOpen((o) => !o)} aria-label="Menu">
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>

          <Link to="/" className="logo" aria-label="DealDost home">
            <span className="logo-mark">D</span>
            <span className="logo-text">Deal<b>Dost</b></span>
          </Link>

          <form className="search" onSubmit={submit} ref={searchRef} role="search">
            <input
              type="search"
              placeholder="Search in DealDost"
              value={q}
              onChange={(e) => { setQ(e.target.value); setShowSug(true); }}
              onFocus={() => setShowSug(true)}
              aria-label="Search products"
            />
            <button type="submit" aria-label="Search"><FaSearch /></button>
            {showSug && suggestions.length > 0 && (
              <ul className="search-suggestions">
                {suggestions.map((p) => (
                  <li key={p._id}>
                    <Link to={`/product/${p.slug}`}>
                      <img src={p.images?.[0]} alt="" onError={onImgError} />
                      <span className="sug-title">{p.title}</span>
                      <span className="sug-price">{formatPKR(p.price)}</span>
                    </Link>
                  </li>
                ))}
                <li className="sug-all"><button type="submit">See all results for “{q}”</button></li>
              </ul>
            )}
          </form>

          <div className="header-actions">
            {user ? (
              <div className="user-menu">
                <button type="button" className="user-btn" onClick={() => setUserOpen((o) => !o)}>
                  <FaUser /> <span className="hide-sm">{user.name.split(' ')[0]}</span> <FaChevronDown size={10} />
                </button>
                {userOpen && (
                  <div className="dropdown">
                    {isAdmin && <Link to="/admin"><FaTachometerAlt /> Admin Panel</Link>}
                    <Link to="/profile"><FaUser /> My Account</Link>
                    <Link to="/profile#wishlist"><FaHeart /> Wishlist</Link>
                    <button type="button" onClick={handleLogout}><FaSignOutAlt /> Logout</button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="user-btn"><FaUser /> <span className="hide-sm">Login</span></Link>
            )}
          </div>
        </div>
      </div>

      <nav className={`main-nav ${menuOpen ? 'open' : ''}`}>
        <div className="container main-nav-inner">
          <NavLink to="/" end>Home</NavLink>
          <div className="nav-dropdown">
            <NavLink to="/categories">Categories <FaChevronDown size={10} /></NavLink>
            <div className="nav-dropdown-menu">
              {categories.map((c) => (
                <Link key={c._id} to={`/category/${c.slug}`}><span>{c.icon}</span> {c.name}</Link>
              ))}
            </div>
          </div>
          <NavLink to="/just-arrivals">Just Arrivals</NavLink>
          <NavLink to="/deals">Top Deals</NavLink>
          <NavLink to="/products" end>All Products</NavLink>
          <NavLink to="/page/about">About Us</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          {isAdmin && <NavLink to="/admin" className="nav-admin">Admin</NavLink>}
          {!user && (
            <div className="mobile-auth">
              <Link to="/login" className="btn btn-outline">Login</Link>
              <Link to="/signup" className="btn btn-primary">Sign Up</Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
