import { useState } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api.js';
import PasswordInput from '../components/PasswordInput.jsx';
import useSEO from '../hooks/useSEO.js';

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useSEO({ title: 'Login', description: 'Log in to your DealDost account.' });

  if (user) return <Navigate to={location.state?.from || '/'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const u = await login(form.email.trim(), form.password);
      toast.success(`Welcome back, ${u.name.split(' ')[0]}!`);
      navigate(location.state?.from || (u.role === 'admin' ? '/admin' : '/'), { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container auth-page">
      <div className="auth-head">
        <h1>Welcome to DealDost! Please login.</h1>
        <span>New member? <Link to="/signup">Register</Link> here.</span>
      </div>
      <form className="auth-card" onSubmit={submit} noValidate>
        {error && <div className="alert alert-error">{error}</div>}
        <label>Email*
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Please enter your email" autoComplete="email" required />
        </label>
        <label>Password*
          <PasswordInput value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Please enter your password" />
        </label>
        <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>{loading ? 'Logging in…' : 'LOGIN'}</button>
        <p className="center muted">Don&apos;t have an account? <Link to="/signup" state={location.state}>Sign up</Link></p>
      </form>
    </div>
  );
}
