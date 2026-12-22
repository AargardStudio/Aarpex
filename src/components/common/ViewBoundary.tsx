import React from "react";

export class ViewBoundary extends React.Component<React.PropsWithChildren> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section role="alert" className="p-6 text-slate-200">
        <p>This page could not load. Open another page or reload the app.</p>
        <button className="mt-3 underline" onClick={() => window.location.reload()}>Reload app</button>
      </section>
    );
  }
}
