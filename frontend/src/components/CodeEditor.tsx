import { useCallback } from 'react';
import MonacoEditor from '@monaco-editor/react';
import { useStore } from '../stores/appStore';
import { api } from '../services/api';

export function CodeEditor() {
  const code = useStore((s) => s.code);
  const activePath = useStore((s) => s.activePath);
  const setCode = useStore((s) => s.setCode);
  const setCompilationResult = useStore((s) => s.setCompilationResult);
  const setExecutionResult = useStore((s) => s.setExecutionResult);

  const className = code.match(/public\s+(?:class|record)\s+(\w+)/)?.[1] || 'Main';
  const fileName = activePath.split('/').pop() || activePath;

  const handleRun = useCallback(async () => {
    const compileResult = await api.compile(className, code);
    setCompilationResult({ ...compileResult, classBytes: {} });
    if (compileResult.success) {
      const execResult = await api.execute(className, code);
      setExecutionResult({ ...execResult, errors: execResult.stderr ? [execResult.stderr] : [] });
    }
  }, [code, className, setCompilationResult, setExecutionResult]);

  return (
    <div className="code-editor-panel">
      <div className="editor-toolbar">
        <span className="editor-filename" title={activePath}>{fileName}</span>
        <button className="run-btn" onClick={handleRun}>▶ Run</button>
      </div>
      <div className="editor-container">
        <MonacoEditor
          height="100%" language="java" theme="vs-dark"
          value={code}
          onChange={(val) => setCode(val ?? '')}
          options={{ minimap: { enabled: false }, fontSize: 14, lineNumbers: 'on', scrollBeyondLastLine: false, automaticLayout: true }}
        />
      </div>
    </div>
  );
}
