import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import FisherfolkForm from '../components/FisherfolkForm.jsx';
import { useAuth } from '../auth.jsx';
import { api } from '../api';

// Rule: only landing site staff can register fisherfolk. Others see a notice.
export default function Register() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  async function create(body) {
    setError('');
    try {
      await api.post('fisherfolk.php', body);
      navigate('/staff/fisherfolk');
    } catch (err) { setError(err.message); }
  }

  if (loading) return null;

  if (user?.role !== 'staff') {
    return (
      <AuthShell>
        <h2 className="card-title">Sign up</h2>
        <p className="tiny left">Fisherfolk accounts are created by landing site staff at the port office. Bring your boat registration details and ask staff to register you.</p>
        <p className="tiny">Are you staff? <Link to="/login">Sign in first</Link></p>
        <p className="tiny"><Link to="/">View the public price board</Link></p>
      </AuthShell>
    );
  }

  return (
    <AuthShell wide>
      <h2 className="card-title">Register fisherfolk</h2>
      <FisherfolkForm withAccount submitLabel="Register" onSubmit={create} error={error} />
      <p className="tiny"><Link to="/staff/fisherfolk">Back to fisherfolk list</Link></p>
    </AuthShell>
  );
}
