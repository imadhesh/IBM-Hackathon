import React, { useState } from 'react';
import type { User } from '../types';
import { NeonBookIcon } from './icons/NeonBookIcon';
import { EyeIcon } from './icons/EyeIcon';
import { EyeOffIcon } from './icons/EyeOffIcon';

interface LoginPageProps {
  onLogin: (user: User) => void;
  onNavigateToSignUp: () => void;
  onNeedsVerification: (email: string) => void;
  onNavigateToForgotPassword: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onNavigateToSignUp, onNeedsVerification, onNavigateToForgotPassword }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    try {
      // 1. Check verified users first
      const storedUsers = localStorage.getItem('studyMateUsers');
      const users = storedUsers ? JSON.parse(storedUsers) : {};
      const userData = users[email];

      if (userData && userData.password === password) {
         // User is verified and password is correct, log them in.
         // The isVerified check is now redundant since only verified users are here, but it's good for robustness.
        if (userData.isVerified) {
            const user: User = {
                name: userData.name, 
                email, 
                isVerified: userData.isVerified,
                profilePictureUrl: userData.profilePictureUrl,
                mobile: userData.mobile,
                dob: userData.dob,
                education: userData.education,
                location: userData.location,
                stats: userData.stats || {
                    questionsAsked: 0,
                    quizzesGenerated: 0,
                    flashcardsGenerated: 0,
                },
                history: userData.history || [],
                planner: userData.planner || {},
            };
            onLogin(user);
            return; // Success, exit
        }
      }

      // 2. If login failed, check if the user is pending verification
      const storedPendingUsers = localStorage.getItem('studyMatePendingUsers');
      const pendingUsers = storedPendingUsers ? JSON.parse(storedPendingUsers) : {};
      const pendingUserData = pendingUsers[email];
      
      if (pendingUserData && pendingUserData.password === password) {
        // User exists but is not verified.
        setError('Your account is not verified. Please check your console for the verification code.');
        onNeedsVerification(email);
        return; // Redirecting to verification, exit
      }

      // 3. If not found in either store, it's an invalid login
      setError('Invalid email or password.');

    } catch (err) {
      console.error("Login error:", err);
      setError("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
            <NeonBookIcon className="w-20 h-20 mx-auto" />
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight mt-2">
              SmartNotes <span className="text-purple-600 dark:text-purple-400">AI</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Welcome back! Please log in to your account.</p>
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
            <div>
                <div className="flex items-center justify-between">
                    <label htmlFor="password"className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                        Password
                    </label>
                    <div className="text-sm">
                        <button 
                            type="button" 
                            onClick={onNavigateToForgotPassword} 
                            className="font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-500 dark:hover:text-purple-300 hover:underline"
                        >
                            Forgot password?
                        </button>
                    </div>
                </div>
              <div className="mt-1 relative">
                <input
                  id="password"
                  name="password"
                  type={isPasswordVisible ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-600 rounded-md shadow-sm placeholder-slate-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <button
                  type="button"
                  onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
                >
                  {isPasswordVisible ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
              </div>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div>
              <button
                type="submit"
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors"
              >
                Log In
              </button>
            </div>
          </form>
        </div>
        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Don't have an account?{' '}
            <button onClick={onNavigateToSignUp} className="font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-500 dark:hover:text-purple-300 hover:underline">
                Sign up
            </button>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;