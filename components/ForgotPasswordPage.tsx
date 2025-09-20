import React, { useState } from 'react';
import { NeonBookIcon } from './icons/NeonBookIcon';

interface ForgotPasswordPageProps {
  onStartReset: (email: string) => boolean;
  onNavigateToLogin: () => void;
}

const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ onStartReset, onNavigateToLogin }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    const resetStarted = onStartReset(email);
    if (resetStarted) {
      setSuccess("If an account with that email exists, a password reset OTP has been sent to your console.");
    } else {
      setError("No account found with that email address.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
            <NeonBookIcon className="w-20 h-20 mx-auto" />
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight mt-2">
              Forgot Password
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Enter your email and we'll send you an OTP to reset your password.</p>
        </div>
        <div className="bg-white dark:bg-gray-900 p-8 rounded-lg shadow-md border border-slate-200 dark:border-gray-700">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Email Address
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-600 rounded-md shadow-sm placeholder-slate-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            {success && <p className="text-sm text-green-600">{success}</p>}
            <div>
              <button
                type="submit"
                disabled={!!success}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors disabled:bg-slate-400"
              >
                Send Reset OTP
              </button>
            </div>
          </form>
        </div>
        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Remember your password?{' '}
          <button onClick={onNavigateToLogin} className="font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-500 dark:hover:text-purple-300 hover:underline">
            Log in
          </button>
        </p>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;