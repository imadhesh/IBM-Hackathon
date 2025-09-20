import React, { useState } from 'react';
import { NeonBookIcon } from './icons/NeonBookIcon';
import { EyeIcon } from './icons/EyeIcon';
import { EyeOffIcon } from './icons/EyeOffIcon';

interface ResetPasswordPageProps {
  email: string;
  onNavigateToLogin: () => void;
}

const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({ email, onNavigateToLogin }) => {
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isNewPasswordVisible, setIsNewPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!otp.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    
    if (newPassword.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
    }

    try {
      const resetDataString = localStorage.getItem('studyMatePasswordReset');
      if (!resetDataString) {
        setError("Password reset session has expired. Please try again.");
        return;
      }
      
      const resetData = JSON.parse(resetDataString);

      if (resetData.email !== email || resetData.otp !== otp) {
        setError("Invalid OTP. Please check the code and try again.");
        return;
      }

      // OTP is valid, update the user's password
      const storedUsersString = localStorage.getItem('studyMateUsers');
      const users = storedUsersString ? JSON.parse(storedUsersString) : {};
      
      if (!users[email]) {
        setError("An unexpected error occurred. User not found.");
        return;
      }
      
      users[email].password = newPassword;
      localStorage.setItem('studyMateUsers', JSON.stringify(users));
      
      // Clean up reset data
      localStorage.removeItem('studyMatePasswordReset');

      setSuccess("Password reset successfully! Redirecting to login...");

      setTimeout(() => {
        onNavigateToLogin();
      }, 3000);

    } catch (err) {
      console.error("Reset password error:", err);
      setError("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
            <NeonBookIcon className="w-20 h-20 mx-auto" />
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight mt-2">
              Reset Your Password
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">An OTP has been sent to the console for <strong>{email}</strong>.</p>
        </div>
        <div className="bg-white dark:bg-gray-900 p-8 rounded-lg shadow-md border border-slate-200 dark:border-gray-700">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="otp" className="block text-sm font-medium text-slate-700 dark:text-slate-300">OTP Code</label>
              <input id="otp" type="text" value={otp} onChange={(e) => setOtp(e.target.value)} required className="mt-1 w-full px-3 py-2 bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
            </div>
             <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-slate-700 dark:text-slate-300">New Password</label>
              <div className="relative mt-1">
                <input id="newPassword" type={isNewPasswordVisible ? 'text' : 'password'} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
                <button type="button" onClick={() => setIsNewPasswordVisible(!isNewPasswordVisible)} className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                  {isNewPasswordVisible ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
              </div>
            </div>
             <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Confirm New Password</label>
              <div className="relative mt-1">
                <input id="confirmPassword" type={isConfirmPasswordVisible ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
                <button type="button" onClick={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)} className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                  {isConfirmPasswordVisible ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {error && <p className="text-sm text-red-600 pt-2">{error}</p>}
            {success && <p className="text-sm text-green-600 pt-2">{success}</p>}
            
            <div className="pt-2">
              <button
                type="submit"
                disabled={!!success}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors disabled:bg-slate-400"
              >
                Reset Password
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;