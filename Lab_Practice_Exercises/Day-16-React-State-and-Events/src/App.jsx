import { useState } from 'react';
import CounterApp from './components/CounterApp.jsx';
import MarksCalculator from './components/MarksCalculator.jsx';
import StudentSearch from './components/StudentSearch.jsx';
import './App.css';

const TABS = [
  { id: 'counter', label: '1. Counter App' },
  { id: 'marks', label: '2. Marks Calculator' },
  { id: 'search', label: '3. Live Student Search' },
];

function App() {
  const [activeTab, setActiveTab] = useState('counter');

  return (
    <div className="app-wrapper">
      <header className="hero">
        <span className="hero-badge">Exercise 03 - React.js</span>
        <h1>State Management &amp; Event Handling</h1>
        <p>
          Interactive demonstrations using <code>useState</code> along with{' '}
          <code>onClick</code>, <code>onChange</code>, and <code>onSubmit</code>{' '}
          events.
        </p>
      </header>

      <nav className="tab-bar" aria-label="Exercise modules">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main>
        {activeTab === 'counter' && <CounterApp />}
        {activeTab === 'marks' && <MarksCalculator />}
        {activeTab === 'search' && <StudentSearch />}
      </main>

      <footer className="footer">
        WTN Full-Stack Practice &bull; Exercise 03: State &amp; Events
      </footer>
    </div>
  );
}

export default App;
