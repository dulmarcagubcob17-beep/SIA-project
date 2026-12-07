import { useEffect, useState } from 'react';
import { api } from '../api';
import { peso, kg } from '../util';

export default function MyCatches() {
  const [me, setMe] = useState(null);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('fisherfolk.php'), api.get('catches.php')])
      .then(([f, c]) => { setMe(f); setRows(c); })
      .catch((e) => setError(e.message));
  }, []);

  const totalKilos = rows.reduce((s, r) => s + Number(r.kilos), 0);
  const totalValue = rows.reduce((s, r) => s + Number(r.total_value), 0);

  return (
    <>
      <h1>My Catches</h1>
      {error && <p className="error">{error}</p>}
      {me && (
        <section className="card">
          <h2>{me.full_name}</h2>
          <p className="muted">Boat: {me.boat_name || '—'} · Reg. no. {me.boat_registration_no || '—'} · {me.boat_type}</p>
        </section>
      )}
      <div className="cards">
        <div className="card"><div className="muted">Total landed</div><div className="price">{kg(totalKilos)}</div></div>
        <div className="card"><div className="muted">Total value</div><div className="price">{peso(totalValue)}</div></div>
      </div>
      <section className="card">
        <h2>Catch history</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Species</th><th>Kilos</th><th>₱/kg</th><th>Total</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}><td>{r.catch_date}</td><td>{r.species_name}</td><td>{kg(r.kilos)}</td><td>{peso(r.price_per_kilo)}</td><td>{peso(r.total_value)}</td></tr>
              ))}
              {!rows.length && <tr><td colSpan="5" className="muted center">No catches recorded yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
