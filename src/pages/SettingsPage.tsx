import React, { useState, useEffect } from 'react';
import { Save, Key, Shield, Download, Upload, Trash2, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import Message from '../components/Message';

interface Settings {
  stationName: string;
  applicationId: string;
  defaultStatus: string;
  timezone: string;
}

const SettingsPage: React.FC = () => {
  const { user, hasRole, updatePassword } = useAuth();
  const { exportData, clearAllData } = useData();
  
  const [settings, setSettings] = useState<Settings>({
    stationName: 'KWS Conservation Station',
    applicationId: 'KWS-001',
    defaultStatus: 'Available',
    timezone: 'Africa/Nairobi'
  });
  
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = () => {
    const stored = localStorage.getItem('kws_settings');
    if (stored) {
      setSettings({ ...settings, ...JSON.parse(stored) });
    }
  };

  const saveSettings = (newSettings: Partial<Settings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    localStorage.setItem('kws_settings', JSON.stringify(updated));
  };

  const handleStationSettingsSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const newSettings = {
      stationName: formData.get('stationName') as string,
      applicationId: formData.get('applicationId') as string,
      defaultStatus: formData.get('defaultStatus') as string,
      timezone: formData.get('timezone') as string
    };

    saveSettings(newSettings);
    setMessage({ type: 'success', text: 'Station settings saved successfully' });
  };

  const handlePasswordChangeSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const currentPassword = formData.get('currentPassword') as string;
    const newPassword = formData.get('newPassword') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    if (!currentPassword) {
      setMessage({ type: 'error', text: 'Current password is required' });
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }

    if (newPassword && newPassword.length < 6) {
      setMessage({ type: 'error', text: 'New password must be at least 6 characters long' });
      return;
    }

    try {
      await updatePassword(currentPassword, newPassword);
      e.currentTarget.reset();
      setMessage({ type: 'success', text: 'Password updated successfully' });
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Error updating password' });
    }
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        
        if (!data.version || !data.exportedAt) {
          setMessage({ type: 'error', text: 'Invalid data file format' });
          return;
        }

        if (window.confirm('This will overwrite existing data. Are you sure you want to continue?')) {
          if (data.rangers) {
            localStorage.setItem('kws_rangers', JSON.stringify(data.rangers));
          }
          
          if (data.dutyHistory) {
            localStorage.setItem('kws_duty_history', JSON.stringify(data.dutyHistory));
          }
          
          if (data.currentRoster) {
            localStorage.setItem('kws_current_roster', JSON.stringify(data.currentRoster));
          }

          setMessage({ type: 'success', text: 'Data imported successfully. Please refresh the page.' });
        }
      } catch (error) {
        setMessage({ type: 'error', text: 'Error importing data: Invalid file format' });
      }
    };
    
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleClearAllData = () => {
    const confirmText = 'DELETE ALL DATA';
    const userInput = window.prompt(
      `This action will permanently delete all data including rangers, rosters, and history.\n\n` +
      `Type "${confirmText}" to confirm:`
    );

    if (userInput === confirmText) {
      clearAllData();
      setMessage({ type: 'success', text: 'All data cleared successfully. Please refresh the page.' });
    } else if (userInput !== null) {
      setMessage({ type: 'error', text: 'Data clearing cancelled - confirmation text did not match' });
    }
  };

  return (
    <div className="w-full py-6 sm:py-8 px-4 sm:px-8 lg:px-16 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900">Settings</h1>
        <p className="text-lg sm:text-xl text-gray-600 mt-4">Manage your station configuration and preferences</p>
      </div>

      {/* Station Settings */}
      <div className="bg-white rounded-xl shadow-lg mb-8">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Station Configuration</h2>
        </div>
        <form onSubmit={handleStationSettingsSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="stationName" className="block text-lg font-medium text-gray-700">Station Name</label>
              <input
                type="text"
                id="stationName"
                name="stationName"
                defaultValue={settings.stationName}
                className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
              />
            </div>
            <div>
              <label htmlFor="applicationId" className="block text-lg font-medium text-gray-700">Application ID</label>
              <input
                type="text"
                id="applicationId"
                name="applicationId"
                defaultValue={settings.applicationId}
                className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
              />
            </div>
            <div>
              <label htmlFor="defaultStatus" className="block text-lg font-medium text-gray-700">Default Ranger Status</label>
              <select
                id="defaultStatus"
                name="defaultStatus"
                defaultValue={settings.defaultStatus}
                className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
              >
                <option value="Available">Available</option>
                <option value="Standby">Standby</option>
              </select>
            </div>
            <div>
              <label htmlFor="timezone" className="block text-lg font-medium text-gray-700">Timezone</label>
              <select
                id="timezone"
                name="timezone"
                defaultValue={settings.timezone}
                className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
              >
                <option value="Africa/Nairobi">East Africa Time (EAT)</option>
              </select>
            </div>
          </div>
          <div className="mt-6">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition-colors flex items-center text-lg"
            >
              <Save size={20} className="mr-2" />
              Save Station Settings
            </button>
          </div>
        </form>
      </div>

      {/* Account Management */}
      <div className="bg-white rounded-xl shadow-lg mb-8">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Personal Account</h2>
        </div>
        <div className="p-6">
          <div className="max-w-2xl">
            <div className="bg-gray-50 p-6 rounded-lg mb-6">
              <div className="flex items-center mb-4">
                <div className="bg-green-100 p-3 rounded-full mr-4">
                  <User className="text-green-600" size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-medium text-gray-900">{user?.name}</h3>
                  <p className="text-lg text-gray-600">{user?.email}</p>
                  <p className="text-base text-gray-500 capitalize">Role: {user?.role}</p>
                </div>
              </div>
            </div>

            <h3 className="text-xl font-medium text-gray-900 mb-6">Change Password</h3>
            <form onSubmit={handlePasswordChangeSubmit} className="space-y-6">
              <div>
                <label htmlFor="currentPassword" className="block text-lg font-medium text-gray-700">Current Password</label>
                <input
                  type="password"
                  id="currentPassword"
                  name="currentPassword"
                  required
                  className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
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
                <label htmlFor="confirmPassword" className="block text-lg font-medium text-gray-700">Confirm New Password</label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  required
                  minLength={6}
                  className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
                />
              </div>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors flex items-center text-lg"
              >
                <Key size={20} className="mr-2" />
                Update Password
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Data Management (Admin only) */}
      {hasRole('admin') && (
        <div className="bg-white rounded-xl shadow-lg">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">Data Management</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-xl font-medium text-gray-900 mb-3">Export Data</h3>
                <p className="text-base text-gray-600 mb-4">Download all system data as JSON file</p>
                <button
                  onClick={exportData}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg transition-colors flex items-center text-lg"
                >
                  <Download size={20} className="mr-2" />
                  Export Data
                </button>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-xl font-medium text-gray-900 mb-3">Import Data</h3>
                <p className="text-base text-gray-600 mb-4">Upload system data from JSON file</p>
                <input
                  type="file"
                  id="importDataFile"
                  accept=".json"
                  onChange={handleImportData}
                  style={{ display: 'none' }}
                />
                <button
                  onClick={() => document.getElementById('importDataFile')?.click()}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg transition-colors flex items-center text-lg"
                >
                  <Upload size={20} className="mr-2" />
                  Import Data
                </button>
              </div>
            </div>
            <div className="mt-6 bg-red-50 p-4 rounded-lg border border-red-200">
              <h3 className="text-xl font-medium text-red-900 mb-3">Danger Zone</h3>
              <p className="text-base text-red-600 mb-4">These actions cannot be undone</p>
              <button
                onClick={handleClearAllData}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-lg transition-colors flex items-center text-lg"
              >
                <Trash2 size={20} className="mr-2" />
                Clear All Data
              </button>
            </div>
          </div>
        </div>
      )}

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

export default SettingsPage;