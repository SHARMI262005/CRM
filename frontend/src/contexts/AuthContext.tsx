import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
}

interface AuthContextType {
  token: string | null;
  user: User | null;
  login: (token: string) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({ 
  token: null, 
  user: null, 
  login: async () => ({} as User), 
  logout: () => {} 
});

const initialToken = localStorage.getItem('token');
if (initialToken) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${initialToken}`;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(initialToken);
  const [user, setUser] = useState<User | null>(null);

  const fetchUser = async (tokenString: string): Promise<User> => {
    try {
      axios.defaults.headers.common['Authorization'] = `Bearer ${tokenString}`;
      const res = await axios.get('http://127.0.0.1:8000/api/v1/users/me/');
      setUser(res.data);
      return res.data;
    } catch (err) {
      console.error("Failed to fetch user profile", err);
      throw err;
    }
  };

  const login = async (newToken: string) => {
    localStorage.setItem('token', newToken);
    const fetchedUser = await fetchUser(newToken);
    setToken(newToken);
    return fetchedUser;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  };

  useEffect(() => {
    if (token && !user) {
      fetchUser(token).catch(() => logout());
    }

    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          console.warn('Token expired or invalid. Auto-logging out.');
          logout();
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [token]);

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
