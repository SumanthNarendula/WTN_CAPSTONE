import { Component } from 'react';

class StudentLifecycleClass extends Component {
  constructor(props) {
    super(props);
    this.state = {
      marks: 75,
      secondsAlive: 0,
    };
    this.timerId = null;
    this.props.onLog('CLASS', 'constructor() — Initialized state (marks = 75)');
  }

  componentDidMount() {
    this.props.onLog(
      'CLASS',
      'componentDidMount() — Mounted into DOM; starting 1s timer'
    );
    this.timerId = setInterval(() => {
      this.setState((prev) => ({ secondsAlive: prev.secondsAlive + 1 }));
    }, 1000);
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevState.marks !== this.state.marks) {
      this.props.onLog(
        'CLASS',
        `componentDidUpdate() — marks changed ${prevState.marks} → ${this.state.marks}`
      );
    }
    if (prevProps.studentName !== this.props.studentName) {
      this.props.onLog(
        'CLASS',
        `componentDidUpdate() — prop studentName changed "${prevProps.studentName}" → "${this.props.studentName}"`
      );
    }
  }

  componentWillUnmount() {
    clearInterval(this.timerId);
    this.props.onLog(
      'CLASS',
      'componentWillUnmount() — Cleared interval timer & cleaning up'
    );
  }

  handleIncrease = () => {
    this.setState((prev) => ({ marks: Math.min(100, prev.marks + 5) }));
  };

  handleDecrease = () => {
    this.setState((prev) => ({ marks: Math.max(0, prev.marks - 5) }));
  };

  render() {
    const { studentName } = this.props;
    const { marks, secondsAlive } = this.state;

    return (
      <div className="card">
        <div className="card-head">
          <h2>StudentLifecycleClass</h2>
          <span className="badge badge-class">Class Component</span>
        </div>

        <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
          Student: <strong>{studentName}</strong> — uses{' '}
          <code>constructor</code>, <code>componentDidMount</code>,{' '}
          <code>componentDidUpdate</code>, and <code>componentWillUnmount</code>.
        </p>

        <div className="stat-row">
          <div className="stat-box">
            <div className="stat-value" style={{ color: '#b45309' }}>
              {marks}
            </div>
            <div className="stat-label">Marks</div>
          </div>
          <div className="stat-box">
            <div className="stat-value" style={{ color: '#b45309' }}>
              {secondsAlive}s
            </div>
            <div className="stat-label">Active Timer</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-amber" onClick={this.handleIncrease}>
            +5 Marks
          </button>
          <button type="button" className="btn btn-secondary" onClick={this.handleDecrease}>
            −5 Marks
          </button>
        </div>
      </div>
    );
  }
}

export default StudentLifecycleClass;
