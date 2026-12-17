import { Component } from 'react'
export default class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) { return { error } }
  componentDidCatch(error, info) { console.error('ErrorBoundary caught:', error.message, info.componentStack) }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="fallback" role="alert">
        This widget crashed: {this.state.error.message}{' '}
        <button onClick={() => this.setState({ error: null })}>Reset</button>
      </div>
    )
  }
}