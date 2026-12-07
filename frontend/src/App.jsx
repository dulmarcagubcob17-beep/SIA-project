import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import PriceBoard from './pages/PriceBoard.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Forgot from './pages/Forgot.jsx';
import CatchesPage from './pages/CatchesPage.jsx';
import FisherfolkPage from './pages/FisherfolkPage.jsx';
import SpeciesPage from './pages/SpeciesPage.jsx';
import ReportPage from './pages/ReportPage.jsx';
import MyCatches from './pages/MyCatches.jsx';

function Guard({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="muted center">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<PriceBoard />} />
        <Route path="/staff/catches" element={<Guard roles={['staff']}><CatchesPage /></Guard>} />
        <Route path="/staff/fisherfolk" element={<Guard roles={['staff']}><FisherfolkPage /></Guard>} />
        <Route path="/staff/species" element={<Guard roles={['staff']}><SpeciesPage /></Guard>} />
        <Route path="/staff/report" element={<Guard roles={['staff']}><ReportPage /></Guard>} />
        <Route path="/my-catches" element={<Guard roles={['fisherfolk']}><MyCatches /></Guard>} />
      </Route>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot" element={<Forgot />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
