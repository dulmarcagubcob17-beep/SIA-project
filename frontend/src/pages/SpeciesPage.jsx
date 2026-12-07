import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';

export default function SpeciesPage() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const load = useCallback(() => api.get('species.php').then(setRows).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);

  async function submit(e) {
    e.preventDefault();
    setError(''); setMsg('');
    try {
      if (editId) await api.put(`species.php?id=${editId}`, form);
      else await api.post('species.php', form);
      setMsg(editId ? 'Species updated.' : 'Species added.');
      setForm({ name: '', description: '' }); setEditId(null); load();
    } catch (err) { setError(err.message); }
  }

  async function remove(r) {
    if (!window.confirm(`Delete ${r.name}?`)) return;
    setError(''); setMsg('');
    try { await api.del(`species.php?id=${r.id}`); setMsg('Species deleted.'); load(); }
    catch (err) { setError(err.message); }
  }

  return (
    <>
      <h1>Species</h1>
      <section className="card">
        <h2>{editId ? 'Edit species' : 'Add species'}</h2>
        <form onSubmit={submit} className="form-grid">
          <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input placeholder="Description" value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="row">
            <button className="btn">{editId ? 'Save changes' : 'Add species'}</button>
            {editId && <button type="button" className="btn ghost" onClick={() => { setEditId(null); setForm({ name: '', description: '' }); }}>Cancel</button>}
          </div>
        </form>
        {error && <p className="error">{error}</p>}
        {msg && <p className="ok">{msg}</p>}
      </section>

      <section className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Description</th><th></th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td><td>{r.description}</td>
                  <td className="actions">
                    <button className="btn small ghost" onClick={() => { setEditId(r.id); setForm({ name: r.name, description: r.description }); }}>Edit</button>
                    <button className="btn small danger" onClick={() => remove(r)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
