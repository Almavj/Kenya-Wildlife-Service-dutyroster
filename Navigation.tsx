import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, History, Info, Settings, LogOut, Users } from 'lucide-react';

import { useAuth } from '../contexts/AuthContext';

const Navigation: React.FC = () => {
  const { user, logout, hasAnyRole } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: '/dashboard', label: 'Home', icon: Home, show: true },
    { path: '/history', label: 'History', icon: History, show: true },
    { path: '/users', label: 'Users', icon: Users, show: hasAnyRole(['admin', 'corporal']) },
    { path: '/about', label: 'About', icon: Info, show: true },
    {
      path: '/settings',
      label: 'Settings',
      icon: Settings,
      show: hasAnyRole(['admin', 'corporal']),
    },
  ];

  return (
    <nav className="bg-gradient-to-r from-green-800 via-green-700 to-green-600 shadow-lg">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        {/* Large navbar height retained */}
        <div className="flex justify-between items-center h-48">

          {/* Logo and Brand */}
          <div className="flex items-center">
            <img
              src="/logo.png"
              alt="Sentry & Patrol logo"
              className="h-20 w-auto mr-4" // Reduced margin-right
            />
            <span className="text-white text-2xl font-bold"> {/* Reduced font size */}
              KWS Sentry & Patrol
            </span>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex space-x-8"> {/* Reduced space-x */}
            {navItems.map((item) => {
              if (!item.show) return null;

              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center px-4 py-3 rounded-lg font-medium text-xl transition-colors ${ // Reduced padding and font size
                    isActive(item.path)
                      ? 'bg-green-700 text-white'
                      : 'text-white hover:text-green-200'
                  }`}
                >
                  <Icon size={24} className="mr-2" /> {/* Reduced icon size and margin */}
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* User Info and Logout */}
          <div className="flex items-center space-x-4"> {/* Reduced space-x */}
            <span className="text-white font-medium text-xl"> {/* Reduced font size */}
              {user?.name} ({user?.email})
            </span>
            <button
              onClick={logout}
              className="bg-green-700 hover:bg-green-800 text-white px-6 py-3 rounded-xl font-semibold transition-colors flex items-center text-xl" // Reduced padding and font size
            >
              <LogOut size={24} className="mr-2" /> {/* Reduced icon size and margin */}
              Logout
            </button>
          </div>
          
        </div>
      </div>
    </nav>
  );
};

export default Navigation;