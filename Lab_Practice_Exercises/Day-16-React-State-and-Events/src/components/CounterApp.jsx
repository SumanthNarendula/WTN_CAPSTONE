import { useState } from 'react';

function CounterApp() {
  const [count, setCount] = useState(0);
  const [step, setStep] = useState(1);
  const [history, setHistory] = useState([0]);

  function updateCount(nextValue) {
    setCount(nextValue);
    setHistory((prev) => [nextValue, ...prev].slice(0, 8));
  }

  function handleIncrement() {
    updateCount(count + step);
  }

  function handleDecrement() {
    updateCount(count - step);
  }

  function handleReset() {
    setCount(0);
    setHistory([0]);
  }

  function handleStepChange(event) {
    const parsed = Number(event.target.value);
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 100) {
      setStep(parsed);
    }
  }

  const signLabel =
    count > 0 ? 'Positive' : count < 0 ? 'Negative' : 'Zero (Neutral)';

  return (
    <section className="panel">
      <h2>Counter Application</h2>
      <p className="panel-subtitle">
        Demonstrates <code>useState</code>, functional updates, and{' '}
        <code>onClick</code> / <code>onChange</code> event handlers.
      </p>

      <div className="counter-display">
        <div className="counter-number">{count}</div>
        <p className="counter-meta">
          Status: <strong>{signLabel}</strong> &bull; Parity:{' '}
          <strong>{count % 2 === 0 ? 'Even' : 'Odd'}</strong> &bull; Step:{' '}
          <strong>{step}</strong>
        </p>
      </div>

      <div className="step-row">
        <label htmlFor="step-input">
          <strong>Step Size (1–100):</strong>
        </label>
        <input
          id="step-input"
          type="number"
          min="1"
          max="100"
          className="input"
          style={{ width: '110px' }}
          value={step}
          onChange={handleStepChange}
        />
      </div>

      <div className="counter-controls">
        <button type="button" className="btn btn-danger" onClick={handleDecrement}>
          − Decrement ({step})
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          Reset to 0
        </button>
        <button type="button" className="btn btn-success" onClick={handleIncrement}>
          + Increment ({step})
        </button>
      </div>

      <div className="history-box">
        <strong>Recent Values (latest first):</strong>
        <div className="history-list">
          {history.map((val, idx) => (
            <span key={`${val}-${idx}`} className="history-chip">
              {val}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CounterApp;
