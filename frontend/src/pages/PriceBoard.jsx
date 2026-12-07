import { useEffect, useState } from 'react';
import { api } from '../api';
import { peso, kg } from '../util';
import TrendChart from '../components/TrendChart.jsx';

export default function PriceBoard() {
  const [board, setBoard] = useState(null);
  const [speciesId, setSpeciesId] = useState('');
  const [trend, setTrend] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('board.php').then((b) => {
      setBoard(b);
      if (b.prices.length) setSpeciesId(String(b.prices[0].species_id));
    }).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!speciesId) return;
    api.get(`board.php?view=trend&species_id=${speciesId}`).then(setTrend).catch((e) => setError(e.message));
  }, [speciesId]);

  return (
    <>
      <h1>Today's Fish Prices</h1>
      <p className="muted">Average price per kilo at the Sta. Lumina fish port{board ? ` · ${board.date}` : ''}</p>
      {error && <p className="error">{error}</p>}

      <div className="cards">
        {board?.prices.map((p) => (
          <div className="card price-card" key={p.species_id}>
            <h3>{p.species}</h3>
            <div className="price">{p.avg_price_per_kilo ? peso(p.avg_price_per_kilo) : '—'}<small> / kg</small></div>
            <div className="muted">{p.avg_price_per_kilo ? `${kg(p.total_kilos)} landed today` : 'No catches yet today'}</div>
          </div>
        ))}
      </div>

      <section className="card">
        <div className="row between">
          <h2>30-day price trend</h2>
          <select value={speciesId} onChange={(e) => setSpeciesId(e.target.value)} aria-label="Species">
            {board?.prices.map((p) => <option key={p.species_id} value={p.species_id}>{p.species}</option>)}
          </select>
        </div>
        {trend && <TrendChart data={trend.trend} from={trend.from} to={trend.to} />}
      </section>
    </>
  );
}
