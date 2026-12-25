import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          FixLog
        </Link>

        {user ? (
          <nav className="nav-links">
            <Link to="/">Lookup</Link>
            <Link to="/errors">Browse</Link>
            <Link to="/top">Top Errors</Link>
            <Link to="/errors/new" className="btn btn-primary btn-sm">
              + New Error
            </Link>
            <span className="nav-user">{user.name}</span>
            <button type="button" onClick={handleLogout} className="btn btn-secondary btn-sm">
              Logout
            </button>
          </nav>
        ) : (
          <nav className="nav-links">
            <Link to="/login">Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              Register
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
