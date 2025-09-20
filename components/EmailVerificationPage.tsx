import React, { useState } from 'react';
import type { User } from '../types';
import { NeonBookIcon } from './icons/NeonBookIcon';

interface EmailVerificationPageProps {
  email: string;
  onVerifySuccess: (user: User) => void;
  onNavigateToLogin: () => void;
}

const EmailVerificationPage: React.FC<EmailVerificationPageProps> = ({ email, onVerifySuccess, onNavigateToLogin }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!code.trim()) {
      setError('Please enter the verification code.');
      return;
    }

    try {
      const storedPendingUsers = localStorage.getItem('studyMatePendingUsers');
      if (!storedPendingUsers) {
        setError("Verification session expired or is invalid. Please sign up again.");
        return;
      }
      
      const pendingUsers = JSON.parse(storedPendingUsers);
      const pendingUserData = pendingUsers[email];

      if (!pendingUserData) {
        setError("No pending verification found for this email. Please sign up again.");
        return;
      }

      if (pendingUserData.verificationCode === code) {
        // Verification successful. Now, create the permanent user record.
        const storedUsers = localStorage.getItem('studyMateUsers');
        const users = storedUsers ? JSON.parse(storedUsers) : {};

        const newUser: User = {
            name: pendingUserData.name,
            email: email,
            isVerified: true,
            profilePictureUrl: undefined,
            mobile: undefined,
            dob: undefined,
            education: undefined,
            location: {},
            stats: {
                questionsAsked: 0,
                quizzesGenerated: 0,
                flashcardsGenerated: 0,
            },
            history: [],
            planner: {},
        };

        // Add user with password to the main users object (for login check)
        users[email] = {
            password: pendingUserData.password,
            ...newUser
        };
        localStorage.setItem('studyMateUsers', JSON.stringify(users));

        // Clean up the pending user record
        delete pendingUsers[email];
        localStorage.setItem('studyMatePendingUsers', JSON.stringify(pendingUsers));
        
        setSuccess("Verification successful! Logging you in...");
        
        setTimeout(() => {
            onVerifySuccess(newUser);
        }, 2000);

      } else {
        setError('Invalid verification code. Please try again.');
      }
    } catch (err) {
      console.error("Verification error:", err);
      setError("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
            <NeonBookIcon className="w-20 h-20 mx-auto" />
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight mt-2">
              Verify Your Email
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">We've sent a verification code to <strong>{email}</strong>. Please check your browser console for the 'email'.</p>
        </div>
        <div className="bg-white dark:bg-gray-900 p-8 rounded-lg shadow-md border border-slate-200 dark:border-gray-700">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="code" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Verification Code
              </label>
              <div className="mt-1">
                <input
                  id="code"
                  name="code"
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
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
                Verify Account
              </button>
            </div>
          </form>
        </div>
        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Signed up with the wrong email?{' '}
            <button onClick={onNavigateToLogin} className="font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-500 dark:hover:text-purple-300 hover:underline">
                Go back
            </button>
        </p>
      </div>
    </div>
  );
};

export default EmailVerificationPage;