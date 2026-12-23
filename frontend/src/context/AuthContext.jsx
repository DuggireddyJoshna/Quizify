import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

const readStoredItem = (key) => localStorage.getItem(key) || sessionStorage.getItem(key);

const clearStoredAuth = () => {
  localStorage.removeItem('quizify_token');
  localStorage.removeItem('quizify_user');
  sessionStorage.removeItem('quizify_token');
  sessionStorage.removeItem('quizify_user');
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = readStoredItem('quizify_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => readStoredItem('quizify_token') || '');
  const [loading, setLoading] = useState(true);

  const persistAuth = useCallback((newToken, newUser, rememberMe = true) => {
    setToken(newToken);
    setUser(newUser);
    clearStoredAuth();

    if (newToken && newUser) {
      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('quizify_token', newToken);
      storage.setItem('quizify_user', JSON.stringify(newUser));
    }
  }, []);

  useEffect(() => {
    const verifySession = async () => {
      const fromLocal = Boolean(localStorage.getItem('quizify_token'));
      const storedToken = readStoredItem('quizify_token');
      if (!storedToken) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await api.get('/auth/me');
        persistAuth(storedToken, data.user, fromLocal);
      } catch {
        persistAuth('', null);
      } finally {
        setLoading(false);
      }
    };
    verifySession();
  }, [persistAuth]);

  const login = async (email, password, rememberMe = true) => {
    const { data } = await api.post('/auth/login', { email, password });
    persistAuth(data.token, data.user, rememberMe);
    return data.user;
  };

  const googleLogin = async (credential, rememberMe = true) => {
    const { data } = await api.post('/auth/google', { credential });
    persistAuth(data.token, data.user, rememberMe);
    return { user: data.user, isNewUser: Boolean(data.isNewUser) };
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    persistAuth(data.token, data.user, true);
    return data.user;
  };

  const logout = () => {
    persistAuth('', null);
  };

  const refreshUser = (updatedUser) => {
    const fromLocal = Boolean(localStorage.getItem('quizify_token'));
    persistAuth(token, updatedUser, fromLocal);
  };

  const getDashboardPath = (role = user?.role) => {
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'host') return '/host/dashboard';
    return '/student/dashboard';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        googleLogin,
        register,
        logout,
        refreshUser,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
