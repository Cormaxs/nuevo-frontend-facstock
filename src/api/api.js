import axios from 'axios';

const desarrollo ="https://dev.facstock.com/";//'http://localhost:3000'
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || desarrollo, // Usa variable de entorno https://api.facstock.com
  headers: {
    'Content-Type': 'application/json',
  },
});


/*
// Interceptor para agregar token de autenticación
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para manejar errores globales (ej: 401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirigir a login o refrescar token
    }
    return Promise.reject(error);
  }
);
*/
export default api;