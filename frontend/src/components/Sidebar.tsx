import { useRef, useState, type PointerEvent } from 'react';
import { FileTree } from './FileTree';

export type SidebarPanel = 'files' | 'ai' | 'notes' | 'generate' | null;

const PANEL_TITLE: Record<Exclude<SidebarPanel, null>, string> = {
  files: 'Files',
  ai: 'AI',
  notes: 'Notes',
  generate: 'Generate',
};

export function Sidebar({
  active,
  onSelect,
}: {
  active: SidebarPanel;
  onSelect: (panel: SidebarPanel) => void;
}) {
  const [width, setWidth] = useState(240);
  const drag = useRef<{ x: number; width: number; max: number } | null>(null);
  const toggle = (panel: Exclude<SidebarPanel, null>) => {
    onSelect(active === panel ? null : panel);
  };

  const onDragStart = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: event.clientX, width, max: window.innerWidth / 2 };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onDragMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const next = drag.current.width + (event.clientX - drag.current.x);
    const min = Math.min(200, drag.current.max);
    setWidth(Math.min(drag.current.max, Math.max(min, next)));
  };

  const onDragEnd = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <aside className="sidebar">
      <nav className="sidebar-rail" aria-label="Workspace">
        <button
          type="button"
          className={active === 'files' ? 'sidebar-btn active' : 'sidebar-btn'}
          aria-label="Files"
          aria-pressed={active === 'files'}
          aria-expanded={active === 'files'}
          onClick={() => toggle('files')}
        >
          <FileTreeIcon />
          <span className="rail-tip" role="tooltip">Files</span>
        </button>
        <button
          type="button"
          className={active === 'ai' ? 'sidebar-btn active' : 'sidebar-btn'}
          aria-label="AI"
          aria-pressed={active === 'ai'}
          aria-expanded={active === 'ai'}
          onClick={() => toggle('ai')}
        >
          <GeminiSparkleIcon />
          <span className="rail-tip" role="tooltip">AI</span>
        </button>
        <button
          type="button"
          className={active === 'notes' ? 'sidebar-btn active' : 'sidebar-btn'}
          aria-label="Notes"
          aria-pressed={active === 'notes'}
          aria-expanded={active === 'notes'}
          onClick={() => toggle('notes')}
        >
          <NoteIcon />
          <span className="rail-tip" role="tooltip">Notes</span>
        </button>
        <button
          type="button"
          className={active === 'generate' ? 'sidebar-btn active' : 'sidebar-btn'}
          aria-label="Generate"
          aria-pressed={active === 'generate'}
          aria-expanded={active === 'generate'}
          onClick={() => toggle('generate')}
        >
          <GenerateIcon />
          <span className="rail-tip" role="tooltip">Generate</span>
        </button>
      </nav>
      {active && (
        <section className="sidebar-panel" style={{ width }} aria-label={PANEL_TITLE[active]}>
          <header className="sidebar-panel-header">
            <h2>{PANEL_TITLE[active]}</h2>
            <button
              type="button"
              className="sidebar-collapse"
              aria-label="Collapse sidebar"
              onClick={() => onSelect(null)}
            >
              ‹
              <span className="rail-tip" role="tooltip">Collapse</span>
            </button>
          </header>
          <div className="sidebar-panel-body">
            {active === 'files' && <FileTree />}
          </div>
        </section>
      )}
      {active && (
        <div
          className="drag-handle"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize sidebar"
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
        />
      )}
    </aside>
  );
}

function FileTreeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none">
      <path
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        d="M4 6.5h5.2l1.6 1.8H20V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18V6.5Z"
      />
      <path stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" d="M8 12.5h8M8 15.5h5" />
    </svg>
  );
}

function GeminiSparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 1.5c.2 4.4 2.2 7.6 10.5 10.5C14.2 15 12.2 18.1 12 22.5 11.8 18.1 9.8 15 1.5 12 9.8 9.1 11.8 5.9 12 1.5Z"
      />
    </svg>
  );
}

function GenerateIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none">
      <path stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" d="M12 3.5v3.2M12 17.3V20.5M3.5 12h3.2M17.3 12h3.2M6.2 6.2l2.2 2.2M15.6 15.6l2.2 2.2M17.8 6.2l-2.2 2.2M8.4 15.6l-2.2 2.2" />
      <circle cx="12" cy="12" r="2.1" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function NoteIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none">
      <path
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        d="M7 3.5h8.2L19.5 8v12.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5Z"
      />
      <path stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" d="M15 3.5V8h4.5" />
      <path stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" d="M9 12.5h6M9 16h4" />
    </svg>
  );
}
