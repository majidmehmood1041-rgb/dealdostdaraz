import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FaFacebookF, FaInstagram, FaYoutube, FaTiktok, FaWhatsapp, FaEnvelope, FaPhoneAlt, FaMapMarkerAlt,
} from 'react-icons/fa';
import api from '../api.js';

export default function Footer() {
  const [cats, setCats] = useState([]);
  const [email, setEmail] = useState('');

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCats(data.slice(0, 7))).catch(() => {});
  }, []);

  const subscribe = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { toast.error('Please enter a valid email'); return; }
    toast.success('Thanks! You will get the best Daraz deals in your inbox.');
    setEmail('');
  };

  return (
    <footer className="site-footer">
      <div className="footer-newsletter">
        <div className="container newsletter-inner">
          <div>
            <h3>Never miss a Daraz deal</h3>
            <p>Get hand-picked discounts, 11.11 &amp; 12.12 sale alerts and voucher codes.</p>
          </div>
          <form onSubmit={subscribe}>
            <input type="email" placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" />
            <button type="submit" className="btn btn-primary">Subscribe</button>
          </form>
        </div>
      </div>

      <div className="container footer-grid">
        <div className="footer-col footer-about">
          <Link to="/" className="logo logo-light">
            <span className="logo-mark">D</span>
            <span className="logo-text">Deal<b>Dost</b></span>
          </Link>
          <p>
            DealDost finds the best products and prices on Daraz Pakistan, so you can shop smarter.
            Every price is in PKR and every “Buy Now” takes you straight to Daraz.
          </p>
          <div className="social">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><FaFacebookF /></a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><FaInstagram /></a>
            <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube"><FaYoutube /></a>
            <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" aria-label="TikTok"><FaTiktok /></a>
            <a href="https://wa.me/923000000000" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><FaWhatsapp /></a>
          </div>
        </div>

        <div className="footer-col">
          <h4>Quick Links</h4>
          <Link to="/">Home</Link>
          <Link to="/categories">All Categories</Link>
          <Link to="/just-arrivals">Just Arrivals</Link>
          <Link to="/deals">Top Deals</Link>
          <Link to="/products">All Products</Link>
          <Link to="/page/about">About Us</Link>
        </div>

        <div className="footer-col">
          <h4>Top Categories</h4>
          {cats.map((c) => <Link key={c._id} to={`/category/${c.slug}`}>{c.name}</Link>)}
        </div>

        <div className="footer-col">
          <h4>Customer Care</h4>
          <Link to="/page/how-it-works">How It Works</Link>
          <Link to="/page/faq">FAQs</Link>
          <Link to="/contact">Contact Us</Link>
          <Link to="/profile">My Account</Link>
          <Link to="/page/privacy">Privacy Policy</Link>
          <Link to="/page/terms">Terms &amp; Conditions</Link>
          <Link to="/page/disclaimer">Affiliate Disclosure</Link>
        </div>

        <div className="footer-col">
          <h4>Contact</h4>
          <p><FaMapMarkerAlt /> Lahore, Pakistan</p>
          <p><FaPhoneAlt /> +92 300 0000000</p>
          <p><FaEnvelope /> support@dealdost.pk</p>
          <a className="btn btn-primary footer-daraz" href="https://www.daraz.pk" target="_blank" rel="noopener noreferrer">Visit Daraz.pk</a>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>© {new Date().getFullYear()} DealDost. All rights reserved.</span>
          <span className="disclosure">
            DealDost is an independent affiliate website and is not owned by or affiliated with Daraz.
            Prices and availability are set by Daraz sellers and may change.
          </span>
        </div>
      </div>
    </footer>
  );
}
