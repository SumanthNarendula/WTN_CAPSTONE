function Header({
  badge = 'WTN Full-Stack Lab',
  title = 'Student Directory',
  subtitle = 'Component Composition & Props Demonstration',
  totalStudents = 0,
  averageMarks = 0,
}) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <div>
          <span className="header-badge">{badge}</span>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        <div className="header-stats">
          <div className="stat-pill">
            <span className="stat-value">{totalStudents}</span>
            <span className="stat-label">Students</span>
          </div>
          <div className="stat-pill">
            <span className="stat-value">{averageMarks}%</span>
            <span className="stat-label">Avg Marks</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
