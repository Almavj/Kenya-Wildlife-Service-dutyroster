import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: string;
  email: string;
  role: 'admin' | 'corporal' | 'ranger' | 'warden' | 'sergeant' | 'driver';
  name: string;
  isActive: boolean;
  mustChangePassword?: boolean;
  isEmergencyAdmin?: boolean;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  requestOTP: (email: string) => Promise<void>;
  verifyOTP: (email: string, otp: string) => Promise<User>;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

// Use Vite proxy in development (relative '/api'), otherwise allow overriding via VITE_API_URL
const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || ((import.meta as any).env?.DEV ? '/api' : 'https://localhost:3001/api');

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('kws_token');
    const storedUser = localStorage.getItem('kws_user');
    
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const requestOTP = async (email: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/request-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to send OTP');
    }
  };

  const verifyOTP = async (email: string, otp: string): Promise<User> => {
    const response = await fetch(`${API_BASE_URL}/verify-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, otp }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Invalid OTP');
    }

    const data = await response.json();
    setUser(data.user);
    setToken(data.token);
    
    localStorage.setItem('kws_token', data.token);
    localStorage.setItem('kws_user', JSON.stringify(data.user));
    
    return data.user;
  };

  const login = async (email: string, password: string): Promise<User> => {
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        // Try to parse JSON error, otherwise return text
        let msg = 'Login failed';
        try {
          const errJson = await response.json();
          msg = errJson.error || JSON.stringify(errJson);
        } catch (e) {
          try {
            msg = await response.text();
          } catch (_e) {
            /* ignore */
          }
        }
        throw new Error(msg);
      }

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const body = await response.text();
        throw new Error('Expected JSON response but received: ' + body.slice(0, 200));
      }

      const data = await response.json();
      setUser(data.user);
      setToken(data.token);

      localStorage.setItem('kws_token', data.token);
      localStorage.setItem('kws_user', JSON.stringify(data.user));

      return data.user;
    } catch (err) {
      // Re-throw with a clearer Error instance
      if (err instanceof Error) throw err;
      throw new Error(String(err));
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('kws_token');
    localStorage.removeItem('kws_user');
  };

  const updatePassword = async (currentPassword: string, newPassword: string): Promise<void> => {
    if (!user || !token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${API_BASE_URL}/users/${user.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update password');
    }

    const updatedUser = await response.json();
    setUser(updatedUser);
    localStorage.setItem('kws_user', JSON.stringify(updatedUser));
  };

  const hasRole = (role: string): boolean => {
    return user?.role === role;
  };

  const hasAnyRole = (roles: string[]): boolean => {
    return user ? roles.includes(user.role) : false;
  };

  const value: AuthContextType = {
    user,
    token,
    requestOTP,
    verifyOTP,
    login,
    logout,
    updatePassword,
    hasRole,
    hasAnyRole,
    isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};