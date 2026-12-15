import { Component } from 'react';
export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="container" style={{ padding: '96px 0' }} role="alert">
        <h1>Something went wrong</h1><p className="lead">The page hit an unexpected problem. Your saved data is safe.</p>
        <p style={{ marginTop: 24 }}><a className="btn btn--primary" href="/">Back to the home page</a></p>
      </div>
    );
  }
}
