import { Component } from "react";
import "../assets/styles/controls.css"; /* must load with the loader itself, not with the page it is waiting for */

/* Shown while a lazy-loaded page chunk is downloading. */
export default function PageLoader({ label = "Loading..." }: any) {
  return (
    <div className="zloader" role="status" aria-live="polite" aria-busy="true">
      <span className="zspinner lg" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

/* Catches a failed chunk download (offline / new deploy) so the whole app does not go blank. */
export class PageErrorBoundary extends Component<any, any> {
  state = { failed: false, error: null };
  static getDerivedStateFromError(error) { return { failed: true, error }; }
  componentDidCatch(error, info) { console.error("Page failed to load:", error, info?.componentStack); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="zloader" role="alert">
        <span>Could not load this page. Check your connection and try again.</span>
        {this.state.error && <code style={{ display: "block", maxWidth: 640, margin: "8px auto", fontSize: 12, color: "#b42318", wordBreak: "break-word" }}>{String(this.state.error?.message || this.state.error)}</code>}
        <button type="button" className="zbtn" onClick={() => window.location.reload()}>Reload</button>
      </div>
    );
  }
}
