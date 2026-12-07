import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { peso, kg, today } from '../util';

const empty = () => ({ fisherfolk_id: '', species_id: '', kilos: '', price_per_kilo: '', catch_date: today() });

export default function CatchesPage() {
  const [rows, setRows] = useState([]);
  const [species, setSpecies] = useState([]);
  const [folk, setFolk] = useState([]);
  const [form, setForm] = useState(empty());
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    try {
      const [c, s, f] = await Promise.all([api.get('catches.php'), api.get('species.php'), api.get('fisherfolk.php')]);
      setRows(c); setSpecies(s); setFolk(f);
    } catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError(''); setMsg('');
    const body = {
      fisherfolk_id: Number(form.fisherfolk_id), species_id: Number(form.species_id),
      kilos: Number(form.kilos), price_per_kilo: Number(form.price_per_kilo), catch_date: form.catch_date,
    };
    try {
      if (editId) await api.put(`catches.php?id=${editId}`, body);
      else await api.post('catches.php', body);
      setMsg(editId ? 'Catch updated.' : 'Catch recorded.');
      setForm(empty()); setEditId(null); load();
    } catch (err) { setError(err.message); }
  }

  function edit(r) {
    setEditId(r.id);
    setForm({ fisherfolk_id: String(r.fisherfolk_id), species_id: String(r.species_id), kilos: r.kilos, price_per_kilo: r.price_per_kilo, catch_date: r.catch_date });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function remove(r) {
    if (!window.confirm(`Delete this ${r.species_name} catch?`)) return;
    setError(''); setMsg('');
    try { await api.del(`catches.php?id=${r.id}`); setMsg('Catch deleted.'); load(); }
    catch (err) { setError(err.message); }
  }

  const shown = filter ? rows.filter((r) => String(r.species_id) === filter) : rows;

  return (
    <>
      <h1>Catch Records</h1>
      <section className="card">
        <h2>{editId ? 'Edit catch' : 'Record a catch'}</h2>
        <form onSubmit={submit} className="form-grid">
          <select value={form.fisherfolk_id} onChange={set('fisherfolk_id')} required>
            <option value="">Fisherfolk…</option>
            {folk.map((f) => <option key={f.id} value={f.id}>{f.full_name}</option>)}
          </select>
          <select value={form.species_id} onChange={set('species_id')} required>
            <option value="">Species…</option>
            {species.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input type="number" step="0.01" min="0.01" placeholder="Kilos" value={form.kilos} onChange={set('kilos')} required />
          <input type="number" step="0.01" min="0.01" placeholder="Price per kilo (₱)" value={form.price_per_kilo} onChange={set('price_per_kilo')} required />
          <input type="date" max={today()} value={form.catch_date} onChange={set('catch_date')} required />
          <div className="row">
            <button className="btn">{editId ? 'Save changes' : 'Record catch'}</button>
            {editId && <button type="button" className="btn ghost" onClick={() => { setEditId(null); setForm(empty()); }}>Cancel</button>}
          </div>
        </form>
        {error && <p className="error">{error}</p>}
        {msg && <p className="ok">{msg}</p>}
      </section>

      <section className="card">
        <div className="row between">
          <h2>All catches</h2>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by species">
            <option value="">All species</option>
            {species.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Fisherfolk</th><th>Species</th><th>Kilos</th><th>₱/kg</th><th>Total</th><th></th></tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td>{r.catch_date}</td><td>{r.fisherfolk_name}</td><td>{r.species_name}</td>
                  <td>{kg(r.kilos)}</td><td>{peso(r.price_per_kilo)}</td><td>{peso(r.total_value)}</td>
                  <td className="actions">
                    <button className="btn small ghost" onClick={() => edit(r)}>Edit</button>
                    <button className="btn small danger" onClick={() => remove(r)}>Delete</button>
                  </td>
                </tr>
              ))}
              {!shown.length && <tr><td colSpan="7" className="muted center">No catches found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
