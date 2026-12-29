import './App.css';

function App() {
  const courseName = 'Web Technologies & Node.js (WTN)';
  const moduleTitle = 'Exercise 01: React.js Setup & JSX Fundamentals';
  const currentYear = new Date().getFullYear();
  const isLabReady = true;
  const studentCount = 4;
  const passThreshold = 50;

  const setupInfo = {
    nodeVersion: 'v22.12.0',
    packageManager: 'npm v10.9.0',
    buildTool: 'Vite 6',
    reactVersion: 'React 18.3',
    entryFile: 'src/main.jsx',
  };

  const jsxTopics = [
    {
      id: 'topic-1',
      name: 'JSX Expressions',
      description: 'Embed JavaScript values, arithmetic, and function calls using curly braces {}.',
      completed: true,
    },
    {
      id: 'topic-2',
      name: 'Conditional Rendering',
      description: 'Render UI dynamically using ternary operators and logical && expressions.',
      completed: true,
    },
    {
      id: 'topic-3',
      name: 'Lists & Keys',
      description: 'Transform arrays into JSX elements using .map() with stable unique key props.',
      completed: true,
    },
    {
      id: 'topic-4',
      name: 'Inline & External CSS',
      description: 'Combine JS style objects with maintainable external stylesheet classes.',
      completed: true,
    },
    {
      id: 'topic-5',
      name: 'Components & Props',
      description: 'Covered next in Exercise 02 with reusable functional components.',
      completed: false,
    },
    {
      id: 'topic-6',
      name: 'Hooks & Routing',
      description: 'Covered later in Exercises 03 through 08.',
      completed: false,
    },
  ];

  const sampleStudents = [
    { id: 101, name: 'Aarav Sharma', department: 'CSE', marks: 91 },
    { id: 102, name: 'Priya Reddy', department: 'ECE', marks: 84 },
    { id: 103, name: 'Rohan Nair', department: 'IT', marks: 46 },
    { id: 104, name: 'Sneha Kulkarni', department: 'CSE', marks: 78 },
  ];

  const averageMarks = (
    sampleStudents.reduce((sum, student) => sum + student.marks, 0) /
    sampleStudents.length
  ).toFixed(1);

  const inlineBannerStyle = {
    backgroundColor: isLabReady ? '#ecfdf5' : '#fef2f2',
    border: isLabReady ? '1px solid #6ee7b7' : '1px solid #fca5a5',
    color: isLabReady ? '#065f46' : '#991b1b',
  };

  const inlineHighlightStyle = {
    fontWeight: 700,
    color: '#4f46e5',
    backgroundColor: '#eef2ff',
    padding: '0.15rem 0.5rem',
    borderRadius: '6px',
  };

  const projectTree = `01-React-Setup/
├── index.html          # Root HTML page with <div id="root">
├── package.json        # Scripts & dependencies (react, react-dom, vite)
├── vite.config.js      # Vite build & dev-server configuration
├── src/
│   ├── main.jsx        # React DOM mount entry point
│   ├── index.css       # Global resets & CSS custom properties
│   ├── App.css         # External component stylesheet
│   └── App.jsx         # Root JSX component
└── README.md           # Documentation & setup guide`;

  return (
    <div className="app-container">
      <header className="hero">
        <span className="hero-badge">{courseName}</span>
        <h1>{moduleTitle}</h1>
        <p>
          Welcome to your first Vite + React application. This page demonstrates
          JSX expressions, conditional rendering, array lists with unique keys,
          and combining inline style objects with external CSS stylesheets.
        </p>
      </header>

      <section className="status-banner" style={inlineBannerStyle}>
        <span>
          {isLabReady
            ? 'Environment Status: Vite + React template is configured and ready for development.'
            : 'Environment Status: Setup incomplete. Please run npm install.'}
        </span>
        <span className={`badge ${isLabReady ? 'badge-success' : 'badge-warning'}`}>
          {isLabReady ? 'Ready' : 'Pending'}
        </span>
      </section>

      <div className="grid">
        <section className="card">
          <h2>1. Environment &amp; Setup Details</h2>
          <ul className="info-list">
            <li>
              <span className="info-label">Node.js Runtime</span>
              <code>{setupInfo.nodeVersion}</code>
            </li>
            <li>
              <span className="info-label">Package Manager</span>
              <code>{setupInfo.packageManager}</code>
            </li>
            <li>
              <span className="info-label">Build Tool</span>
              <code>{setupInfo.buildTool}</code>
            </li>
            <li>
              <span className="info-label">UI Library</span>
              <code>{setupInfo.reactVersion}</code>
            </li>
            <li>
              <span className="info-label">Entry Point</span>
              <code>{setupInfo.entryFile}</code>
            </li>
          </ul>
        </section>

        <section className="card">
          <h2>2. JSX Expressions Demo</h2>
          <ul className="info-list">
            <li>
              <span className="info-label">Arithmetic (12 * 8)</span>
              <span style={inlineHighlightStyle}>{12 * 8}</span>
            </li>
            <li>
              <span className="info-label">Current Year</span>
              <span>{currentYear}</span>
            </li>
            <li>
              <span className="info-label">Sample Student Count</span>
              <span>{studentCount} records</span>
            </li>
            <li>
              <span className="info-label">Computed Average Marks</span>
              <span style={inlineHighlightStyle}>{averageMarks}%</span>
            </li>
            <li>
              <span className="info-label">Inline Styled Greeting</span>
              <span style={{ color: '#059669', fontWeight: 600 }}>
                {'Hello, React Developer!'.toUpperCase()}
              </span>
            </li>
          </ul>
        </section>
      </div>

      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <h2>3. Project Folder Structure</h2>
        <pre className="structure-tree">{projectTree}</pre>
      </section>

      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <h2>4. Lists with Keys &amp; Conditional Badges</h2>
        <ul className="topic-list">
          {jsxTopics.map((topic) => (
            <li key={topic.id} className="topic-item">
              <div className="topic-item-header">
                <span className="topic-name">{topic.name}</span>
                <span
                  className={`badge ${topic.completed ? 'badge-success' : 'badge-warning'}`}
                >
                  {topic.completed ? 'Covered' : 'Upcoming'}
                </span>
              </div>
              <p className="topic-desc">{topic.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>5. Sample Student Snapshot (Pass Threshold: {passThreshold})</h2>
        <div className="table-wrapper">
          <table className="student-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Student Name</th>
                <th>Department</th>
                <th>Marks</th>
                <th>Result (Conditional JSX)</th>
              </tr>
            </thead>
            <tbody>
              {sampleStudents.map((student) => {
                const passed = student.marks >= passThreshold;
                return (
                  <tr key={student.id}>
                    <td>#{student.id}</td>
                    <td>{student.name}</td>
                    <td>{student.department}</td>
                    <td>
                      <strong
                        style={{ color: passed ? '#059669' : '#dc2626' }}
                      >
                        {student.marks} / 100
                      </strong>
                    </td>
                    <td>
                      <span
                        className={`badge ${passed ? 'badge-success' : 'badge-warning'}`}
                      >
                        {passed ? 'PASS' : 'NEEDS IMPROVEMENT'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {sampleStudents.some((s) => s.marks < passThreshold) && (
          <p
            style={{
              marginTop: '0.85rem',
              fontSize: '0.88rem',
              color: '#92400e',
              backgroundColor: '#fef3c7',
              padding: '0.6rem 0.9rem',
              borderRadius: '8px',
            }}
          >
            Conditional alert (`&amp;&amp;`): One or more students scored below{' '}
            {passThreshold} marks and may need extra lab guidance.
          </p>
        )}
      </section>

      <footer className="footer">
        <p>
          WTN Full-Stack Practice &bull; React Exercise 01 &bull; Built with
          Vite &amp; React 18 &bull; &copy; {currentYear}
        </p>
      </footer>
    </div>
  );
}

export default App;
