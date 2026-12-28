import type { RouteState, SafeUser } from '../types';

interface NavbarProps {
  user: SafeUser | null;
  route: RouteState;
  onNavigate: (next: RouteState) => void;
  onLogout: () => void;
}

export default function Navbar({
  user,
  route,
  onNavigate,
  onLogout,
}: NavbarProps) {
  return (
    <header className="sf-navbar">
      <div className="sf-container sf-navbar-inner">
        <button
          type="button"
          className="sf-brand"
          onClick={() => onNavigate({ page: 'home' })}
        >
          StayFinder
        </button>

        <nav className="sf-nav-links">
          <button
            type="button"
            className={`sf-nav-link ${route.page === 'home' ? 'active' : ''}`}
            onClick={() => onNavigate({ page: 'home' })}
          >
            Explore
          </button>

          {user && user.role === 'host' && (
            <button
              type="button"
              className={`sf-nav-link ${route.page === 'host' ? 'active' : ''}`}
              onClick={() => onNavigate({ page: 'host' })}
            >
              Host Dashboard
            </button>
          )}

          {user && user.role === 'user' && (
            <button
              type="button"
              className={`sf-nav-link ${
                route.page === 'my-bookings' ? 'active' : ''
              }`}
              onClick={() => onNavigate({ page: 'my-bookings' })}
            >
              My Bookings
            </button>
          )}

          {!user ? (
            <>
              <button
                type="button"
                className={`sf-nav-link ${
                  route.page === 'login' ? 'active' : ''
                }`}
                onClick={() => onNavigate({ page: 'login' })}
              >
                Log in
              </button>
              <button
                type="button"
                className="sf-btn sf-btn-primary sf-btn-sm"
                onClick={() => onNavigate({ page: 'register' })}
              >
                Sign up
              </button>
            </>
          ) : (
            <div className="sf-nav-user">
              <span className="sf-user-name">
                {user.name} <span className="sf-role">({user.role})</span>
              </span>
              <button
                type="button"
                className="sf-btn sf-btn-outline sf-btn-sm"
                onClick={onLogout}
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
