import { Component, type ReactNode } from 'react';

/** Keeps one page that fails to load or render from blanking the whole site. */
export class PageErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="p3r-page-error" role="alert">
        <h1>This page didn’t load</h1>
        <p>The site may have been updated while this tab was open. Reloading usually fixes it.</p>
        <button type="button" onClick={() => window.location.reload()}>
          <span>Reload</span>
        </button>
      </main>
    );
  }
}
