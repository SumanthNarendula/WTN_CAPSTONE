import { useCallback, useState } from 'react';
import UseRefDemo from './components/UseRefDemo.jsx';
import StudentLifecycleClass from './components/StudentLifecycleClass.jsx';
import StudentLifecycleHooks from './components/StudentLifecycleHooks.jsx';
import './App.css';

function App() {
  const [studentName, setStudentName] = useState('Aarav Sharma');
  const [showClassComp, setShowClassComp] = useState(true);
  const [showHooksComp, setShowHooksComp] = useState(true);
  const [logs, setLogs] = useState([]);

  const addLog = useCallback((source, message) => {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
    setLogs((prev) => [
      { id: `${Date.now()}-${Math.random()}`, timestamp, source, message },
      ...prev.slice(0, 49),
    ]);
  }, []);

  function getSourceClass(source) {
    if (source === 'CLASS') return 'log-source-class';
    if (source === 'HOOKS') return 'log-source-hooks';
    if (source === 'REF') return 'log-source-ref';
    return 'log-source-system';
  }

  return (
    <div className="container">
      <header className="hero">
        <span className="hero-badge">Exercise 05 - React.js</span>
        <h1>Hooks &amp; Component Lifecycle Explorer</h1>
        <p>
          Compare <code>constructor</code>, <code>componentDidMount</code>,{' '}
          <code>componentDidUpdate</code>, and <code>componentWillUnmount</code>{' '}
          side-by-side with <code>useEffect</code> and <code>useRef</code> using
          a live event console.
        </p>
      </header>

      <UseRefDemo
        studentName={studentName}
        onStudentNameChange={setStudentName}
        onLog={addLog}
      />

      <div className="controls-bar">
        <strong>Mount / Unmount Controls:</strong>
        <button
          type="button"
          className={`btn ${showClassComp ? 'btn-danger' : 'btn-amber'}`}
          onClick={() => {
            setShowClassComp((prev) => !prev);
            addLog(
              'SYSTEM',
              showClassComp
                ? 'Unmounting StudentLifecycleClass...'
                : 'Mounting StudentLifecycleClass...'
            );
          }}
        >
          {showClassComp ? 'Unmount Class Component' : 'Mount Class Component'}
        </button>

        <button
          type="button"
          className={`btn ${showHooksComp ? 'btn-danger' : 'btn-primary'}`}
          onClick={() => {
            setShowHooksComp((prev) => !prev);
            addLog(
              'SYSTEM',
              showHooksComp
                ? 'Unmounting StudentLifecycleHooks...'
                : 'Mounting StudentLifecycleHooks...'
            );
          }}
        >
          {showHooksComp ? 'Unmount Hooks Component' : 'Mount Hooks Component'}
        </button>
      </div>

      <div className="grid-2">
        {showClassComp ? (
          <StudentLifecycleClass studentName={studentName} onLog={addLog} />
        ) : (
          <div className="unmounted-note">
            <h3>StudentLifecycleClass is Unmounted</h3>
            <p>Click "Mount Class Component" above to recreate it.</p>
          </div>
        )}

        {showHooksComp ? (
          <StudentLifecycleHooks studentName={studentName} onLog={addLog} />
        ) : (
          <div className="unmounted-note">
            <h3>StudentLifecycleHooks is Unmounted</h3>
            <p>Click "Mount Hooks Component" above to recreate it.</p>
          </div>
        )}
      </div>

      <section className="console-panel" aria-label="Live lifecycle event log">
        <div className="console-header">
          <strong>Live Lifecycle Event Console ({logs.length} events)</strong>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '0.32rem 0.75rem', fontSize: '0.8rem' }}
            onClick={() => setLogs([])}
          >
            Clear Log
          </button>
        </div>
        <div className="console-body">
          {logs.length === 0 ? (
            <p style={{ color: '#94a3b8' }}>
              No events yet. Click +5 Marks, edit the name, or unmount a
              component to observe lifecycle events.
            </p>
          ) : (
            logs.map((entry) => (
              <div key={entry.id} className="log-entry">
                <span className="log-time">[{entry.timestamp}]</span>
                <span className={getSourceClass(entry.source)}>
                  {entry.source}
                </span>
                <span>{entry.message}</span>
              </div>
            ))
          )}
        </div>
      </section>

      <footer className="footer">
        WTN Full-Stack Practice &bull; Exercise 05: Hooks &amp; Lifecycle
      </footer>
    </div>
  );
}

export default App;
