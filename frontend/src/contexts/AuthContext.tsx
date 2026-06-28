import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, LoginInput, RegisterInput } from '@expense-tracker/shared';
import { api } from '../services/api.js';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (credentials: LoginInput) => Promise<void>;
  register: (data: RegisterInput) => Promise<void>;
  loginDemo: () => Promise<void>;
  logout: () => void;
  updateUser: (updatedUser: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSession = async () => {
      const cachedToken = localStorage.getItem('token');
      const cachedUser = localStorage.getItem('user');

      if (cachedToken && cachedUser) {
        setToken(cachedToken);
        setUser(JSON.parse(cachedUser));
        
        // Background verify profile sync
        try {
          const res = await api.get('/users/me');
          if (res.data.success) {
            setUser(res.data.data);
            localStorage.setItem('user', JSON.stringify(res.data.data));
          }
        } catch (error) {
          console.error('Failed to sync user profile:', error);
        }
      }
      setLoading(false);
    };

    fetchSession();
  }, []);

  const login = async (credentials: LoginInput) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', credentials);
      if (res.data.success) {
        const { user: loggedUser, token: sessionToken } = res.data.data;
        setToken(sessionToken);
        setUser(loggedUser);
        localStorage.setItem('token', sessionToken);
        localStorage.setItem('user', JSON.stringify(loggedUser));
      }
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: RegisterInput) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/register', data);
      if (res.data.success) {
        const { user: registeredUser, token: sessionToken } = res.data.data;
        setToken(sessionToken);
        setUser(registeredUser);
        localStorage.setItem('token', sessionToken);
        localStorage.setItem('user', JSON.stringify(registeredUser));
      }
    } finally {
      setLoading(false);
    }
  };

  const loginDemo = async () => {
    setLoading(true);
    try {
      const res = await api.post('/auth/demo');
      if (res.data.success) {
        const { user: demoUser, token: sessionToken } = res.data.data;
        setToken(sessionToken);
        setUser(demoUser);
        localStorage.setItem('token', sessionToken);
        localStorage.setItem('user', JSON.stringify(demoUser));
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, loginDemo, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
export default AuthContext;
