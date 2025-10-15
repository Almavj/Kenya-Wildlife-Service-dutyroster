import React, { useState } from 'react';
import { User, Lock, Eye, EyeOff, Mail, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Message from '../components/Message';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginMethod, setLoginMethod] = useState<'password' | 'otp'>('password');
  const [otpSent, setOtpSent] = useState(false);
  const { login, requestOTP, verifyOTP } = useAuth();

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await requestOTP(email);
      setOtpSent(true);
      setSuccess('OTP sent to your email. Please check your inbox.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await verifyOTP(email, otp);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const isEmergencyEmail = email === 'dmukhebi@kws.go.ke';

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      {/* Background Pattern - MODIFIED */}
      <div
        className="absolute inset-0" // Removed opacity-10
        style={{
          backgroundImage: 'url("/Elephant.avif")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          // You might want to adjust backgroundRepeat if your image is small
          backgroundRepeat: 'no-repeat', // Added to ensure no tiling if image is small
        }}
      />

      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl p-8 sm:p-12 transform transition-all duration-300 hover:scale-105 relative z-10">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="bg-green-100 w-24 h-24 sm:w-32 sm:h-32 rounded-full flex items-center justify-center mx-auto mb-6 sm:mb-8">
            <img
              src="/logo2.png"
              alt="KWS Logo"
              className="w-16 h-16 sm:w-20 sm:h-20 object-contain"
            />
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-800 mb-4">KWS Station Portal</h1>
          <p className="text-lg sm:text-xl text-gray-600">Kenya Wildlife Service Management System</p>
        </div>

        {/* Login Method Toggle */}
        <div className="flex bg-gray-100 rounded-xl p-1 mb-8">
          <button
            type="button"
            onClick={() => {
              setLoginMethod('password');
              setOtpSent(false);
              setError('');
              setSuccess('');
            }}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors text-base sm:text-lg ${
              loginMethod === 'password'
                ? 'bg-white text-green-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Lock className="inline mr-2" size={20} />
            Password Login
          </button>
          <button
            type="button"
            onClick={() => {
              setLoginMethod('otp');
              setOtpSent(false);
              setError('');
              setSuccess('');
            }}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors text-base sm:text-lg ${
              loginMethod === 'otp'
                ? 'bg-white text-green-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Mail className="inline mr-2" size={20} />
            OTP Login
          </button>
        </div>

        {/* Password Login Form */}
        {loginMethod === 'password' && (
          <form onSubmit={handlePasswordLogin} className="space-y-6 sm:space-y-8">
            <div>
              <label htmlFor="email" className="block text-base sm:text-lg font-medium text-gray-700 mb-3">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="example@kws.go.ke"
                  className="w-full px-4 py-3 sm:px-6 sm:py-4 pl-12 sm:pl-14 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-base sm:text-lg"
                />
                <User className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              </div>
              <p className="text-sm text-gray-500 mt-2">Please use your KWS email address (@kws.go.ke)</p>
            </div>

            <div>
              <label htmlFor="password" className="block text-base sm:text-lg font-medium text-gray-700 mb-3">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3 sm:px-6 sm:py-4 pl-12 sm:pl-14 pr-12 sm:pr-14 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-base sm:text-lg"
                  placeholder="Enter your password"
                />
                <Lock className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white py-3 sm:py-4 px-6 rounded-xl font-semibold hover:bg-green-700 focus:ring-4 focus:ring-green-300 transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed text-base sm:text-lg"
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        )}

        {/* OTP Login Form */}
        {loginMethod === 'otp' && (
          <div className="space-y-6 sm:space-y-8">
            {!otpSent ? (
              <form onSubmit={handleRequestOTP} className="space-y-6 sm:space-y-8">
                <div>
                  <label htmlFor="otpEmail" className="block text-base sm:text-lg font-medium text-gray-700 mb-3">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      id="otpEmail"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="example@kws.go.ke"
                      className="w-full px-4 py-3 sm:px-6 sm:py-4 pl-12 sm:pl-14 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-base sm:text-lg"
                    />
                    <User className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  </div>
                  {isEmergencyEmail && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-center">
                        <Shield className="text-red-600 mr-2" size={20} />
                        <p className="text-sm text-red-700 font-medium">Emergency Admin Access</p>
                      </div>
                    </div>
                  )}
                  <p className="text-sm text-gray-500 mt-2">
                    {isEmergencyEmail
                      ? 'Emergency admin email - OTP will be sent for verification'
                      : 'Please use your registered KWS email address (@kws.go.ke)'
                    }
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-3 sm:py-4 px-6 rounded-xl font-semibold hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed text-base sm:text-lg"
                >
                  {loading ? 'Sending OTP...' : 'Send OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOTP} className="space-y-6 sm:space-y-8">
                <div>
                  <label htmlFor="otp" className="block text-base sm:text-lg font-medium text-gray-700 mb-3">
                    Enter OTP
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="otp"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      required
                      placeholder="123456"
                      className="w-full px-4 py-3 sm:px-6 sm:py-4 pl-12 sm:pl-14 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-base sm:text-lg text-center tracking-widest"
                      maxLength={6}
                    />
                    <Shield className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  </div>
                  <p className="text-sm text-gray-500 mt-2">Check your email for the 6-digit OTP code</p>
                </div>

                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtp('');
                      setError('');
                      setSuccess('');
                    }}
                    className="flex-1 py-3 sm:py-4 px-6 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 font-semibold transition-colors text-base sm:text-lg"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading || otp.length !== 6}
                    className="flex-1 bg-green-600 text-white py-3 sm:py-4 px-6 rounded-xl font-semibold hover:bg-green-700 focus:ring-4 focus:ring-green-300 transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed text-base sm:text-lg"
                  >
                    {loading ? 'Verifying...' : 'Verify OTP'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleRequestOTP}
                  disabled={loading}
                  className="w-full text-green-600 hover:text-green-700 font-medium transition-colors text-base sm:text-lg"
                >
                  Resend OTP
                </button>
              </form>
            )}
          </div>
        )}

        {/* Default Accounts Info */}
        {loginMethod === 'password' && (
          <div className="mt-8 sm:mt-12 text-center">
            <p className="text-gray-500 text-base sm:text-lg">Default Account for Testing:</p>
            <div className="mt-4 space-y-2 text-gray-600 text-sm sm:text-base">
              <p><strong>Admin:</strong> admin@kws.go.ke / admin123</p>
            </div>
          </div>
        )}
      </div>

      {/* Messages */}
      {error && (
        <Message
          type="error"
          message={error}
          onClose={() => setError('')}
        />
      )}
      {success && (
        <Message
          type="success"
          message={success}
          onClose={() => setSuccess('')}
        />
      )}
    </div>
  );
};

export default LoginPage;