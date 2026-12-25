import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-slate-950 p-6 text-white">
          <div className="max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center">
            <h2 className="text-lg font-bold">OneSoftwareOffice encountered a rendering error</h2>
            <p className="mt-2 font-mono-code text-xs text-rose-300">{this.state.message}</p>
            <button
              className="mt-4 rounded-full bg-sky-500 px-5 py-2 text-xs font-bold text-white"
              onClick={() => window.location.reload()}
            >
              Reload Studio
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
