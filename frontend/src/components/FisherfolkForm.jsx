import { useState } from 'react';

const blank = { full_name: '', contact_number: '', address: '', boat_name: '', boat_registration_no: '', boat_type: 'motorized', username: '', password: '' };

// withAccount = also create a login (username + password) for the fisherfolk.
export default function FisherfolkForm({ initial, withAccount, submitLabel, onSubmit, onCancel, error }) {
  const [v, setV] = useState({ ...blank, ...(initial || {}) });
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const body = { ...v };
    if (!withAccount || !body.username) { delete body.username; delete body.password; }
    onSubmit(body);
  };

  return (
    <form onSubmit={submit} className="form-grid">
      <input placeholder="Full name" value={v.full_name} onChange={set('full_name')} required />
      <input placeholder="Contact number" value={v.contact_number || ''} onChange={set('contact_number')} />
      <input placeholder="Address" value={v.address || ''} onChange={set('address')} />
      <input placeholder="Boat name" value={v.boat_name || ''} onChange={set('boat_name')} />
      <input placeholder="Boat registration no." value={v.boat_registration_no || ''} onChange={set('boat_registration_no')} />
      <select value={v.boat_type} onChange={set('boat_type')}>
        <option value="motorized">Motorized</option>
        <option value="non-motorized">Non-motorized</option>
        <option value="other">Other</option>
      </select>
      {withAccount && (
        <>
          <input placeholder="Username (login, optional)" value={v.username} onChange={set('username')} autoComplete="off" />
          <input type="password" placeholder="Password (min 6 characters)" value={v.password} onChange={set('password')} autoComplete="new-password" required={!!v.username} />
        </>
      )}
      {error && <p className="error full">{error}</p>}
      <div className="full row">
        <button className="btn" type="submit">{submitLabel}</button>
        {onCancel && <button className="btn ghost" type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
