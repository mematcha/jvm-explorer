import { useState, useEffect, useRef, useCallback } from 'react';
import { NavLink, Navigate, useParams } from 'react-router-dom';
import { CodeEditor } from './components/CodeEditor';
import { ResultsPanel } from './components/ResultsPanel';
import { Sidebar, type SidebarPanel } from './components/Sidebar';
import { useStore } from './stores/appStore';
import { connectWebSocket, disconnectWebSocket } from './services/websocket';

const LANGUAGES = [
  { name: 'Python', path: '/python' },
  { name: 'C++', path: '/cpp' },
  { name: 'Java', path: '/java' },
  { name: 'C#', path: '/csharp' },
  { name: 'Go', path: '/go' },
  { name: 'Rust', path: '/rust' },
] as const;

export default function App() {
  const { language } = useParams();
  const selected = LANGUAGES.find((item) => item.path === `/${language}`);
  const snapshot = useStore((s) => s.snapshot);
  const [sidebarPanel, setSidebarPanel] = useState<SidebarPanel>(null);
  const inactivityRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const clearData = useCallback(() => {
    useStore.getState().clearData();
    disconnectWebSocket();
  }, []);

  const resetInactivityTimer = useCallback(() => {
    if (inactivityRef.current) clearTimeout(inactivityRef.current);
    inactivityRef.current = setTimeout(() => {
      clearData();
    }, 5 * 60 * 1000);
  }, [clearData]);

  useEffect(() => {
    connectWebSocket();
    resetInactivityTimer();
    const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'] as const;
    events.forEach((e) => window.addEventListener(e, resetInactivityTimer));
    const onUnload = () => clearData();
    window.addEventListener('beforeunload', onUnload);
    return () => {
      disconnectWebSocket();
      if (inactivityRef.current) clearTimeout(inactivityRef.current);
      events.forEach((e) => window.removeEventListener(e, resetInactivityTimer));
      window.removeEventListener('beforeunload', onUnload);
    };
  }, [resetInactivityTimer, clearData]);

  if (!selected) return <Navigate to="/java" replace />;

  return (
    <div className="app">
      <header className="app-header">
        <h1>
          <button
            type="button"
            className="brand-link"
            onClick={() => window.open('/about', '_blank', 'noopener,noreferrer')}
          >
            Lang Explorer
          </button>
        </h1>
        <nav className="lang-config" aria-label="Programming languages">
          {LANGUAGES.map((item, index) => (
            <span key={item.path} className="lang-item">
              {index > 0 && <span className="lang-dot" aria-hidden="true">·</span>}
              <NavLink to={item.path} className="lang-btn" aria-label={item.name}>
                {item.name}
                {item.path !== '/java' && <span className="rail-tip lang-tip" role="tooltip">Coming Soon</span>}
              </NavLink>
            </span>
          ))}
        </nav>
        {snapshot && <button className="clear-btn" onClick={clearData}>Clear</button>}
      </header>
      <div className="app-body">
        <Sidebar active={sidebarPanel} onSelect={setSidebarPanel} />
        <div className="codespace">
          {selected.path === '/java' ? <CodeEditor /> : (
            <p className="lang-pending">{selected.name} is coming soon.</p>
          )}
        </div>
        <ResultsPanel />
      </div>
    </div>
  );
}
