import { enrolledMarks } from '../data/portalData.js';

function DashboardMarks() {
  const avg = (
    enrolledMarks.reduce((sum, item) => sum + item.total, 0) /
    enrolledMarks.length
  ).toFixed(1);

  return (
    <div>
      <h2>Marks &amp; Grades Summary</h2>
      <p className="muted">
        Route: <code>/dashboard/marks</code> &bull; Semester Average:{' '}
        <strong>{avg}%</strong>
      </p>
      <table className="data-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Subject</th>
            <th>Internal (30)</th>
            <th>External (70)</th>
            <th>Total (100)</th>
            <th>Grade</th>
          </tr>
        </thead>
        <tbody>
          {enrolledMarks.map((row) => (
            <tr key={row.courseId}>
              <td><strong>{row.courseId}</strong></td>
              <td>{row.course}</td>
              <td>{row.internal}</td>
              <td>{row.external}</td>
              <td><strong>{row.total}</strong></td>
              <td><span className="badge">{row.grade}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DashboardMarks;
