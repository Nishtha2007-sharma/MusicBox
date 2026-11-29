import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from './Icon.jsx';

const LINKS = [
  { to: '/home', icon: 'home', label: 'Home' },
  { to: '/search', icon: 'search', label: 'Search' },
  { to: '/library', icon: 'library', label: 'Your library' },
  { to: '/history', icon: 'clock', label: 'Recently played' },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const links = user.role === 'admin' ? [...LINKS, { to: '/admin/tracks', icon: 'shield', label: 'Manage tracks' }] : LINKS;

  return (
    <div className="shell">
      <aside className="side">
        <Link to="/home" className="brand">
          <span className="brand-mark"><Icon name="music" size={18} /></span>
          MusicBox
        </Link>
        <nav aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'active' : '')}>
              <Icon name={l.icon} /> {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="side-user">
          <div>
            <strong>{user.name}</strong>
            <span>{user.role === 'admin' ? 'Admin' : 'Listener'}</span>
          </div>
          <button className="icon-btn" onClick={logout} aria-label="Log out" title="Log out">
            <Icon name="logout" />
          </button>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
