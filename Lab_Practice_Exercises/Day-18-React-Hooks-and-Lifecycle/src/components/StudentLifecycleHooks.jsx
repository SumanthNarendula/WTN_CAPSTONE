import { useEffect, useRef, useState } from 'react';

function StudentLifecycleHooks({ studentName, onLog }) {
  const [marks, setMarks] = useState(75);
  const [secondsAlive, setSecondsAlive] = useState(0);
  const isFirstMarksRender = useRef(true);
  const isFirstPropRender = useRef(true);
  const prevMarksRef = useRef(marks);

  // Equivalent to componentDidMount + componentWillUnmount
  useEffect(() => {
    onLog('HOOKS', 'useEffect([]) — Mounted; starting 1s interval timer');
    const timerId = setInterval(() => {
      setSecondsAlive((prev) => prev + 1);
    }, 1000);

    return () => {
      clearInterval(timerId);
      onLog('HOOKS', 'useEffect([]) cleanup — Cleared timer on unmount');
    };
  }, [onLog]);

  // Equivalent to componentDidUpdate for `marks` state
  useEffect(() => {
    if (isFirstMarksRender.current) {
      isFirstMarksRender.current = false;
      return;
    }
    onLog(
      'HOOKS',
      `useEffect([marks]) — marks changed ${prevMarksRef.current} → ${marks}`
    );
    prevMarksRef.current = marks;
  }, [marks, onLog]);

  // Equivalent to componentDidUpdate for `studentName` prop
  useEffect(() => {
    if (isFirstPropRender.current) {
      isFirstPropRender.current = false;
      return;
    }
    onLog(
      'HOOKS',
      `useEffect([studentName]) — prop studentName updated to "${studentName}"`
    );
  }, [studentName, onLog]);

  return (
    <div className="card">
      <div className="card-head">
        <h2>StudentLifecycleHooks</h2>
        <span className="badge badge-hook">Functional + useEffect</span>
      </div>

      <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
        Student: <strong>{studentName}</strong> — uses <code>useEffect</code>{' '}
        with empty array (mount/cleanup) and dependency arrays (updates).
      </p>

      <div className="stat-row">
        <div className="stat-box">
          <div className="stat-value" style={{ color: '#0369a1' }}>
            {marks}
          </div>
          <div className="stat-label">Marks</div>
        </div>
        <div className="stat-box">
          <div className="stat-value" style={{ color: '#0369a1' }}>
            {prevMarksRef.current}
          </div>
          <div className="stat-label">Prev Marks (ref)</div>
        </div>
        <div className="stat-box">
          <div className="stat-value" style={{ color: '#0369a1' }}>
            {secondsAlive}s
          </div>
          <div className="stat-label">Active Timer</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setMarks((prev) => Math.min(100, prev + 5))}
        >
          +5 Marks
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setMarks((prev) => Math.max(0, prev - 5))}
        >
          −5 Marks
        </button>
      </div>
    </div>
  );
}

export default StudentLifecycleHooks;
