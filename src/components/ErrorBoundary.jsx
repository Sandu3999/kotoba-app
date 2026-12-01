import { Component } from "react";
export class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main className="recovery-screen">
        <div className="brand">
          <span>言</span>kotoba
        </div>
        <h1>Let's get you back.</h1>
        <p>
          Screen එක විවෘත කිරීමේ ගැටලුවක් ඇති වුණා. ඔබේ දත්ත මකන්නේ නැතිව නැවත
          load කරන්න.
        </p>
        <button className="primary" onClick={() => location.reload()}>
          Reload app
        </button>
      </main>
    ) : (
      this.props.children
    );
  }
}
