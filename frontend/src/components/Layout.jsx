import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const doLogout = async () => { await logout(); navigate('/'); };

  return (
    <>
      <header className="topbar">
        <Link className="brand" to="/">🐟 IsdaPresyo</Link>
        <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>☰</button>
        <nav className={open ? 'open' : ''} onClick={() => setOpen(false)}>
          <NavLink to="/" end>Price Board</NavLink>
          {user?.role === 'staff' && (
            <>
              <NavLink to="/staff/catches">Catches</NavLink>
              <NavLink to="/staff/fisherfolk">Fisherfolk</NavLink>
              <NavLink to="/staff/species">Species</NavLink>
              <NavLink to="/staff/report">Monthly Report</NavLink>
            </>
          )}
          {user?.role === 'fisherfolk' && <NavLink to="/my-catches">My Catches</NavLink>}
          {user ? (
            <button className="btn small ghost" onClick={doLogout}>Logout ({user.username})</button>
          ) : (
            <Link className="btn small" to="/login">Login</Link>
          )}
        </nav>
      </header>
      <main className="container"><Outlet /></main>
      <footer className="footer">IsdaPresyo · Sta. Lumina Fish Port</footer>
    </>
  );
}
