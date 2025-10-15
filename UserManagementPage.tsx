import React, { useState, useEffect } from 'react';
import { Users, Plus, Edit, Trash2, Search, Mail, Shield, UserPlus, Key } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useUsers } from '../contexts/UserContext';
import Modal from '../components/Modal';
import Message from '../components/Message';

const UserManagementPage: React.FC = () => {
  const { user, hasAnyRole } = useAuth();
  const { users, loading, fetchUsers, createUser, updateUser, deleteUser, changeAdminCredentials } = useUsers();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAdminChangeModal, setShowAdminChangeModal] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  useEffect(() => {
    if (hasAnyRole(['admin', 'corporal'])) {
      fetchUsers();
    }
  }, []);

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const userData = {
      email: formData.get('email') as string,
      name: formData.get('name') as string,
      role: formData.get('role') as string
    };

    try {
      await createUser(userData);
      setMessage({ type: 'success', text: 'User created successfully. Default password sent via email.' });
      setShowCreateModal(false);
      e.currentTarget.reset();
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to create user' });
    }
  };

  const handleEditUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingUser) return;

    const formData = new FormData(e.currentTarget);
    
    const updates: any = {
      name: formData.get('name') as string,
      role: formData.get('role') as string,
      isActive: formData.get('isActive') === 'true'
    };

    try {
      await updateUser(editingUser.id, updates);
      setMessage({ type: 'success', text: 'User updated successfully' });
      setShowEditModal(false);
      setEditingUser(null);
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to update user' });
    }
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (window.confirm(`Are you sure you want to delete ${userName}? This action cannot be undone.`)) {
      try {
        await deleteUser(userId);
        setMessage({ type: 'success', text: 'User deleted successfully' });
      } catch (error) {
        setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to delete user' });
      }
    }
  };

  const handleChangeAdminCredentials = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const newEmail = formData.get('newEmail') as string;
    const newPassword = formData.get('newPassword') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }

    try {
      await changeAdminCredentials(newEmail, newPassword);
      setMessage({ type: 'success', text: 'Admin credentials changed successfully' });
      setShowAdminChangeModal(false);
      e.currentTarget.reset();
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to change admin credentials' });
    }
  };

  const getRoleColor = (role: string) => {
    const colors = {
      admin: 'bg-red-100 text-red-800',
      corporal: 'bg-blue-100 text-blue-800',
      warden: 'bg-purple-100 text-purple-800',
      sergeant: 'bg-yellow-100 text-yellow-800',
      ranger: 'bg-green-100 text-green-800',
      driver: 'bg-gray-100 text-gray-800'
    };
    return colors[role as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  if (!hasAnyRole(['admin', 'corporal'])) {
    return (
      <div className="w-full py-8 px-8 sm:px-12 lg:px-16">
        <div className="text-center py-12">
          <Shield className="mx-auto text-6xl mb-6 text-red-500" size={80} />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-xl text-gray-600">You don't have permission to access user management.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full py-6 sm:py-8 px-4 sm:px-8 lg:px-16">
      {/* Header */}
      <div className="mb-8 sm:mb-12">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900">User Management</h1>
        <p className="text-lg sm:text-xl text-gray-600 mt-4">Manage system users and their permissions</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-8 sm:mb-12">
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 sm:p-4 rounded-full">
              <Users className="text-2xl sm:text-3xl text-blue-600" size={32} />
            </div>
            <div className="ml-4 sm:ml-6">
              <p className="text-base sm:text-lg font-medium text-gray-600">Total Users</p>
              <p className="text-3xl sm:text-4xl font-bold text-gray-900">{users.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 sm:p-4 rounded-full">
              <UserPlus className="text-2xl sm:text-3xl text-green-600" size={32} />
            </div>
            <div className="ml-4 sm:ml-6">
              <p className="text-base sm:text-lg font-medium text-gray-600">Active Users</p>
              <p className="text-3xl sm:text-4xl font-bold text-gray-900">{users.filter(u => u.isActive).length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
          <div className="flex items-center">
            <div className="bg-red-100 p-3 sm:p-4 rounded-full">
              <Shield className="text-2xl sm:text-3xl text-red-600" size={32} />
            </div>
            <div className="ml-4 sm:ml-6">
              <p className="text-base sm:text-lg font-medium text-gray-600">Admins</p>
              <p className="text-3xl sm:text-4xl font-bold text-gray-900">{users.filter(u => u.role === 'admin').length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
          <div className="flex items-center">
            <div className="bg-yellow-100 p-3 sm:p-4 rounded-full">
              <Mail className="text-2xl sm:text-3xl text-yellow-600" size={32} />
            </div>
            <div className="ml-4 sm:ml-6">
              <p className="text-base sm:text-lg font-medium text-gray-600">Rangers</p>
              <p className="text-3xl sm:text-4xl font-bold text-gray-900">{users.filter(u => u.role === 'ranger').length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* User Management Section */}
      <div className="bg-white rounded-2xl shadow-lg">
        <div className="p-6 sm:p-8 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">System Users</h2>
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl transition-colors flex items-center justify-center text-base sm:text-lg"
              >
                <Plus size={20} className="mr-2" />
                Add User
              </button>
              {user?.isEmergencyAdmin && (
                <button
                  onClick={() => setShowAdminChangeModal(true)}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl transition-colors flex items-center justify-center text-base sm:text-lg"
                >
                  <Key size={20} className="mr-2" />
                  Change Admin
                </button>
              )}
            </div>
          </div>
          <div className="mt-6">
            <div className="relative">
              <input
                type="text"
                placeholder="Search users by name, email, or role..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 sm:px-6 py-3 sm:py-4 pl-12 sm:pl-14 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 text-base sm:text-lg"
              />
              <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 sm:px-8 py-4 sm:py-6 text-left text-base sm:text-lg font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-4 sm:px-8 py-4 sm:py-6 text-left text-base sm:text-lg font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-4 sm:px-8 py-4 sm:py-6 text-left text-base sm:text-lg font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-4 sm:px-8 py-4 sm:py-6 text-left text-base sm:text-lg font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 sm:px-8 py-4 sm:py-6 text-left text-base sm:text-lg font-medium text-gray-500 uppercase tracking-wider">Created</th>
                <th className="px-4 sm:px-8 py-4 sm:py-6 text-left text-base sm:text-lg font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 sm:px-8 py-6 text-center text-gray-500">
                    <div className="py-12">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
                      <p className="text-xl">Loading users...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 sm:px-8 py-6 text-center text-gray-500">
                    <div className="py-12">
                      <Users className="mx-auto text-6xl mb-6" size={80} />
                      <p className="text-2xl">No users found</p>
                      <p className="text-lg">Add users to start managing the system</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredUsers.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-4 sm:px-8 py-4 sm:py-6 whitespace-nowrap">
                      <div className="text-base sm:text-lg font-medium text-gray-900">{u.name}</div>
                      {u.mustChangePassword && (
                        <div className="text-sm text-orange-600">Must change password</div>
                      )}
                    </td>
                    <td className="px-4 sm:px-8 py-4 sm:py-6 whitespace-nowrap">
                      <div className="text-base sm:text-lg text-gray-900">{u.email}</div>
                    </td>
                    <td className="px-4 sm:px-8 py-4 sm:py-6 whitespace-nowrap">
                      <span className={`inline-flex items-center px-3 sm:px-4 py-1 sm:py-2 rounded-full text-sm sm:text-base font-medium ${getRoleColor(u.role)}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 sm:px-8 py-4 sm:py-6 whitespace-nowrap">
                      <span className={`inline-flex items-center px-3 sm:px-4 py-1 sm:py-2 rounded-full text-sm sm:text-base font-medium ${
                        u.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 sm:px-8 py-4 sm:py-6 whitespace-nowrap text-base sm:text-lg text-gray-900">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 sm:px-8 py-4 sm:py-6 whitespace-nowrap text-right text-base sm:text-lg font-medium">
                      <button
                        onClick={() => {
                          setEditingUser(u);
                          setShowEditModal(true);
                        }}
                        className="text-green-600 hover:text-green-900 mr-4"
                        title="Edit User"
                      >
                        <Edit size={20} />
                      </button>
                      {u.role !== 'admin' && (
                        <button
                          onClick={() => handleDeleteUser(u.id, u.name)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete User"
                        >
                          <Trash2 size={20} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New User"
        size="lg"
      >
        <form onSubmit={handleCreateUser} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-lg font-medium text-gray-700">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              required
              className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
              placeholder="Enter full name"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-lg font-medium text-gray-700">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              required
              pattern=".*@kws\.go\.ke$"
              className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
              placeholder="user@kws.go.ke"
            />
            <p className="text-sm text-gray-500 mt-1">Must be a valid KWS email address</p>
          </div>
          <div>
            <label htmlFor="role" className="block text-lg font-medium text-gray-700">Role</label>
            <select
              id="role"
              name="role"
              required
              className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
            >
              <option value="">Select Role</option>
              <option value="ranger">Ranger</option>
              <option value="corporal">Corporal</option>
              <option value="sergeant">Sergeant</option>
              <option value="warden">Warden</option>
              <option value="driver">Driver</option>
              {user?.role === 'admin' && <option value="admin">Admin</option>}
            </select>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> A default password will be generated and sent to the user's email address. 
              The user will be required to change their password on first login.
            </p>
          </div>
          <div className="flex justify-end space-x-4 pt-6">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 text-lg"
            >
              Create User
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setEditingUser(null);
        }}
        title="Edit User"
        size="lg"
      >
        {editingUser && (
          <form onSubmit={handleEditUser} className="space-y-6">
            <div>
              <label htmlFor="editName" className="block text-lg font-medium text-gray-700">Full Name</label>
              <input
                type="text"
                id="editName"
                name="name"
                defaultValue={editingUser.name}
                required
                className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
              />
            </div>
            <div>
              <label htmlFor="editRole" className="block text-lg font-medium text-gray-700">Role</label>
              <select
                id="editRole"
                name="role"
                defaultValue={editingUser.role}
                required
                className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
              >
                <option value="ranger">Ranger</option>
                <option value="corporal">Corporal</option>
                <option value="sergeant">Sergeant</option>
                <option value="warden">Warden</option>
                <option value="driver">Driver</option>
                {user?.role === 'admin' && <option value="admin">Admin</option>}
              </select>
            </div>
            <div>
              <label htmlFor="editStatus" className="block text-lg font-medium text-gray-700">Status</label>
              <select
                id="editStatus"
                name="isActive"
                defaultValue={editingUser.isActive.toString()}
                required
                className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
            <div className="flex justify-end space-x-4 pt-6">
              <button
                type="button"
                onClick={() => {
                  setShowEditModal(false);
                  setEditingUser(null);
                }}
                className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 text-lg"
              >
                Update User
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Change Admin Credentials Modal */}
      <Modal
        isOpen={showAdminChangeModal}
        onClose={() => setShowAdminChangeModal(false)}
        title="Change Admin Credentials"
        size="lg"
      >
        <form onSubmit={handleChangeAdminCredentials} className="space-y-6">
          <div className="bg-red-50 p-4 rounded-lg border border-red-200">
            <div className="flex items-center">
              <Shield className="text-red-600 mr-2" size={20} />
              <p className="text-sm text-red-700 font-medium">Emergency Admin Access</p>
            </div>
            <p className="text-sm text-red-600 mt-2">
              You are logged in as emergency admin. Use this form to change the main admin account credentials.
            </p>
          </div>
          <div>
            <label htmlFor="newEmail" className="block text-lg font-medium text-gray-700">New Admin Email</label>
            <input
              type="email"
              id="newEmail"
              name="newEmail"
              required
              pattern=".*@kws\.go\.ke$"
              className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
              placeholder="admin@kws.go.ke"
            />
          </div>
          <div>
            <label htmlFor="newPassword" className="block text-lg font-medium text-gray-700">New Password</label>
            <input
              type="password"
              id="newPassword"
              name="newPassword"
              required
              minLength={6}
              className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
            />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="block text-lg font-medium text-gray-700">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              required
              minLength={6}
              className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
            />
          </div>
          <div className="flex justify-end space-x-4 pt-6">
            <button
              type="button"
              onClick={() => setShowAdminChangeModal(false)}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 text-lg"
            >
              Change Admin Credentials
            </button>
          </div>
        </form>
      </Modal>

      {/* Messages */}
      {message && (
        <Message
          type={message.type}
          message={message.text}
          onClose={() => setMessage(null)}
        />
      )}
    </div>
  );
};

export default UserManagementPage;