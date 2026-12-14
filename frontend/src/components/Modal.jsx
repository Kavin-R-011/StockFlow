import { useState } from 'react';
import { errorMessage } from '../services/api';

export function Modal({ title, onClose, onSubmit, submitLabel, children }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await onSubmit(); onClose(); }
    catch (err) { setError(errorMessage(err)); setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-40 grid place-items-center overflow-y-auto bg-slate-900/40 p-4">
      <form onSubmit={submit} role="dialog" aria-modal="true" aria-label={title} className="card w-full max-w-md space-y-3 p-6">
        <h2 className="text-lg font-semibold">{title}</h2>
        {children}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>Cancel</button>
          <button className="btn" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
        </div>
      </form>
    </div>
  );
}

// Shared add/edit modal. Each field: { name, label, ...input attributes }
export function FormModal({ fields, initial = {}, onSave, ...props }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => {
      const value = initial[f.name] ?? '';
      return [f.name, f.options && !f.options.includes(value) ? '' : value];
    })));
  const submit = () => {
    const body = {};
    fields.forEach(({ name, type }) => {
      if (values[name] === '') return; // optional blanks are not sent
      body[name] = type === 'number' ? Number(values[name]) : values[name];
    });
    return onSave(body);
  };
  return (
    <Modal {...props} onSubmit={submit}>
      {fields.map(({ name, label, options, ...input }) => (
        <label key={name} className="block text-xs font-medium text-slate-600">
          {label}
          {options ? (
            <select required className="input mt-1 w-full" value={values[name]}
              onChange={(e) => setValues({ ...values, [name]: e.target.value })}>
              <option value="">Select {label.toLowerCase()}</option>
              {options.map((o) => <option key={o}>{o}</option>)}
            </select>
          ) : (
            <input required className="input mt-1 w-full" {...input} value={values[name]}
              onChange={(e) => setValues({ ...values, [name]: e.target.value })} />
          )}
        </label>
      ))}
    </Modal>
  );
}
