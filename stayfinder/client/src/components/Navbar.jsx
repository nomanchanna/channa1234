import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          StayFinder
        </Link>

        <nav className="nav-links">
          <Link to="/" className="nav-link">
            Explore
          </Link>

          {user && user.role === 'user' && (
            <Link to="/my-bookings" className="nav-link">
              My Bookings
            </Link>
          )}

          {user && user.role === 'host' && (
            <>
              <Link to="/host" className="nav-link">
                Host Dashboard
              </Link>
              <Link to="/my-bookings" className="nav-link">
                My Bookings
              </Link>
            </>
          )}

          {!user ? (
            <>
              <Link to="/login" className="nav-link">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign up
              </Link>
            </>
          ) : (
            <div className="nav-user">
              <span className="user-greeting">
                {user.name} <span className="role-label">({user.role})</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-outline btn-sm"
              >
                Log out
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
