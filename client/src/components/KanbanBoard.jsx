import React from 'react';
import { COLS } from '../data.js';

// "2025-04-28" -> "Apr 28, 2025" (parsed by hand so the day never shifts with time zones)
function fmtDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return iso || '—';
  return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function KanbanBoard({ jobs, selectedId, onSelectJob, onRemoveJob, onAddJob }) {
  return (
    <div style={{ flex: 1, overflowX: 'auto', overflowY: 'hidden', padding: '20px 24px' }}>
      <div style={{ display: 'flex', gap: 14, height: '100%', minWidth: 'max-content' }}>
        {COLS.map(col => (
          <Column
            key={col.id}
            col={col}
            jobs={jobs.filter(j => j.status === col.id)}
            selectedId={selectedId}
            onSelectJob={onSelectJob}
            onRemoveJob={onRemoveJob}
            onAddJob={() => onAddJob(col.id)}
          />
        ))}
      </div>
    </div>
  );
}

function Column({ col, jobs, selectedId, onSelectJob, onRemoveJob, onAddJob }) {
  return (
    <section aria-label={col.label} style={{
      width: 264, minWidth: 264, display: 'flex', flexDirection: 'column', gap: 10, padding: 12,
      background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 2px', fontSize: 13, fontWeight: 600, color: 'var(--text-h)' }}>
        <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: '50%', background: col.color }} />
        {col.label}
        <span style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text2)', padding: '1px 8px', borderRadius: 999, fontSize: 11, fontWeight: 400, fontFamily: 'var(--mono)' }}>
          {jobs.length}
        </span>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 2 }}>
        {jobs.map(j => (
          <JobCard key={j.id} job={j} selected={j.id === selectedId} onSelect={() => onSelectJob(j)} onRemove={() => onRemoveJob(j.id)} />
        ))}
        <button
          onClick={onAddJob}
          style={{
            width: '100%', background: 'transparent', fontFamily: 'inherit',
            border: '1px dashed var(--border2)', borderRadius: 'var(--radius)',
            padding: 10, textAlign: 'center', fontSize: 13,
            color: 'var(--text3)', cursor: 'pointer', transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent-hover)'; e.currentTarget.style.background = 'var(--surface)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border2)'; e.currentTarget.style.color = 'var(--text3)'; e.currentTarget.style.background = 'transparent'; }}
        >+ Add</button>
      </div>
    </section>
  );
}

function JobCard({ job, selected, onSelect, onRemove }) {
  const [hovered, setHovered] = React.useState(false);

  return (
    <div
      tabIndex={0}
      aria-current={selected ? 'true' : undefined}
      onClick={onSelect}
      onKeyDown={e => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) { e.preventDefault(); onSelect(); }
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius)', padding: 14, cursor: 'pointer',
        transition: 'all 0.15s',
        boxShadow: selected ? '0 0 0 3px var(--accent-bg), var(--shadow)' : hovered ? '0 6px 20px rgba(60,30,120,0.14)' : 'var(--shadow)',
        borderColor: selected ? 'var(--accent)' : hovered ? 'var(--accent-border)' : 'var(--border)',
        transform: hovered && !selected ? 'translateY(-1px)' : 'none',
      }}
    >
      <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 2 }}>{job.company}</div>
      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)', marginBottom: 10, lineHeight: 1.3 }}>{job.role}</div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {job.location && <Badge color="var(--blue)" bg="var(--blue-bg)">{job.location}</Badge>}
        {job.salary   && <Badge color="var(--green)" bg="var(--green-bg)">{job.salary}</Badge>}
        {job.score    && <Badge color="var(--accent-hover)" bg="var(--accent-bg)">{job.score}% match</Badge>}
      </div>

      {(hovered || selected) && (
        <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
          <ActionBtn onClick={e => { e.stopPropagation(); onSelect(); }}>Cover letter</ActionBtn>
          <ActionBtn onClick={e => { e.stopPropagation(); onSelect(); }}>Prep</ActionBtn>
          <ActionBtn onClick={e => { e.stopPropagation(); onRemove(); }} danger label={`Remove ${job.role} at ${job.company}`}>×</ActionBtn>
        </div>
      )}

      <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 10 }}>Applied {fmtDate(job.date)}</div>
    </div>
  );
}

function Badge({ color, bg, children }) {
  return (
    <span style={{
      fontSize: 11, padding: '2px 8px', borderRadius: 999,
      fontFamily: 'var(--mono)', background: bg, color,
    }}>{children}</span>
  );
}

function ActionBtn({ onClick, danger, label, children }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      style={{
        fontSize: 12, padding: '3px 10px', borderRadius: 999,
        border: `1px solid ${danger ? 'var(--red-bg)' : 'var(--border2)'}`,
        background: danger ? 'var(--red-bg)' : 'var(--surface)',
        color: danger ? 'var(--red)' : 'var(--text2)',
        cursor: 'pointer', fontFamily: 'inherit',
      }}
    >{children}</button>
  );
}
