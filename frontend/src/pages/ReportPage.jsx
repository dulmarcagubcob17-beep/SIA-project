import { useEffect, useState } from 'react';
import { api } from '../api';
import { peso, kg, thisMonth } from '../util';

export default function ReportPage() {
  const [month, setMonth] = useState(thisMonth());
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    api.get(`board.php?view=monthly&month=${month}`).then(setData).catch((e) => setError(e.message));
  }, [month]);

  const totalKilos = data?.report.reduce((s, r) => s + Number(r.total_kilos), 0) || 0;
  const totalValue = data?.report.reduce((s, r) => s + Number(r.total_value), 0) || 0;

  return (
    <>
      <div className="row between">
        <h1>Monthly Catch Volume</h1>
        <input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} max={thisMonth()} />
      </div>
      {error && <p className="error">{error}</p>}
      <div className="cards">
        <div className="card"><div className="muted">Total volume</div><div className="price">{kg(totalKilos)}</div></div>
        <div className="card"><div className="muted">Total value</div><div className="price">{peso(totalValue)}</div></div>
      </div>
      <section className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Species</th><th>Catches</th><th>Total kilos</th><th>Avg ₱/kg</th><th>Total value</th></tr></thead>
            <tbody>
              {data?.report.map((r) => (
                <tr key={r.species_id}>
                  <td>{r.species}</td><td>{r.catch_count}</td><td>{kg(r.total_kilos)}</td>
                  <td>{peso(r.avg_price_per_kilo)}</td><td>{peso(r.total_value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
