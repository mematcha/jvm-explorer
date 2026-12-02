import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../App';

vi.mock('../services/websocket', () => ({
  connectWebSocket: vi.fn(),
  disconnectWebSocket: vi.fn(),
}));

vi.mock('@monaco-editor/react', () => ({
  default: () => <div data-testid="editor">editor</div>,
}));

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('opens the editor without login', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'JVM Explorer' })).toBeInTheDocument();
    expect(screen.getByText('Main.java')).toBeInTheDocument();
    expect(screen.getByText('▶ Run')).toBeInTheDocument();

    const compilation = screen.getByRole('button', { name: 'Compilation' });
    const execution = screen.getByRole('button', { name: 'Execution' });
    expect(screen.queryByRole('heading', { name: 'Compilation' })).not.toBeInTheDocument();

    fireEvent.click(compilation);
    expect(screen.getByRole('heading', { name: 'Compilation' })).toBeInTheDocument();

    fireEvent.click(execution);
    expect(screen.getByRole('heading', { name: 'Execution' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Compilation' })).not.toBeInTheDocument();

    fireEvent.click(execution);
    expect(screen.queryByRole('heading', { name: 'Execution' })).not.toBeInTheDocument();
  });

  it('shows a collapsible sidebar with AI and Notes', () => {
    render(<App />);

    expect(screen.getByRole('button', { name: 'Bytecode' })).toBeInTheDocument();
    expect(screen.queryByText('Gallery')).not.toBeInTheDocument();

    const files = screen.getByRole('button', { name: 'Files' });
    const ai = screen.getByRole('button', { name: 'AI' });
    const notes = screen.getByRole('button', { name: 'Notes' });
    expect(files).toBeInTheDocument();
    expect(ai).toBeInTheDocument();
    expect(notes).toBeInTheDocument();

    fireEvent.click(files);
    expect(screen.getByRole('heading', { name: 'Files' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Main.java' })).toBeInTheDocument();

    fireEvent.click(ai);
    expect(screen.getByRole('heading', { name: 'AI' })).toBeInTheDocument();

    fireEvent.click(notes);
    expect(screen.getByRole('heading', { name: 'Notes' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'AI' })).not.toBeInTheDocument();

    fireEvent.click(notes);
    expect(screen.queryByRole('heading', { name: 'Notes' })).not.toBeInTheDocument();
  });
});
