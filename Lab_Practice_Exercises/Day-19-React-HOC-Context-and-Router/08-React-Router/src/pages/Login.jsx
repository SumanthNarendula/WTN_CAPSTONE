import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function Login() {
  const [name, setName] = useState('Aarav Sharma');
  const [email, setEmail] = useState('aarav.sharma@college.edu');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from?.pathname || '/dashboard/profile';

  function handleSubmit(event) {
    event.preventDefault();
    login(name, email);
    navigate(redirectTo, { replace: true });
  }

  return (
    <div className="card" style={{ maxWidth: '460px', margin: '1rem auto' }}>
      <h1>Student Login</h1>
      <p className="muted" style={{ margin: '0.4rem 0 1.25rem' }}>
        {location.state?.from
          ? `Please sign in to access "${location.state.from.pathname}".`
          : 'Sign in using AuthContext to unlock the protected /dashboard routes.'}
      </p>

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="login-name">Full Name</label>
          <input
            id="login-name"
            type="text"
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="login-email">College Email</label>
          <input
            id="login-email"
            type="email"
            className="input"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
          Sign In &amp; Continue
        </button>
      </form>
    </div>
  );
}

export default Login;
