import { Link } from 'react-router-dom';
import { courses } from '../data/portalData.js';

function DashboardEnrolledCourses() {
  return (
    <div>
      <h2>Enrolled Courses</h2>
      <p className="muted">Route: <code>/dashboard/enrolled-courses</code></p>
      <table className="data-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Course Title</th>
            <th>Instructor</th>
            <th>Credits</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((course) => (
            <tr key={course.courseId}>
              <td><strong>{course.courseId}</strong></td>
              <td>{course.title}</td>
              <td>{course.instructor}</td>
              <td>{course.credits}</td>
              <td>
                <Link to={`/courses/${course.courseId}`}>Open →</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DashboardEnrolledCourses;
