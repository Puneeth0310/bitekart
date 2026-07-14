import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  withCredentials: true, // Crucial for sending and receiving HTTP-only session cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor to handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Standard response errors (unauthorized, not found, etc.)
    const message = error.response?.data?.message || 'Something went wrong';
    
    if (error.response?.status === 401) {
      // Clean up session if unauthorized (e.g. redirect to login or clear auth state)
      // This will be handled by the redux auth store listener if needed
    }
    
    return Promise.reject({
      status: error.response?.status,
      message,
      errors: error.response?.data?.errors || null,
      originalError: error,
    });
  }
);

export default api;
