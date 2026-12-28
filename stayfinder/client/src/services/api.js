import axios from 'axios';

// Shared Axios instance pointing to our Express backend
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach JWT token (if logged in) to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('stayfinder_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
