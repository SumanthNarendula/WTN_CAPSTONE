import { useTheme } from './context/ThemeContext.jsx';
import Navbar from './components/Navbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import StudentDashboard from './components/StudentDashboard.jsx';
import './App.css';

function App() {
  const { theme } = useTheme();

  return (
    <div className={`app-shell theme-${theme}`}>
      <Navbar />
      <main className="layout-body">
        <Sidebar />
        <StudentDashboard />
      </main>
      <footer className="footer">
        WTN Full-Stack Practice &bull; Exercise 07: React Context API (No Prop Drilling)
      </footer>
    </div>
  );
}

export default App;
