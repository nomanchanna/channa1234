import { createContext, useContext, useEffect, useState } from 'react';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() =>
    localStorage.getItem('stayfinder_token')
  );
  const [loading, setLoading] = useState(true);

  // Restore login session when the app loads or refreshes
  useEffect(() => {
    async function loadUser() {
      const savedToken = localStorage.getItem('stayfinder_token');
      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const data = await getCurrentUser();
        setUser(data.user);
        setToken(savedToken);
      } catch (error) {
        // Token is invalid or expired — clear it cleanly
        localStorage.removeItem('stayfinder_token');
        setUser(null);
        setToken(null);
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  async function register(formData) {
    const data = await registerUser(formData);
    localStorage.setItem('stayfinder_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function login(credentials) {
    const data = await loginUser(credentials);
    localStorage.setItem('stayfinder_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    try {
      await logoutUser();
    } catch (error) {
      // Even if the server call fails, still clear local token
    }
    localStorage.removeItem('stayfinder_token');
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, token, loading, register, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
