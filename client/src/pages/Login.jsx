import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthArt from '../components/AuthArt.jsx';
import Icon from '../components/Icon.jsx';
import { FormError } from '../components/Status.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import RoleSwitch from '../components/RoleSwitch.jsx';

export default function Login() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState('listener');

  if (!loading && user) return <Navigate to="/home" replace />;

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await login(form.email, form.password, role);
      navigate(location.state?.from || '/home', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth-form">
        <Link to="/" className="brand"><span className="brand-mark"><Icon name="music" size={18} /></span>MusicBox</Link>
        <h1>Welcome back</h1>
        <p>Log in to pick up where you left off.</p>
        <form onSubmit={onSubmit} noValidate>
          <FormError error={error} />
          <RoleSwitch value={role} onChange={setRole} label="Log in as" />
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" className="input" autoComplete="email" value={form.email} onChange={onChange} required />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" className="input" autoComplete="current-password" value={form.password} onChange={onChange} required />
          </div>
          <button className="btn btn-primary" type="submit" disabled={busy || !form.email || !form.password}>
            {busy ? 'Logging in…' : 'Log in'}
          </button>
        </form>
        <p className="auth-switch">New here? <Link to="/register">Create an account</Link></p>
      </div>
      <AuthArt />
    </div>
  );
}
