import React, { createContext, useContext, useEffect, useState } from 'react';
import apiService from '../services/api.service';

// User roles
const ROLES = {
  ADMIN: 'ADMIN',
  CLIENTE: 'CLIENTE'
};

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
}

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Cargar usuario desde localStorage al iniciar
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');

      if (token && savedUser) {
        try {
          // Opcional: Validar token con el backend aquí si se desea
          // Por ahora confiamos en lo guardado y si falla una petición se hará logout
          setCurrentUser(JSON.parse(savedUser));
        } catch (e) {
          console.error("Error parsing saved user", e);
          logout();
        }
      }
      setLoading(false);
    };

    loadUser();
  }, []);

  // Registrar un nuevo usuario
  const signup = async (nombre, email, password, telefono, direccion, rut, region, comuna, pais) => {
    setError('');
    try {
      const response = await apiService.post('/auth/register', {
        nombre,
        email,
        password,
        telefono,
        direccion,
        rut,
        region,
        comuna,
        pais: pais || 'Chile'
      });

      // La respuesta del registro ya devuelve el token y usuario
      const { token, ...userData } = response;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setCurrentUser(userData);

      return response;
    } catch (err) {
      const errorMessage = err.response?.data || err.message || 'Error al registrarse';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  // Iniciar sesión
  const login = async (email, password) => {
    setError('');
    try {
      const response = await apiService.post('/auth/login', {
        email,
        password
      });

      const { token, ...userData } = response;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setCurrentUser(userData);

      return response;
    } catch (err) {
      const errorMessage = err.response?.data || err.message || 'Error al iniciar sesión';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  // Cerrar sesión
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
  };

  const value = {
    currentUser,
    login,
    signup,
    logout,
    error,
    setError,
    ROLES
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
