import { useState } from 'react';
import Navbar from './components/Navbar';
import { getSessionUser, logoutAccount } from './data/store';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import HomePage from './pages/HomePage';
import HostDashboardPage from './pages/HostDashboardPage';
import MyBookingsPage from './pages/MyBookingsPage';
import PropertyDetailsPage from './pages/PropertyDetailsPage';
import type { RouteState, SafeUser } from './types';

export default function App() {
  const [user, setUser] = useState<SafeUser | null>(() => getSessionUser());
  const [route, setRoute] = useState<RouteState>({ page: 'home' });

  function handleNavigate(next: RouteState) {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleAuthSuccess(authenticatedUser: SafeUser) {
    setUser(authenticatedUser);
    handleNavigate(
      authenticatedUser.role === 'host' ? { page: 'host' } : { page: 'home' }
    );
  }

  function handleLogout() {
    logoutAccount();
    setUser(null);
    handleNavigate({ page: 'home' });
  }

  return (
    <div>
      <Navbar
        user={user}
        route={route}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />

      <main>
        {route.page === 'home' && <HomePage onNavigate={handleNavigate} />}
        {route.page === 'property' && (
          <PropertyDetailsPage
            propertyId={route.propertyId}
            user={user}
            onNavigate={handleNavigate}
          />
        )}
        {route.page === 'login' && (
          <LoginPage
            onAuthSuccess={handleAuthSuccess}
            onNavigate={handleNavigate}
          />
        )}
        {route.page === 'register' && (
          <RegisterPage
            onAuthSuccess={handleAuthSuccess}
            onNavigate={handleNavigate}
          />
        )}
        {route.page === 'my-bookings' && (
          <MyBookingsPage user={user} onNavigate={handleNavigate} />
        )}
        {route.page === 'host' && (
          <HostDashboardPage user={user} onNavigate={handleNavigate} />
        )}
      </main>
    </div>
  );
}
