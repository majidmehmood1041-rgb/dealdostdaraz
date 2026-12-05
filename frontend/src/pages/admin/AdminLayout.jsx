import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  FaTachometerAlt, FaBox, FaThList, FaImages, FaUsers, FaStar, FaPlus, FaHome, FaSignOutAlt, FaBars,
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="admin">
      <aside className={`admin-sidebar ${open ? 'open' : ''}`}>
        <Link to="/admin" className="logo logo-light" onClick={close}>
          <span className="logo-mark">D</span><span className="logo-text">Deal<b>Dost</b></span>
        </Link>
        <span className="admin-badge">Admin Panel</span>
        <nav onClick={close}>
          <NavLink to="/admin" end><FaTachometerAlt /> Dashboard</NavLink>
          <NavLink to="/admin/products/new" className="add-link"><FaPlus /> Add Product</NavLink>
          <NavLink to="/admin/products" end><FaBox /> Products</NavLink>
          <NavLink to="/admin/categories"><FaThList /> Categories</NavLink>
          <NavLink to="/admin/banners"><FaImages /> Slider Banners</NavLink>
          <NavLink to="/admin/reviews"><FaStar /> Reviews</NavLink>
          <NavLink to="/admin/users"><FaUsers /> Users</NavLink>
          <hr />
          <Link to="/"><FaHome /> View Website</Link>
          <button type="button" onClick={() => { logout(); navigate('/'); }}><FaSignOutAlt /> Logout</button>
        </nav>
      </aside>
      {open && <div className="backdrop" onClick={close} aria-hidden="true" />}
      <div className="admin-main">
        <header className="admin-topbar">
          <button type="button" className="icon-btn admin-menu" onClick={() => setOpen(true)} aria-label="Menu"><FaBars /></button>
          <span>Welcome, <b>{user?.name}</b></span>
        </header>
        <div className="admin-content"><Outlet /></div>
      </div>
    </div>
  );
}
