import React from 'react';
import type { User } from '../types';
import { UserIcon } from './icons/UserIcon';
import { ThemeToggle } from './ThemeToggle';
import { MenuIcon } from './icons/MenuIcon';
import { NeonBookIcon } from './icons/NeonBookIcon';

interface HeaderProps {
  user: User | null;
  onProfileClick: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ user, onProfileClick, theme, toggleTheme, onToggleSidebar }) => {
  return (
    <header className="bg-white/80 dark:bg-gray-950/80 backdrop-blur-sm sticky top-0 z-30 border-b border-slate-200 dark:border-purple-900">
      <div className="px-4 md:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
            <button 
                onClick={onToggleSidebar}
                className="p-2 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="Toggle sidebar"
            >
                <MenuIcon className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-2">
              <NeonBookIcon className="w-8 h-8 flex-shrink-0" />
              <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight whitespace-nowrap hidden sm:block">
                SmartNotes <span className="text-purple-600 dark:text-purple-400">AI</span>
              </h1>
            </div>
        </div>

        {user && (
            <div className="flex items-center gap-1 sm:gap-2">
                <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
                <button onClick={onProfileClick} className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors p-2 rounded-md" title="Profile">
                   {user.profilePictureUrl ? (
                        <img src={user.profilePictureUrl} alt="Profile" className="w-8 h-8 rounded-full object-cover" />
                   ) : (
                        <div className="w-8 h-8 bg-slate-200 dark:bg-gray-800 rounded-full flex items-center justify-center">
                            <UserIcon className="w-5 h-5" />
                        </div>
                   )}
                    <span className="text-sm font-medium hidden sm:inline">{user.name}</span>
                </button>
            </div>
        )}
      </div>
    </header>
  );
};