import { useState } from 'react';
import { INITIAL_JOBS } from './data.js';
import { KanbanBoard } from './components/KanbanBoard.jsx';
import { AIPanel } from './components/AIPanel.jsx';
import { AddJobModal } from './components/AddJobModal.jsx';
import { Logo } from './components/Logo.jsx';

export default function App() {
  const [jobs, setJobs] = useState(INITIAL_JOBS);
  const [selectedJob, setSelectedJob] = useState(INITIAL_JOBS[0]);
  const [modal, setModal] = useState(null); // null | { defaultStatus }
  const [toast, setToast] = useState('');

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }

  function addJob(job) {
    setJobs(prev => [...prev, job]);
    setModal(null);
    showToast('Application added!');
  }

  function removeJob(id) {
    setJobs(prev => prev.filter(j => j.id !== id));
    if (selectedJob?.id === id) setSelectedJob(jobs.find(j => j.id !== id) || null);
  }

  function selectJob(job) {
    setSelectedJob(job);
    showToast(`Selected: ${job.role} @ ${job.company}`);
  }

  const total  = jobs.length;
  const active = jobs.filter(j => j.status === 'Interview' || j.status === 'Screen').length;
  const offers = jobs.filter(j => j.status === 'Offer').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>

      {/* Header */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 24px', borderBottom: '1px solid var(--border)',
        position: 'sticky', top: 0,
        background: 'rgba(255,255,255,0.88)', backdropFilter: 'blur(10px)', zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Logo size={30} />
          <div style={{ fontFamily: 'var(--brand)', fontWeight: 800, fontSize: 21, letterSpacing: '-0.2px', color: 'var(--ink)' }}>
            <span style={{ color: 'var(--accent)', fontWeight: 900 }}>MPA</span> Job Tracker
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            <StatPill><b>{total}</b> total</StatPill>
            <StatPill><b>{active}</b> active</StatPill>
            <StatPill tone="green"><b>{offers}</b> {offers === 1 ? 'offer' : 'offers'}</StatPill>
          </div>
          <AddButton onClick={() => setModal({ defaultStatus: 'Applied' })} />
        </div>
      </header>

      {/* Body */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* Sidebar */}
        <aside style={{
          width: 220, minWidth: 220, background: 'var(--surface)', borderRight: '1px solid var(--border)',
          padding: 14, display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto',
        }}>
          <SideLabel>Views</SideLabel>
          <NavItem active icon="board">Kanban</NavItem>

          <SideLabel style={{ marginTop: 14 }}>AI tools</SideLabel>
          <NavItem icon="parse">Parse job</NavItem>
          <NavItem icon="score">Match score</NavItem>
          <NavItem icon="letter">Cover letter</NavItem>
          <NavItem icon="prep">Interview prep</NavItem>
        </aside>

        {/* Kanban */}
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
          <KanbanBoard
            jobs={jobs}
            selectedId={selectedJob?.id}
            onSelectJob={selectJob}
            onRemoveJob={removeJob}
            onAddJob={status => setModal({ defaultStatus: status })}
          />
        </div>

        {/* AI Panel */}
        <AIPanel selectedJob={selectedJob} />
      </div>

      {/* Modal */}
      {modal && (
        <AddJobModal
          defaultStatus={modal.defaultStatus}
          onSave={addJob}
          onClose={() => setModal(null)}
        />
      )}

      {/* Toast */}
      <div role="status" aria-live="polite" style={{
        position: 'fixed', bottom: 20, left: '50%', transform: 'translateX(-50%)',
        background: 'var(--ink)', color: '#ffffff',
        borderRadius: 20, padding: '8px 16px', fontSize: 13,
        boxShadow: 'var(--shadow-lg)', zIndex: 300, transition: 'opacity 0.2s',
        opacity: toast ? 1 : 0, pointerEvents: 'none',
      }}>{toast}</div>
    </div>
  );
}

function AddButton({ onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 6,
        background: hovered ? 'var(--accent-hover)' : 'var(--accent)', color: 'var(--accent-ink)',
        border: 'none', borderRadius: 999, padding: '8px 16px', fontSize: 13, fontWeight: 600,
        cursor: 'pointer', boxShadow: '0 2px 8px rgba(124,58,237,0.35)', transition: 'background 0.15s',
      }}
    >+ Add job</button>
  );
}

const TONES = {
  green: { color: 'var(--green)', background: 'var(--green-bg)', border: 'transparent' },
};

function StatPill({ children, tone, style }) {
  const t = TONES[tone] || { color: 'var(--text2)', background: 'var(--surface)', border: 'var(--border)' };
  return (
    <div style={{
      background: t.background, border: `1px solid ${t.border}`, color: t.color,
      padding: '4px 11px', borderRadius: 999, fontSize: 12,
      fontFamily: 'var(--mono)', ...style,
    }}>{children}</div>
  );
}

function SideLabel({ children, style }) {
  return (
    <div style={{
      fontSize: 12, color: 'var(--text3)', fontWeight: 600,
      padding: '8px 10px 4px', ...style,
    }}>{children}</div>
  );
}

function NavItem({ children, active, onClick, icon }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-current={active ? 'page' : undefined}
      style={{
        display: 'flex', alignItems: 'center', gap: 10, width: '100%', textAlign: 'left',
        padding: '8px 10px', border: 'none', borderRadius: 'var(--radius)', cursor: 'pointer',
        color: active ? 'var(--accent-hover)' : hovered ? 'var(--text-h)' : 'var(--text2)',
        background: active ? 'var(--accent-bg)' : hovered ? 'var(--surface2)' : 'transparent',
        fontSize: 14, fontWeight: active ? 600 : 500, transition: 'background 0.15s, color 0.15s',
      }}
    >
      <Icon name={icon} />
      {children}
    </button>
  );
}

// Small stroke icons so the sidebar looks consistent (no emoji).
const ICONS = {
  board:  <><rect x="3" y="4" width="5" height="16" rx="1.5" /><rect x="10" y="4" width="5" height="10" rx="1.5" /><rect x="17" y="4" width="4" height="13" rx="1.5" /></>,
  parse:  <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  score:  <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  letter: <><path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z" /><path d="m14.5 7.5 3 3" /></>,
  prep:   <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></>,
};

function Icon({ name }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}
