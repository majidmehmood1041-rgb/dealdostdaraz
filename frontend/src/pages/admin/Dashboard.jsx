import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaBox, FaThList, FaUsers, FaStar, FaMousePointer, FaEye } from 'react-icons/fa';
import api from '../../api.js';
import Loader from '../../components/Loader.jsx';
import { formatPKR, formatDate, onImgError } from '../../utils/format.js';

export default function Dashboard() {
  const [s, setS] = useState(null);
  useEffect(() => { api.get('/admin/stats').then(({ data }) => setS(data)).catch(() => setS({})); }, []);
  if (!s) return <Loader />;

  const cards = [
    { label: 'Products', value: s.products, icon: <FaBox />, to: '/admin/products' },
    { label: 'Categories', value: s.categories, icon: <FaThList />, to: '/admin/categories' },
    { label: 'Users', value: s.users, icon: <FaUsers />, to: '/admin/users' },
    { label: 'Reviews', value: s.reviews, icon: <FaStar />, to: '/admin/reviews' },
    { label: 'Daraz Clicks', value: s.clicks, icon: <FaMousePointer /> },
    { label: 'Product Views', value: s.views, icon: <FaEye /> },
  ];
  const ctr = s.views ? ((s.clicks / s.views) * 100).toFixed(1) : '0.0';

  return (
    <div>
      <div className="admin-head">
        <h1>Dashboard</h1>
        <Link to="/admin/products/new" className="btn btn-primary">+ Add Product</Link>
      </div>
      <div className="stat-grid">
        {cards.map((c) => {
          const inner = (<><span className="stat-icon">{c.icon}</span><div><b>{(c.value || 0).toLocaleString()}</b><span>{c.label}</span></div></>);
          return c.to ? <Link key={c.label} to={c.to} className="stat-card">{inner}</Link> : <div key={c.label} className="stat-card">{inner}</div>;
        })}
      </div>
      <p className="muted">Click-through rate to Daraz: <b>{ctr}%</b> of product views.</p>

      <div className="admin-two">
        <div className="card">
          <h3>Most clicked products</h3>
          <table className="table">
            <thead><tr><th>Product</th><th>Price</th><th>Clicks</th><th>Views</th></tr></thead>
            <tbody>
              {(s.topClicked || []).map((p) => (
                <tr key={p._id}>
                  <td className="cell-product"><img src={p.images?.[0]} alt="" onError={onImgError} /><Link to={`/product/${p.slug}`} target="_blank">{p.title}</Link></td>
                  <td>{formatPKR(p.price)}</td><td>{p.clicks}</td><td>{p.views}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h3>New users</h3>
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Joined</th></tr></thead>
            <tbody>
              {(s.latestUsers || []).map((u) => (
                <tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td>{formatDate(u.createdAt)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
