import React from 'react';
import { Shield, Users, Calendar, UserCheck, BarChart, History, Smartphone, Award } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const AboutPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-green-800 via-green-700 to-green-600 text-white py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-white bg-opacity-10 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8">
            <Shield className="text-5xl" size={64} />
          </div>
          <h1 className="text-5xl font-bold mb-6">KWS Station Portal</h1>
          <p className="text-xl mb-8 opacity-90">Empowering Wildlife Conservation Through Technology</p>
          <div className="flex justify-center space-x-8 text-center">
            <div>
              <div className="text-3xl font-bold">24/7</div>
              <div className="text-sm opacity-75">Protection</div>
            </div>
            <div>
              <div className="text-3xl font-bold">100%</div>
              <div className="text-sm opacity-75">Dedicated</div>
            </div>
            <div>
              <div className="text-3xl font-bold">∞</div>
              <div className="text-sm opacity-75">Conservation</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        {/* Mission Section */}
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Our Mission</h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed">
            The KWS Station Portal is designed to streamline wildlife conservation operations through 
            efficient ranger management, duty scheduling, and comprehensive station administration. 
            We empower conservation teams with modern technology to protect Kenya's precious wildlife heritage.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <div className="bg-white p-8 rounded-xl shadow-lg text-center hover:shadow-xl transition-shadow">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
              <Users className="text-2xl text-green-600" size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Ranger Management</h3>
            <p className="text-gray-600">Comprehensive system for managing ranger profiles, assignments, and status tracking.</p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg text-center hover:shadow-xl transition-shadow">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
              <Calendar className="text-2xl text-blue-600" size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Duty Scheduling</h3>
            <p className="text-gray-600">Automated duty roster generation with flexible scheduling for optimal coverage.</p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg text-center hover:shadow-xl transition-shadow">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
              <Shield className="text-2xl text-green-600" size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Secure Access</h3>
            <p className="text-gray-600">Role-based security system ensuring appropriate access levels for all users.</p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg text-center hover:shadow-xl transition-shadow">
            <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
              <BarChart className="text-2xl text-yellow-600" size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Analytics Dashboard</h3>
            <p className="text-gray-600">Real-time insights and statistics for informed decision making.</p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg text-center hover:shadow-xl transition-shadow">
            <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
              <History className="text-2xl text-red-600" size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Historical Records</h3>
            <p className="text-gray-600">Comprehensive tracking and reporting of all duty assignments and activities.</p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg text-center hover:shadow-xl transition-shadow">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
              <Smartphone className="text-2xl text-green-600" size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Mobile Responsive</h3>
            <p className="text-gray-600">Fully responsive design ensuring access from any device, anywhere.</p>
          </div>
        </div>

        {/* System Information */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">System Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">User Roles</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <div className="bg-red-100 p-2 rounded-full mr-3">
                    <UserCheck className="text-red-600" size={20} />
                  </div>
                  <div>
                    <p className="font-medium">Administrator</p>
                    <p className="text-sm text-gray-600">Full system access and management</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="bg-blue-100 p-2 rounded-full mr-3">
                    <Award className="text-blue-600" size={20} />
                  </div>
                  <div>
                    <p className="font-medium">Corporal</p>
                    <p className="text-sm text-gray-600">Roster management and ranger oversight</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="bg-green-100 p-2 rounded-full mr-3">
                    <Users className="text-green-600" size={20} />
                  </div>
                  <div>
                    <p className="font-medium">Ranger</p>
                    <p className="text-sm text-gray-600">View personal schedules and information</p>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Technical Details</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>Version:</strong> 1.0.0</p>
                <p><strong>Platform:</strong> Web-based Application</p>
                <p><strong>Storage:</strong> Local Browser Storage</p>
                <p><strong>Security:</strong> BCrypt Password Hashing</p>
                <p><strong>Responsive:</strong> Mobile & Desktop Compatible</p>
                <p><strong>Offline:</strong> Data persists locally</p>
              </div>
            </div>
          </div>
        </div>

        {/* Support Section */}
        <div className="bg-green-50 rounded-xl p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Need Support?</h2>
          <p className="text-gray-600 mb-6">
            For technical assistance or questions about the KWS Station Portal, 
            please contact your system administrator or IT support team.
          </p>
          <div className="flex justify-center space-x-6">
            <div className="text-center">
              <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2">
                <Users className="text-green-600" size={24} />
              </div>
              <p className="text-sm font-medium">Email Support</p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2">
                <Shield className="text-green-600" size={24} />
              </div>
              <p className="text-sm font-medium">Phone Support</p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-2 mb-2">
                <History className="text-green-600" size={24} />
              </div>
              <p className="text-sm font-medium">Help Documentation</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-green-800 via-green-700 to-green-600 text-white py-8">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center mb-4">
            <Shield className="text-2xl mr-3" size={32} />
            <span className="text-xl font-bold">Kenya Wildlife Service</span>
          </div>
          <p className="text-green-200 mb-4">Protecting Kenya's Wildlife Heritage</p>
          <p className="text-sm opacity-75">© 2024 Kenya Wildlife Service. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default AboutPage;