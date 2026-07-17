import { createContext, useContext, useState, useEffect } from 'react';
import { login, logout, getProfile, register } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      try {
        const response = await getProfile();
        setUser(response.data.user);
        setIsAuthenticated(true);
      } catch (error) {
        localStorage.removeItem('accessToken');
        setIsAuthenticated(false);
      }
    }
    setLoading(false);
  };

  const loginUser = async (email, password) => {
    const response = await login(email, password);
    const { user, accessToken } = response?.data ?? {};

    if (!user || !accessToken) {
      throw new Error('Invalid login response from server');
    }

    localStorage.setItem('accessToken', accessToken);
    setUser(user);
    setIsAuthenticated(true);

    return response;
  };

  const registerUser = async (name, email, password) => {
    const response = await register(name, email, password);
    const { user, accessToken } = response?.data ?? {};

    if (!user || !accessToken) {
      throw new Error('Invalid registration response from server');
    }

    localStorage.setItem('accessToken', accessToken);
    setUser(user);
    setIsAuthenticated(true);

    return response;
  };

  const logoutUser = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('accessToken');
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    loginUser,
    registerUser,
    logoutUser,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
