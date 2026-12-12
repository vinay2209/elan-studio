import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props { children: ReactNode }
interface State { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State { return { error }; }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ÉLAN STUDIO — render error', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <p className="eyebrow mb-4">Something went wrong</p>
        <h1 className="mb-4 text-3xl">We hit an unexpected snag</h1>
        <p className="mb-8 max-w-md text-sm text-charcoal-500">
          The page could not be displayed. Reloading usually resolves it — your bag and wishlist are saved.
        </p>
        <button type="button" onClick={() => window.location.assign('/')} className="btn-primary">Return home</button>
      </div>
    );
  }
}
