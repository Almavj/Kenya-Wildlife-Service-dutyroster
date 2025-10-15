import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useAuth } from './AuthContext';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'corporal' | 'ranger' | 'warden' | 'sergeant' | 'driver';
  isActive: boolean;
  mustChangePassword?: boolean;
  createdAt: string;
  createdBy?: string;
  updatedAt?: string;
}

interface UserContextType {
  users: User[];
  loading: boolean;
  fetchUsers: () => Promise<void>;
  createUser: (userData: { email: string; name: string; role: string }) => Promise<void>;
  updateUser: (id: string, updates: Partial<User>) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  changeAdminCredentials: (newEmail: string, newPassword: string) => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUsers = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUsers must be used within a UserProvider');
  }
  return context;
};

interface UserProviderProps {
  children: ReactNode;
}

const API_BASE_URL = 'https://localhost:3001/api';

export const UserProvider: React.FC<UserProviderProps> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const { token } = useAuth();

  const fetchUsers = async (): Promise<void> => {
    if (!token) return;
    
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/users`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }

      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const createUser = async (userData: { email: string; name: string; role: string }): Promise<void> => {
    if (!token) throw new Error('Not authenticated');

    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create user');
    }

    await fetchUsers(); // Refresh users list
  };

  const updateUser = async (id: string, updates: Partial<User>): Promise<void> => {
    if (!token) throw new Error('Not authenticated');

    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update user');
    }

    await fetchUsers(); // Refresh users list
  };

  const deleteUser = async (id: string): Promise<void> => {
    if (!token) throw new Error('Not authenticated');

    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete user');
    }

    await fetchUsers(); // Refresh users list
  };

  const changeAdminCredentials = async (newEmail: string, newPassword: string): Promise<void> => {
    if (!token) throw new Error('Not authenticated');

    const response = await fetch(`${API_BASE_URL}/change-admin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ newEmail, newPassword }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to change admin credentials');
    }
  };

  const value: UserContextType = {
    users,
    loading,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    changeAdminCredentials
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};