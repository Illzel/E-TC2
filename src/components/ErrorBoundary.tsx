import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('E=TC² ErrorBoundary caught error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      let friendlyHint = this.state.message;
      if (this.state.message.includes('Quota exceeded')) {
        friendlyHint =
          'Daily Firestore free-tier quota was reached. Quota resets tomorrow; live remote support and direct email dispatch remain available.';
      } else if (this.state.message.includes('Missing or insufficient permissions')) {
        friendlyHint =
          'Cloud sync permission check failed. Please sign out and sign back in with your verified Google account.';
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0d1117] p-6 text-[#e6edf3]">
          <div className="w-full max-w-lg rounded-xl border border-[#30363d] bg-[#161b22] p-6">
            <div className="flex items-center gap-2.5 text-[#f78166]">
              <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <p className="font-mono text-xs font-bold tracking-wider uppercase">
                E=TC² Runtime Diagnostic
              </p>
            </div>
            <h1 className="mt-3 font-display text-2xl font-bold uppercase">
              Interface Recovery Mode
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#8b949e]">{friendlyHint}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#238636] px-4 py-2 font-display text-xs font-medium tracking-wider text-white uppercase transition-colors hover:bg-[#2ea043]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reload Engineering Console
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
