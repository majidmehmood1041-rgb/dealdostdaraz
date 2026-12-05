import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { isStrongPassword } from '../utils/password.js';
import useSEO from '../hooks/useSEO.js';

export default function Profile() {
  const { user, setUser, saveSession } = useAuth();
  const [info, setInfo] = useState({ name: user.name, phone: user.phone || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  useSEO({ title: 'My Account' });

  const saveInfo = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.put('/auth/profile', info);
      setUser({ ...user, ...data.user, wishlist: user.wishlist });
      toast.success('Profile updated');
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  const savePw = async (e) => {
    e.preventDefault();
    if (!isStrongPassword(pw.newPassword)) { toast.error('New password must be 8+ chars with uppercase, lowercase and a number'); return; }
    if (pw.newPassword !== pw.confirm) { toast.error('Passwords do not match'); return; }
    setBusy(true);
    try {
      const { data } = await api.put('/auth/password', pw);
      saveSession({ token: data.token, user: { ...data.user, wishlist: user.wishlist } });
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      toast.success('Password changed');
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <div className="container profile-page">
      <h1 className="page-title">My Account</h1>
      <div className="profile-grid">
        <form className="card" onSubmit={saveInfo}>
          <h3>Personal Information</h3>
          <label>Full name<input value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} /></label>
          <label>Email<input value={user.email} disabled /></label>
          <label>Phone<input value={info.phone} onChange={(e) => setInfo({ ...info, phone: e.target.value })} placeholder="03XX XXXXXXX" /></label>
          <button type="submit" className="btn btn-primary" disabled={busy}>Save Changes</button>
        </form>
        <form className="card" onSubmit={savePw}>
          <h3>Change Password</h3>
          <label>Current password<PasswordInput value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></label>
          <label>New password<PasswordInput value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} showRules autoComplete="new-password" /></label>
          <label>Confirm new password<PasswordInput value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" /></label>
          <button type="submit" className="btn btn-primary" disabled={busy}>Update Password</button>
        </form>
      </div>
      <section className="section" id="wishlist">
        <div className="section-head"><h2>My Wishlist</h2></div>
        {user.wishlist?.length ? (
          <div className="product-grid five">
            {user.wishlist.filter((p) => p && p.slug).map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        ) : <p className="muted">No saved products yet. Tap the heart on any product to save it here.</p>}
      </section>
    </div>
  );
}
