import { useRef, useState, type PointerEvent } from 'react';
import { useStore } from '../stores/appStore';

type ResultView =
  | 'compilation'
  | 'execution'
  | 'class'
  | 'bytecode'
  | 'stack'
  | 'heap'
  | 'threads'
  | 'exceptions';

const TITLES: Record<ResultView, string> = {
  compilation: 'Compilation',
  execution: 'Execution',
  class: 'Class',
  bytecode: 'Bytecode',
  stack: 'Stack',
  heap: 'Heap',
  threads: 'Threads',
  exceptions: 'Exceptions',
};

const RAIL: ResultView[] = ['compilation', 'execution', 'class', 'bytecode', 'stack', 'heap', 'threads', 'exceptions'];

const MIN_WIDTH = 240;

export function ResultsPanel() {
  const compilationResult = useStore((s) => s.compilationResult);
  const executionResult = useStore((s) => s.executionResult);
  const [active, setActive] = useState<ResultView | null>(null);
  const [width, setWidth] = useState(340);
  const dockRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; width: number; max: number } | null>(null);

  const centerWidth = () => {
    const dock = dockRef.current;
    const body = dock?.parentElement;
    if (!dock || !body) return 480;
    const sidebar = body.querySelector('.sidebar');
    const rail = dock.querySelector('.results-rail');
    const sidebarWidth = sidebar instanceof HTMLElement ? sidebar.offsetWidth : 0;
    const railWidth = rail instanceof HTMLElement ? rail.offsetWidth : 0;
    const available = body.clientWidth - sidebarWidth - railWidth;
    return Math.max(160, available / 2);
  };

  const toggle = (view: ResultView) => {
    setActive((current) => (current === view ? null : view));
  };

  const onDragStart = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: event.clientX, width, max: centerWidth() };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onDragMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const next = drag.current.width + (drag.current.x - event.clientX);
    const min = Math.min(MIN_WIDTH, drag.current.max);
    setWidth(Math.min(drag.current.max, Math.max(min, next)));
  };

  const onDragEnd = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <div className="results-dock" ref={dockRef}>
      {active && (
        <>
          <div
            className="drag-handle"
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize results"
            onPointerDown={onDragStart}
            onPointerMove={onDragMove}
            onPointerUp={onDragEnd}
          />
          <section className="results-panel" style={{ width }} aria-label={TITLES[active]}>
            <header className="results-header">
              <h2>{TITLES[active]}</h2>
              <button
                type="button"
                className="sidebar-collapse"
                aria-label="Collapse results"
                onClick={() => setActive(null)}
              >
                ›
                <span className="rail-tip" role="tooltip">Collapse</span>
              </button>
            </header>
            <div className="results-body">
              {active === 'compilation' && (
                <div className="results-section">
                  {!compilationResult && <p className="muted">Run the open class to compile it.</p>}
                  {compilationResult?.errors?.map((error, index) => (
                    <p key={index} className="error">{error}</p>
                  ))}
                  {compilationResult?.warnings?.map((warning, index) => (
                    <p key={index} className="warning">{warning}</p>
                  ))}
                  {compilationResult?.success && <p className="success">Compiled.</p>}
                </div>
              )}
              {active === 'execution' && (
                <div className="results-section">
                  {!executionResult && <p className="muted">Program output appears here.</p>}
                  {executionResult?.stdout && <pre className="stdout">{executionResult.stdout}</pre>}
                  {executionResult?.stderr && <pre className="stderr">{executionResult.stderr}</pre>}
                  {executionResult?.errors?.map((error, index) => (
                    <p key={index} className="error">{error}</p>
                  ))}
                  {executionResult && (
                    <p className="meta">
                      Exit code {executionResult.exitCode}, {executionResult.durationMs} ms
                    </p>
                  )}
                </div>
              )}
              {active === 'class' && (
                <div className="results-section">
                  <p className="muted">Package, name, superclass, fields, methods, and the constant pool appear here.</p>
                </div>
              )}
              {active === 'bytecode' && (
                <div className="results-section">
                  <p className="muted">Method instructions, lined up with source lines, appear here.</p>
                </div>
              )}
              {active === 'stack' && (
                <div className="results-section">
                  <p className="muted">Each thread's frames, locals, and operand stack appear here.</p>
                </div>
              )}
              {active === 'heap' && (
                <div className="results-section">
                  <p className="muted">Objects from this run, and the locals that reference them, appear here.</p>
                </div>
              )}
              {active === 'threads' && (
                <div className="results-section">
                  <p className="muted">Each thread's stack, sharing one heap, appears here.</p>
                </div>
              )}
              {active === 'exceptions' && (
                <div className="results-section">
                  <p className="muted">A thrown exception and the frames that unwind appear here.</p>
                </div>
              )}
            </div>
          </section>
        </>
      )}
      <nav className="sidebar-rail results-rail" aria-label="Results">
        {RAIL.map((view) => (
          <button
            key={view}
            type="button"
            className={active === view ? 'sidebar-btn active' : 'sidebar-btn'}
            aria-label={TITLES[view]}
            aria-pressed={active === view}
            aria-expanded={active === view}
            onClick={() => toggle(view)}
          >
            <ResultIcon view={view} />
            <span className="rail-tip" role="tooltip">{TITLES[view]}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

function ResultIcon({ view }: { view: ResultView }) {
  const common = { viewBox: '0 0 24 24', width: 20, height: 20, 'aria-hidden': true as const, fill: 'none' };
  const stroke = { stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (view === 'compilation') {
    return (
      <svg {...common}>
        <path {...stroke} d="M7 4.5h10A1.5 1.5 0 0 1 18.5 6v12a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 18V6A1.5 1.5 0 0 1 7 4.5Z" />
        <path {...stroke} d="M9 9.5h6M9 13h6M9 16.5h3.5" />
      </svg>
    );
  }
  if (view === 'execution') {
    return (
      <svg {...common}>
        <path {...stroke} d="M8 6.5v11l9-5.5-9-5.5Z" />
      </svg>
    );
  }
  if (view === 'class') {
    return (
      <svg {...common}>
        <path {...stroke} d="M8 8.5 12 6l4 2.5v7L12 18l-4-2.5v-7Z" />
        <path {...stroke} d="M12 11.5V18M8 8.5l4 3 4-3" />
      </svg>
    );
  }
  if (view === 'bytecode') {
    return (
      <svg {...common}>
        <path {...stroke} d="M7 7h4M7 12h7M7 17h5" />
        <path {...stroke} d="M14.5 6.5 17 9l-2.5 2.5" />
      </svg>
    );
  }
  if (view === 'stack') {
    return (
      <svg {...common}>
        <path {...stroke} d="M6 8h12M6 12h12M6 16h12" />
      </svg>
    );
  }
  if (view === 'heap') {
    return (
      <svg {...common}>
        <circle {...stroke} cx="9" cy="10" r="2.2" />
        <circle {...stroke} cx="15" cy="9" r="2.2" />
        <circle {...stroke} cx="12.5" cy="15" r="2.2" />
      </svg>
    );
  }
  if (view === 'threads') {
    return (
      <svg {...common}>
        <path {...stroke} d="M8 5v14M16 5v14M8 9h8M8 15h8" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path {...stroke} d="M14 4.5 9 12h4.5L10 19.5" />
    </svg>
  );
}
