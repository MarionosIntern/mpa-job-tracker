import { useEffect, useState } from 'react';

const STATUSES = ['Applied', 'Screen', 'Interview', 'Offer', 'Rejected'];

export function AddJobModal({ defaultStatus = 'Applied', onSave, onClose }) {
  const [form, setForm] = useState({
    company: '', role: '', location: '', salary: '',
    status: defaultStatus, date: new Date().toISOString().slice(0, 10), notes: '',
  });

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  useEffect(() => {
    const onKey = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function handleSave() {
    if (!form.company || !form.role) return;
    onSave({ ...form, id: Date.now(), score: null, skills_match: [], skills_gap: [] });
  }

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(31,26,51,0.45)', backdropFilter: 'blur(3px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div role="dialog" aria-modal="true" aria-label="Add application" onClick={e => e.stopPropagation()} style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)', borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: 520, maxHeight: '80vh', overflowY: 'auto', padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <h2 style={{ fontFamily: 'var(--brand)', fontWeight: 800, fontSize: 22, letterSpacing: '-0.2px', color: 'var(--ink)', margin: 0 }}>Add application</h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {[
            ['Company', 'company', 'Acme Corp'],
            ['Role', 'role', 'Software Engineer'],
            ['Location', 'location', 'Remote'],
            ['Salary', 'salary', '$120k–$160k'],
          ].map(([label, key, placeholder]) => (
            <Field key={key} label={label}>
              <input value={form[key]} onChange={e => set(key, e.target.value)} placeholder={placeholder} />
            </Field>
          ))}
          <Field label="Status">
            <select value={form.status} onChange={e => set('status', e.target.value)}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Date applied">
            <input type="date" value={form.date} onChange={e => set('date', e.target.value)} />
          </Field>
        </div>

        <Field label="Notes / Job URL">
          <textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Paste the job URL or any notes..." style={{ minHeight: 60 }} />
        </Field>

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ background: 'transparent', border: '1px solid var(--border2)', color: 'var(--text2)', borderRadius: 'var(--radius)', padding: '9px 18px', cursor: 'pointer', fontFamily: 'Instrument Sans, sans-serif' }}>Cancel</button>
          <button onClick={handleSave} style={{ background: 'var(--accent)', color: '#ffffff', border: 'none', borderRadius: 'var(--radius)', boxShadow: '0 2px 8px rgba(124,58,237,0.3)', padding: '9px 18px', fontWeight: 600, cursor: 'pointer', fontFamily: 'Instrument Sans, sans-serif' }}>Save</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)' }}>{label}</div>
      {children}
    </div>
  );
}
