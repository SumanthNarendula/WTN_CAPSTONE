function About() {
  return (
    <div className="card">
      <h1>About This Application</h1>
      <p className="muted" style={{ marginTop: '0.5rem', marginBottom: '1rem' }}>
        Exercise 08 demonstrates client-side single-page application (SPA)
        routing in React using <code>react-router-dom</code> v6.
      </p>
      <table className="data-table">
        <thead>
          <tr>
            <th>Route Pattern</th>
            <th>Component</th>
            <th>Access</th>
          </tr>
        </thead>
        <tbody>
          <tr><td><code>/</code></td><td>Home</td><td>Public</td></tr>
          <tr><td><code>/students</code></td><td>Students</td><td>Public</td></tr>
          <tr><td><code>/students/:id</code></td><td>StudentDetail (Dynamic)</td><td>Public</td></tr>
          <tr><td><code>/courses</code></td><td>Courses</td><td>Public</td></tr>
          <tr><td><code>/courses/:courseId</code></td><td>CourseDetail (Dynamic)</td><td>Public</td></tr>
          <tr><td><code>/about</code></td><td>About</td><td>Public</td></tr>
          <tr><td><code>/login</code></td><td>Login</td><td>Public</td></tr>
          <tr><td><code>/dashboard/profile</code></td><td>DashboardProfile (Nested)</td><td>Protected</td></tr>
          <tr><td><code>/dashboard/enrolled-courses</code></td><td>EnrolledCourses (Nested)</td><td>Protected</td></tr>
          <tr><td><code>/dashboard/marks</code></td><td>DashboardMarks (Nested)</td><td>Protected</td></tr>
          <tr><td><code>*</code></td><td>NotFound (404)</td><td>Public</td></tr>
        </tbody>
      </table>
    </div>
  );
}

export default About;
