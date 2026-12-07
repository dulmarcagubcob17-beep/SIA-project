// Simple SVG line chart, no chart library needed.
export default function TrendChart({ data, from, to }) {
  if (!data.length) return <p className="muted">No catches recorded in the last 30 days.</p>;
  const W = 600, H = 240, L = 52, R = 16, T = 16, B = 32;
  const t0 = new Date(from).getTime();
  const span = Math.max(new Date(to).getTime() - t0, 1);
  const vals = data.map((d) => Number(d.avg_price_per_kilo));
  let min = Math.min(...vals), max = Math.max(...vals);
  if (min === max) { min -= 1; max += 1; }
  const pad = (max - min) * 0.15; min -= pad; max += pad;
  const x = (d) => L + ((new Date(d).getTime() - t0) / span) * (W - L - R);
  const y = (v) => T + (1 - (v - min) / (max - min)) * (H - T - B);
  const pts = data.map((d) => [x(d.date), y(Number(d.avg_price_per_kilo))]);
  const ticks = [0, 1, 2, 3].map((i) => min + ((max - min) * i) / 3);
  const short = (d) => d.slice(5);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="30-day price trend">
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className="grid" />
          <text x={L - 6} y={y(t) + 4} textAnchor="end" className="tick">{t.toFixed(0)}</text>
        </g>
      ))}
      <polyline points={pts.map((p) => p.join(',')).join(' ')} className="line" fill="none" />
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="3.5" className="dot"><title>{`${data[i].date}: ₱${data[i].avg_price_per_kilo}`}</title></circle>)}
      <text x={L} y={H - 8} className="tick">{short(from)}</text>
      <text x={W - R} y={H - 8} textAnchor="end" className="tick">{short(to)}</text>
    </svg>
  );
}
