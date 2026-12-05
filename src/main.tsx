import { Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  error: Error | null;
}

class TerminalErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-[#050a06] text-[#c8f7d4] p-8 font-mono">
          <div className="max-w-2xl mx-auto border border-[#ff4d6d] bg-[#09130c] p-6 space-y-4">
            <p className="text-xs text-[#ff4d6d]">
              @_SYNC // TERMINAL RENDER FAULT
            </p>
            <h1 className="text-lg font-bold text-[#e6ffed]">
              Relay Decryption Error
            </h1>
            <pre className="text-xs text-[#9ed9b0] whitespace-pre-wrap overflow-x-auto">
              {this.state.error.message}
            </pre>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.clear();
                } catch {
                  // Ignore storage access errors
                }
                window.location.reload();
              }}
              className="px-4 py-2 bg-[#39ff72] text-[#041106] text-xs font-semibold cursor-pointer"
            >
              Reset Local Cache &amp; Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <TerminalErrorBoundary>
      <App />
    </TerminalErrorBoundary>
  );
}
