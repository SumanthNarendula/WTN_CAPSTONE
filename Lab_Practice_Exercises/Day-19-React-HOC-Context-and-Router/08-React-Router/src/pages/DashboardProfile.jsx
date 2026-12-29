import { useAuth } from '../context/AuthContext.jsx';

function DashboardProfile() {
  const { user } = useAuth();
  return (
    <div>
      <h2>My Profile</h2>
      <p className="muted">Route: <code>/dashboard/profile</code></p>
      <table className="data-table">
        <tbody>
          <tr><th>Name</th><td>{user.name}</td></tr>
          <tr><th>Email</th><td>{user.email}</td></tr>
          <tr><th>Roll Number</th><td>{user.rollNumber}</td></tr>
          <tr><th>Department</th><td>{user.department}</td></tr>
          <tr><th>Semester</th><td>Semester {user.semester}</td></tr>
          <tr><th>Role</th><td>{user.role}</td></tr>
        </tbody>
      </table>
    </div>
  );
}

export default DashboardProfile;
