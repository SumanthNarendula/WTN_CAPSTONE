import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Students from './pages/Students.jsx';
import StudentDetail from './pages/StudentDetail.jsx';
import Courses from './pages/Courses.jsx';
import CourseDetail from './pages/CourseDetail.jsx';
import About from './pages/About.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import DashboardProfile from './pages/DashboardProfile.jsx';
import DashboardEnrolledCourses from './pages/DashboardEnrolledCourses.jsx';
import DashboardMarks from './pages/DashboardMarks.jsx';
import NotFound from './pages/NotFound.jsx';
import './App.css';

function App() {
  return (
    <div className="app-shell">
      <Navbar />

      <main className="main-area">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/students" element={<Students />} />
          <Route path="/students/:id" element={<StudentDetail />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:courseId" element={<CourseDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />

          {/* Protected & Nested Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="profile" replace />} />
            <Route path="profile" element={<DashboardProfile />} />
            <Route path="enrolled-courses" element={<DashboardEnrolledCourses />} />
            <Route path="marks" element={<DashboardMarks />} />
          </Route>

          {/* 404 Catch-All Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="footer">
        WTN Full-Stack Practice &bull; Exercise 08: React Router v6
      </footer>
    </div>
  );
}

export default App;
