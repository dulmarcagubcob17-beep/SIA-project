import { Link } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';

export default function Forgot() {
  return (
    <AuthShell>
      <h2 className="card-title">Forgot password?</h2>
      <p className="tiny left">Passwords are reset by landing site staff. Please visit the landing site office with your fisherfolk ID.</p>
      <p className="tiny"><Link to="/login">Back to sign in</Link></p>
    </AuthShell>
  );
}
