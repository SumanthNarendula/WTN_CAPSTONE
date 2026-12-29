import { useState } from 'react';

const SUBJECTS = [
  { key: 'webTech', label: 'Web Technologies' },
  { key: 'dbms', label: 'Database Management Systems' },
  { key: 'os', label: 'Operating Systems' },
  { key: 'cn', label: 'Computer Networks' },
  { key: 'dsa', label: 'Data Structures & Algorithms' },
];

const INITIAL_MARKS = {
  webTech: '88',
  dbms: '82',
  os: '76',
  cn: '79',
  dsa: '91',
};

function computeGrade(percentage, allPassed) {
  if (!allPassed) return 'F';
  if (percentage >= 90) return 'O';
  if (percentage >= 80) return 'A+';
  if (percentage >= 70) return 'A';
  if (percentage >= 60) return 'B+';
  if (percentage >= 50) return 'B';
  return 'C';
}

function MarksCalculator() {
  const [marks, setMarks] = useState(INITIAL_MARKS);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  function handleMarkChange(subjectKey, value) {
    setMarks((prev) => ({
      ...prev,
      [subjectKey]: value,
    }));
    setError('');
  }

  function handleCalculate(event) {
    event.preventDefault();

    const numericValues = [];
    for (const subject of SUBJECTS) {
      const raw = marks[subject.key];
      if (raw === '' || Number.isNaN(Number(raw))) {
        setError(`Please enter valid numeric marks for ${subject.label}.`);
        setResult(null);
        return;
      }
      const value = Number(raw);
      if (value < 0 || value > 100) {
        setError(`${subject.label} marks must be between 0 and 100.`);
        setResult(null);
        return;
      }
      numericValues.push(value);
    }

    const total = numericValues.reduce((sum, score) => sum + score, 0);
    const average = total / SUBJECTS.length;
    const percentage = (total / (SUBJECTS.length * 100)) * 100;
    const allPassed = numericValues.every((score) => score >= 40);
    const grade = computeGrade(percentage, allPassed);

    setError('');
    setResult({
      total,
      average: average.toFixed(2),
      percentage: percentage.toFixed(2),
      grade,
      status: allPassed ? 'PASS' : 'FAIL',
      failedSubjects: SUBJECTS.filter(
        (_, idx) => numericValues[idx] < 40
      ).map((s) => s.label),
    });
  }

  function handleClear() {
    setMarks({
      webTech: '',
      dbms: '',
      os: '',
      cn: '',
      dsa: '',
    });
    setResult(null);
    setError('');
  }

  return (
    <section className="panel">
      <h2>Marks Calculator (5 Subjects)</h2>
      <p className="panel-subtitle">
        Uses <code>onSubmit</code> and <code>onChange</code> events to compute
        total, average, percentage, grade, and PASS/FAIL status (minimum 40 per
        subject to pass).
      </p>

      <div className="marks-layout">
        <form className="form-grid" onSubmit={handleCalculate}>
          {SUBJECTS.map((subject) => (
            <div key={subject.key} className="field">
              <label htmlFor={subject.key}>{subject.label} (0–100)</label>
              <input
                id={subject.key}
                type="number"
                className="input"
                placeholder="Enter marks"
                value={marks[subject.key]}
                onChange={(event) =>
                  handleMarkChange(subject.key, event.target.value)
                }
              />
            </div>
          ))}

          {error && <p className="error-text">{error}</p>}

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Calculate Result
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleClear}
            >
              Clear
            </button>
          </div>
        </form>

        <div className="result-card">
          <h3>Calculated Summary</h3>
          {result ? (
            <>
              <div className="result-metrics">
                <div className="metric-box">
                  <div className="metric-value">{result.total} / 500</div>
                  <div className="metric-label">Total Marks</div>
                </div>
                <div className="metric-box">
                  <div className="metric-value">{result.average}</div>
                  <div className="metric-label">Average</div>
                </div>
                <div className="metric-box">
                  <div className="metric-value">{result.percentage}%</div>
                  <div className="metric-label">Percentage</div>
                </div>
                <div className="metric-box">
                  <div className="metric-value">{result.grade}</div>
                  <div className="metric-label">Grade</div>
                </div>
              </div>
              <p>
                Final Result:{' '}
                <span
                  className={`status-pill ${
                    result.status === 'PASS' ? 'pill-pass' : 'pill-fail'
                  }`}
                >
                  {result.status}
                </span>
              </p>
              {result.failedSubjects.length > 0 && (
                <p className="error-text">
                  Below pass threshold (40) in:{' '}
                  {result.failedSubjects.join(', ')}
                </p>
              )}
            </>
          ) : (
            <p style={{ color: 'var(--muted)' }}>
              Enter marks for all 5 subjects and click{' '}
              <strong>Calculate Result</strong> to view the grade summary.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default MarksCalculator;
