import { useState, useEffect, useRef, useCallback } from 'react';
import { CodeEditor } from './components/CodeEditor';
import { ResultsPanel } from './components/ResultsPanel';
import { Sidebar, type SidebarPanel } from './components/Sidebar';
import { useStore } from './stores/appStore';
import { connectWebSocket, disconnectWebSocket } from './services/websocket';

export default function App() {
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

  return (
    <div className="app">
      <header className="app-header">
        <h1>
          <button
            type="button"
            className="brand-link"
            onClick={() => window.open('/about', '_blank', 'noopener,noreferrer')}
          >
            labsfordevs
          </button>
        </h1>
        {snapshot && <button className="clear-btn" onClick={clearData}>Clear</button>}
      </header>
      <div className="app-body">
        <Sidebar active={sidebarPanel} onSelect={setSidebarPanel} />
        <div className="codespace">
          <CodeEditor />
        </div>
        <ResultsPanel />
      </div>
    </div>
  );
}
