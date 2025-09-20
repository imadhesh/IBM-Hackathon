import React from 'react';
import type { User } from '../types';
import { HelpCircleIcon } from './icons/HelpCircleIcon';
import { BrainCircuitIcon } from './icons/BrainCircuitIcon';
import { LayersIcon } from './icons/LayersIcon';

interface DashboardPageProps {
  user: User;
}

const StatCard: React.FC<{ title: string; value: number; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-sm border border-slate-200 dark:border-gray-700 flex items-center gap-4">
        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/50 rounded-full flex items-center justify-center">
            {icon}
        </div>
        <div>
            <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{value}</p>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
        </div>
    </div>
);

const DashboardPage: React.FC<DashboardPageProps> = ({ user }) => {
  return (
    <div className="container mx-auto p-4 md:p-6 h-full">
        <div className="max-w-4xl">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Dashboard</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Here's a summary of your activity, {user.name}.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard 
                title="Questions Asked"
                value={user.stats.questionsAsked}
                icon={<HelpCircleIcon className="w-6 h-6 text-purple-600 dark:text-purple-400" />}
            />
            <StatCard 
                title="Quizzes Generated"
                value={user.stats.quizzesGenerated}
                icon={<BrainCircuitIcon className="w-6 h-6 text-purple-600 dark:text-purple-400" />}
            />
            <StatCard 
                title="Flashcards Generated"
                value={user.stats.flashcardsGenerated}
                icon={<LayersIcon className="w-6 h-6 text-purple-600 dark:text-purple-400" />}
            />
          </div>
        </div>
    </div>
  );
};

export default DashboardPage;