import React, { useState, useEffect } from 'react';
import { NeonBookIcon } from './icons/NeonBookIcon';
import { PasswordStrengthIndicator } from './PasswordStrengthIndicator';
import { EyeIcon } from './icons/EyeIcon';
import { EyeOffIcon } from './icons/EyeOffIcon';

interface SignUpPageProps {
  onStartVerification: (email: string) => void;
  onNavigateToLogin: () => void;
}

const SignUpPage: React.FC<SignUpPageProps> = ({ onStartVerification, onNavigateToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  useEffect(() => {
    const passwordStr = password || '';
    let strength = 0;
    if (passwordStr.length > 5) strength++; // Min length met
    if (passwordStr.length > 8) strength++; // Good length
    if (/\d/.test(passwordStr)) strength++; // Has number
    if (/[a-z]/.test(passwordStr) && /[A-Z]/.test(passwordStr)) strength++; // Has mixed case
    if (/[!@#$%^&*(),.?":{}|<>]/.test(passwordStr)) strength++; // Has symbol
    
    setPasswordStrength(strength); // Max strength is 5
  }, [password]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    
    if (password.length < 6) {
        setError('Password must contain at least 6 characters.');
        return;
    }

    try {
        const storedUsers = localStorage.getItem('studyMateUsers');
        const users = storedUsers ? JSON.parse(storedUsers) : {};

        if (users[email]) {
            setError('An account with this email already exists.');
            return;
        }

        const storedPendingUsers = localStorage.getItem('studyMatePendingUsers');
        const pendingUsers = storedPendingUsers ? JSON.parse(storedPendingUsers) : {};

        if (pendingUsers[email]) {
            setError('This email is already pending verification. Please check your console for the code.');
            onStartVerification(email);
            return;
        }

        const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        
        console.log(`
          ============================================
          ✨ SmartNotes AI - Email Verification ✨
          ============================================
          Hi ${name},

          This is a SIMULATED email. In a real application, this would be sent
          to your inbox. Please use the code below to verify your account.

          Verification Code: ${verificationCode}
          
          ============================================
        `);


        // Store user data temporarily for verification
        pendingUsers[email] = { name, password, verificationCode };
        localStorage.setItem('studyMatePendingUsers', JSON.stringify(pendingUsers));

        onStartVerification(email);
    } catch (err) {
        console.error("Sign up error:", err);
        setError("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <NeonBookIcon className="w-20 h-20 mx-auto" />
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight mt-2">
            Create your Account
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Join SmartNotes AI to get started.</p>
        </div>
        <div className="bg-white dark:bg-gray-900 p-8 rounded-lg shadow-md border border-slate-200 dark:border-gray-700">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Full Name
              </label>
              <div className="mt-1">
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-600 rounded-md shadow-sm placeholder-slate-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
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
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Password
              </label>
              <div className="mt-1 relative">
                <input
                  id="password"
                  name="password"
                  type={isPasswordVisible ? 'text' : 'password'}
                  autoComplete="new-password"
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
              <PasswordStrengthIndicator strength={passwordStrength} />
            </div>
             {error && <p className="text-sm text-red-600">{error}</p>}
            <div>
              <button
                type="submit"
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors"
              >
                Create Account
              </button>
            </div>
          </form>
        </div>
        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Already have an account?{' '}
          <button onClick={onNavigateToLogin} className="font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-500 dark:hover:text-purple-300 hover:underline">
            Log in
          </button>
        </p>
      </div>
    </div>
  );
};

export default SignUpPage;