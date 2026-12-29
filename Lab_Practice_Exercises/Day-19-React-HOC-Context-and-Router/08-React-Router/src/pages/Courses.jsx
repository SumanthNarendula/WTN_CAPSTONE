import { Link } from 'react-router-dom';
import { courses } from '../data/portalData.js';

function Courses() {
  return (
    <div>
      <h1>Course Catalog</h1>
      <p className="muted">
        Select a course to navigate to its dynamic route at{' '}
        <code>/courses/:courseId</code>.
      </p>

      <div className="grid-cards">
        {courses.map((course) => (
          <article key={course.courseId} className="item-card">
            <span className="badge">{course.courseId} &bull; {course.credits} Credits</span>
            <h3>{course.title}</h3>
            <p className="muted">Instructor: {course.instructor}</p>
            <p className="muted">{course.description}</p>
            <div style={{ marginTop: '0.6rem' }}>
              <Link to={`/courses/${course.courseId}`} className="btn btn-primary">
                Course Details →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default Courses;
