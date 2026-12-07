import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import { useAuth } from '../auth.jsx';

const DEMO = [
  { role: 'Staff', username: 'admin', password: 'admin@123' },
  { role: 'Fisherfolk', username: '2026-0001', password: 'fisher@123' },
  { role: 'Fisherfolk', username: '2026-0002', password: 'fisher@123' },
  { role: 'Fisherfolk', username: '2026-0003', password: 'fisher@123' },
  { role: 'Fisherfolk', username: '2026-0004', password: 'fisher@123' },
  { role: 'Fisherfolk', username: '2026-0005', password: 'fisher@123' },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      const u = await login(username.trim(), password);
      navigate(u.role === 'staff' ? '/staff/catches' : '/my-catches');
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  }

  return (
    <AuthShell>
      <form onSubmit={submit}>
        <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        {error && <p className="error">{error}</p>}
        <button className="btn block" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p className="tiny"><Link to="/forgot">Forgot password?</Link></p>
      <p className="tiny">Don't have an account? <Link to="/register">Sign up here</Link></p>
      <p className="tiny"><Link to="/">View the public price board</Link></p>

      <div className="demo">
        <p className="demo-title">Demo accounts (click to fill)</p>
        <table>
          <tbody>
            {DEMO.map((d) => (
              <tr key={d.username} onClick={() => { setUsername(d.username); setPassword(d.password); }} title="Click to fill the form">
                <td>{d.role}</td><td>{d.username}</td><td>{d.password}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AuthShell>
  );
}