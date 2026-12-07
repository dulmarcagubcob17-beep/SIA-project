import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import FisherfolkForm from '../components/FisherfolkForm.jsx';

export default function FisherfolkPage() {
  const [rows, setRows] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const load = useCallback(() => api.get('fisherfolk.php').then(setRows).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);

  async function save(body) {
    setError(''); setMsg('');
    try { await api.put(`fisherfolk.php?id=${editing.id}`, body); setMsg('Fisherfolk updated.'); setEditing(null); load(); }
    catch (err) { setError(err.message); }
  }

  async function remove(r) {
    if (!window.confirm(`Delete ${r.full_name}?`)) return;
    setError(''); setMsg('');
    try { await api.del(`fisherfolk.php?id=${r.id}`); setMsg('Fisherfolk deleted.'); load(); }
    catch (err) { setError(err.message); }
  }

  return (
    <>
      <div className="row between">
        <h1>Fisherfolk & Boats</h1>
        <Link className="btn" to="/register">+ Register fisherfolk</Link>
      </div>
      {error && <p className="error">{error}</p>}
      {msg && <p className="ok">{msg}</p>}

      {editing && (
        <section className="card">
          <h2>Edit {editing.full_name}</h2>
          <FisherfolkForm initial={editing} submitLabel="Save changes" onSubmit={save} onCancel={() => setEditing(null)} />
        </section>
      )}

      <section className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Contact</th><th>Address</th><th>Boat</th><th>Reg. no.</th><th>Type</th><th></th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.full_name}</td><td>{r.contact_number}</td><td>{r.address}</td>
                  <td>{r.boat_name}</td><td>{r.boat_registration_no}</td><td>{r.boat_type}</td>
                  <td className="actions">
                    <button className="btn small ghost" onClick={() => { setEditing(r); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Edit</button>
                    <button className="btn small danger" onClick={() => remove(r)}>Delete</button>
                  </td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan="7" className="muted center">No fisherfolk registered.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
