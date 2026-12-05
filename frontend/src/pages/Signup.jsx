import { useState } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api.js';
import PasswordInput from '../components/PasswordInput.jsx';
import { isStrongPassword } from '../utils/password.js';
import useSEO from '../hooks/useSEO.js';

export default function Signup() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', agree: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useSEO({ title: 'Sign Up', description: 'Create a free DealDost account to save deals and write reviews.' });

  if (user) return <Navigate to="/" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.name.trim().length < 2) return setError('Please enter your full name');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) return setError('Please enter a valid email address');
    if (!isStrongPassword(form.password)) return setError('Password must be 8+ characters with an uppercase letter, a lowercase letter and a number');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    if (!form.agree) return setError('Please accept the Terms & Privacy Policy');
    setLoading(true);
    try {
      const u = await register({
        name: form.name.trim(), email: form.email.trim(), password: form.password, confirmPassword: form.confirmPassword,
      });
      toast.success(`Welcome to DealDost, ${u.name.split(' ')[0]}!`);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
    return undefined;
  };

  const mismatch = form.confirmPassword && form.password !== form.confirmPassword;

  return (
    <div className="container auth-page">
      <div className="auth-head">
        <h1>Create your DealDost Account</h1>
        <span>Already member? <Link to="/login">Login</Link> here.</span>
      </div>
      <form className="auth-card" onSubmit={submit} noValidate>
        {error && <div className="alert alert-error">{error}</div>}
        <label>Full name*
          <input value={form.name} onChange={set('name')} placeholder="Enter your first and last name" autoComplete="name" required />
        </label>
        <label>Email*
          <input type="email" value={form.email} onChange={set('email')} placeholder="Please enter your email" autoComplete="email" required />
        </label>
        <label>Password*
          <PasswordInput value={form.password} onChange={set('password')} placeholder="Minimum 8 characters" showRules autoComplete="new-password" />
        </label>
        <label>Confirm password*
          <PasswordInput value={form.confirmPassword} onChange={set('confirmPassword')} placeholder="Re-enter your password" name="confirmPassword" autoComplete="new-password" />
          {mismatch && <small className="text-error">Passwords do not match</small>}
        </label>
        <label className="checkbox">
          <input type="checkbox" checked={form.agree} onChange={set('agree')} />
          <span>I agree to the <Link to="/page/terms">Terms</Link> and <Link to="/page/privacy">Privacy Policy</Link></span>
        </label>
        <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>{loading ? 'Creating account…' : 'SIGN UP'}</button>
      </form>
    </div>
  );
}
