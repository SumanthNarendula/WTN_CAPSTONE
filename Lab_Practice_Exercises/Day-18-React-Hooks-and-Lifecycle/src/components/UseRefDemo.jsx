import { useEffect, useRef, useState } from 'react';

function UseRefDemo({ studentName, onStudentNameChange, onLog }) {
  const inputRef = useRef(null);
  const renderCountRef = useRef(1);
  const prevNameRef = useRef(studentName);
  const [focusMessage, setFocusMessage] = useState('Input auto-focused on mount.');

  renderCountRef.current += 1;

  // Auto-focus on mount
  useEffect(() => {
    inputRef.current?.focus();
    onLog('REF', 'Auto-focused student name input via inputRef.current.focus()');
  }, [onLog]);

  // Track previous value after every update
  useEffect(() => {
    prevNameRef.current = studentName;
  }, [studentName]);

  function handleFocusAndSelect() {
    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
      setFocusMessage('Focused & selected input text via DOM ref!');
      onLog('REF', 'Focused and selected input text programmatically');
    }
  }

  return (
    <section className="card" style={{ marginBottom: '1.5rem' }}>
      <div className="card-head">
        <h2>useRef Demo: DOM Auto-Focus &amp; Previous Value Tracking</h2>
        <span className="badge badge-ref">useRef Hook</span>
      </div>

      <p style={{ fontSize: '0.88rem', color: 'var(--muted)', marginBottom: '0.9rem' }}>
        Updating this student name updates the prop passed to both lifecycle
        components below and triggers their update lifecycle methods/effects.
      </p>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '240px' }}>
          <input
            ref={inputRef}
            type="text"
            className="input"
            value={studentName}
            onChange={(event) => onStudentNameChange(event.target.value)}
            placeholder="Type student name..."
          />
        </div>
        <button type="button" className="btn btn-purple" onClick={handleFocusAndSelect}>
          Focus &amp; Select Input
        </button>
      </div>

      <div className="stat-row">
        <div className="stat-box">
          <div className="stat-value" style={{ fontSize: '1.05rem', color: '#6d28d9' }}>
            {studentName || '(empty)'}
          </div>
          <div className="stat-label">Current Name</div>
        </div>
        <div className="stat-box">
          <div className="stat-value" style={{ fontSize: '1.05rem', color: '#6d28d9' }}>
            {prevNameRef.current || '(empty)'}
          </div>
          <div className="stat-label">Previous Value (useRef)</div>
        </div>
        <div className="stat-box">
          <div className="stat-value" style={{ fontSize: '1.25rem', color: '#6d28d9' }}>
            {renderCountRef.current}
          </div>
          <div className="stat-label">Render Count (useRef)</div>
        </div>
      </div>

      <p style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{focusMessage}</p>
    </section>
  );
}

export default UseRefDemo;
