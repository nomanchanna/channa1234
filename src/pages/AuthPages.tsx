import { useState, type FormEvent } from 'react';
import { loginAccount, registerAccount } from '../data/store';
import type { RouteState, SafeUser, UserRole } from '../types';

interface AuthPageProps {
  onAuthSuccess: (user: SafeUser) => void;
  onNavigate: (next: RouteState) => void;
}

export function LoginPage({ onAuthSuccess, onNavigate }: AuthPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const user = loginAccount(email, password);
      onAuthSuccess(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    }
  }

  function quickLogin(targetEmail: string) {
    setError('');
    try {
      const user = loginAccount(targetEmail, 'password123');
      onAuthSuccess(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    }
  }

  return (
    <div className="sf-auth-wrap">
      <div className="sf-auth-card">
        <h1>Log in to StayFinder</h1>
        <p className="sf-muted" style={{ marginBottom: '20px' }}>
          Welcome back! Enter your details below.
        </p>

        {error && <div className="sf-alert sf-alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="sf-form">
          <div className="sf-field">
            <label htmlFor="pv-login-email">Email</label>
            <input
              id="pv-login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="sf-field">
            <label htmlFor="pv-login-password">Password</label>
            <input
              id="pv-login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="sf-btn sf-btn-primary sf-btn-block">
            Log in
          </button>
        </form>

        <div className="sf-quick-accounts">
          <p>Quick try accounts:</p>
          <div className="sf-actions">
            <button
              type="button"
              className="sf-btn sf-btn-outline sf-btn-sm"
              onClick={() => quickLogin('guest@stayfinder.com')}
            >
              Try as Guest
            </button>
            <button
              type="button"
              className="sf-btn sf-btn-outline sf-btn-sm"
              onClick={() => quickLogin('host@stayfinder.com')}
            >
              Try as Host
            </button>
          </div>
        </div>

        <p className="sf-auth-footer">
          Don&apos;t have an account?{' '}
          <button
            type="button"
            className="sf-link-btn"
            onClick={() => onNavigate({ page: 'register' })}
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage({ onAuthSuccess, onNavigate }: AuthPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const [profileImage, setProfileImage] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const user = registerAccount({
        name,
        email,
        password,
        role,
        profileImage,
      });
      onAuthSuccess(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    }
  }

  return (
    <div className="sf-auth-wrap">
      <div className="sf-auth-card">
        <h1>Create an account</h1>
        <p className="sf-muted" style={{ marginBottom: '20px' }}>
          Join StayFinder as a guest or list your property as a host.
        </p>

        {error && <div className="sf-alert sf-alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="sf-form">
          <div className="sf-field">
            <label htmlFor="pv-reg-name">Full Name</label>
            <input
              id="pv-reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              required
            />
          </div>

          <div className="sf-field">
            <label htmlFor="pv-reg-email">Email</label>
            <input
              id="pv-reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="sf-field">
            <label htmlFor="pv-reg-password">Password</label>
            <input
              id="pv-reg-password"
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              required
            />
          </div>

          <div className="sf-field">
            <label htmlFor="pv-reg-role">Account Type</label>
            <select
              id="pv-reg-role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
            >
              <option value="user">Guest (Browse & Book Stays)</option>
              <option value="host">Host (List & Manage Properties)</option>
            </select>
          </div>

          <div className="sf-field">
            <label htmlFor="pv-reg-img">Profile Image URL (optional)</label>
            <input
              id="pv-reg-img"
              type="url"
              value={profileImage}
              onChange={(e) => setProfileImage(e.target.value)}
              placeholder="https://example.com/photo.jpg"
            />
          </div>

          <button type="submit" className="sf-btn sf-btn-primary sf-btn-block">
            Sign up
          </button>
        </form>

        <p className="sf-auth-footer">
          Already have an account?{' '}
          <button
            type="button"
            className="sf-link-btn"
            onClick={() => onNavigate({ page: 'login' })}
          >
            Log in
          </button>
        </p>
      </div>
    </div>
  );
}
