import { Link, useParams } from 'react-router-dom';
import { courses } from '../data/portalData.js';

function CourseDetail() {
  const { courseId } = useParams();
  const course = courses.find(
    (item) => item.courseId.toLowerCase() === String(courseId).toLowerCase()
  );

  if (!course) {
    return (
      <div className="card">
        <h2>Course Not Found</h2>
        <p className="muted" style={{ margin: '0.75rem 0 1rem' }}>
          Could not find course code <code>{courseId}</code>.
        </p>
        <Link to="/courses" className="btn btn-secondary">
          ← Back to Courses
        </Link>
      </div>
    );
  }

  return (
    <div className="card">
      <p className="muted" style={{ marginBottom: '0.5rem' }}>
        Dynamic Route: <code>/courses/{course.courseId}</code>
      </p>
      <span className="badge" style={{ marginBottom: '0.75rem' }}>
        {course.courseId}
      </span>
      <h1>{course.title}</h1>
      <p className="muted" style={{ margin: '0.5rem 0 1rem' }}>
        {course.description}
      </p>
      <table className="data-table" style={{ marginBottom: '1.25rem' }}>
        <tbody>
          <tr>
            <th>Instructor</th>
            <td>{course.instructor}</td>
          </tr>
          <tr>
            <th>Credits</th>
            <td>{course.credits}</td>
          </tr>
          <tr>
            <th>Duration</th>
            <td>{course.duration}</td>
          </tr>
        </tbody>
      </table>
      <Link to="/courses" className="btn btn-secondary">
        ← Back to Course Catalog
      </Link>
    </div>
  );
}

export default CourseDetail;
