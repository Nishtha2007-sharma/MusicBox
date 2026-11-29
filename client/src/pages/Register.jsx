import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthArt from '../components/AuthArt.jsx';
import Icon from '../components/Icon.jsx';
import { FormError } from '../components/Status.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import RoleSwitch from '../components/RoleSwitch.jsx';

export default function Register() {
  const { user, loading, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', adminCode: '' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState('listener');

  if (!loading && user) return <Navigate to="/home" replace />;

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (form.password.length < 8) return setError({ message: 'Password must be at least 8 characters.' });
    if (form.password !== form.confirm) return setError({ message: 'The two passwords don’t match.' });
    setBusy(true);
    try {
      await register(form.name, form.email, form.password, role, form.adminCode);
      navigate('/home', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
    return undefined;
  };

  return (
    <div className="auth">
      <div className="auth-form">
        <Link to="/" className="brand"><span className="brand-mark"><Icon name="music" size={18} /></span>MusicBox</Link>
        <h1>Create your account</h1>
        <p>Save playlists, like songs and keep your listening history.</p>
        <form onSubmit={onSubmit} noValidate>
          <FormError error={error} />
          <RoleSwitch value={role} onChange={setRole} label="I am a" />
          <div className="field">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" className="input" autoComplete="name" value={form.name} onChange={onChange} required />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" className="input" autoComplete="email" value={form.email} onChange={onChange} required />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" className="input" autoComplete="new-password" value={form.password} onChange={onChange} required />
            <span className="hint">At least 8 characters.</span>
          </div>
          <div className="field">
            <label htmlFor="confirm">Confirm password</label>
            <input id="confirm" name="confirm" type="password" className="input" autoComplete="new-password" value={form.confirm} onChange={onChange} required />
          </div>
          {role === 'admin' && (
            <div className="field">
              <label htmlFor="adminCode">Admin access code</label>
              <input id="adminCode" name="adminCode" type="password" className="input" value={form.adminCode} onChange={onChange} required />
              <span className="hint">Ask the project owner for this code.</span>
            </div>
          )}
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
        </form>
        <p className="auth-switch">Already registered? <Link to="/login">Log in</Link></p>
      </div>
      <AuthArt />
    </div>
  );
}
