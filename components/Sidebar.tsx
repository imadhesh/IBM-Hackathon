import React from 'react';
import type { User } from '../types';
import { LayoutDashboardIcon } from './icons/LayoutDashboardIcon';
import { CalendarIcon } from './icons/CalendarIcon';
import { HistoryIcon } from './icons/HistoryIcon';
import { UsersIcon } from './icons/UsersIcon';
import { LogOutIcon } from './icons/LogOutIcon';
import { BookTextIcon } from './icons/BookTextIcon';

interface SidebarProps {
  user: User;
  currentPage: string;
  onNavigate: (page: 'app' | 'dashboard' | 'planner' | 'history' | 'community') => void;
  onLogout: () => void;
  isOpen: boolean;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
  isSidebarOpen: boolean;
}> = ({ icon, label, isActive, onClick, isSidebarOpen }) => (
  <button
    onClick={onClick}
    title={isSidebarOpen ? '' : label}
    className={`flex items-center w-full gap-3 px-4 py-3 rounded-md text-left transition-colors ${
      isActive
        ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 font-semibold'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-gray-800 hover:text-slate-900 dark:hover:text-slate-100'
    } ${!isSidebarOpen ? 'justify-center' : ''}`}
  >
    {icon}
    <span className={`transition-opacity duration-200 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 sr-only'}`}>{label}</span>
  </button>
);

export const Sidebar: React.FC<SidebarProps> = ({ user, currentPage, onNavigate, onLogout, isOpen }) => {
  return (
    <aside className={`fixed top-0 left-0 h-full bg-white dark:bg-gray-950 border-r border-slate-200 dark:border-gray-800 flex flex-col p-4 shadow-sm z-20 transition-all duration-300
      ${isOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64 lg:w-20 lg:translate-x-0'}`}>
      
      {/* Spacer to align with header height */}
      <div className="h-16 flex-shrink-0" />

      <nav className="flex-grow space-y-2">
        <NavItem
          icon={<BookTextIcon className="w-5 h-5 flex-shrink-0" />}
          label="Study Session"
          isActive={currentPage === 'app'}
          onClick={() => onNavigate('app')}
          isSidebarOpen={isOpen}
        />
        <NavItem
          icon={<LayoutDashboardIcon className="w-5 h-5 flex-shrink-0" />}
          label="Dashboard"
          isActive={currentPage === 'dashboard'}
          onClick={() => onNavigate('dashboard')}
          isSidebarOpen={isOpen}
        />
        <NavItem
          icon={<CalendarIcon className="w-5 h-5 flex-shrink-0" />}
          label="Planner"
          isActive={currentPage === 'planner'}
          onClick={() => onNavigate('planner')}
          isSidebarOpen={isOpen}
        />
        <NavItem
          icon={<HistoryIcon className="w-5 h-5 flex-shrink-0" />}
          label="History"
          isActive={currentPage === 'history'}
          onClick={() => onNavigate('history')}
          isSidebarOpen={isOpen}
        />
        <NavItem
          icon={<UsersIcon className="w-5 h-5 flex-shrink-0" />}
          label="Community"
          isActive={currentPage === 'community'}
          onClick={() => onNavigate('community')}
          isSidebarOpen={isOpen}
        />
      </nav>

      <div className="mt-auto">
        <button
          onClick={onLogout}
          title={isOpen ? '' : 'Log Out'}
          className={`flex items-center w-full gap-3 px-4 py-3 rounded-md text-left text-slate-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400 transition-colors ${!isOpen ? 'justify-center' : ''}`}
        >
          <LogOutIcon className="w-5 h-5 flex-shrink-0" />
          <span className={`transition-opacity duration-200 ${isOpen ? 'opacity-100' : 'opacity-0 sr-only'}`}>Log Out</span>
        </button>
      </div>
    </aside>
  );
};