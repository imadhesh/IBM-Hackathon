import React from 'react';
import type { User, HistoryItem } from '../types';
import { SparklesIcon } from './icons/SparklesIcon';
import { BrainCircuitIcon } from './icons/BrainCircuitIcon';
import { FlashcardIcon } from './icons/FlashcardIcon';

interface HistoryPageProps {
  user: User;
}

const HistoryIconMap = {
    qa: <SparklesIcon className="w-5 h-5 text-purple-500" />,
    quiz: <BrainCircuitIcon className="w-5 h-5 text-blue-500" />,
    flashcards: <FlashcardIcon className="w-5 h-5 text-green-500" />,
};

const HistoryPage: React.FC<HistoryPageProps> = ({ user }) => {
    
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  return (
    <div className="container mx-auto p-4 md:p-6 h-full">
        <div className="max-w-4xl">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Activity History</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">A log of your recent study sessions.</p>
          </div>

          <div className="bg-white dark:bg-gray-900 p-4 rounded-lg shadow-md border border-slate-200 dark:border-gray-700">
            {user.history.length > 0 ? (
                <ul className="divide-y divide-slate-200 dark:divide-gray-700">
                    {user.history.map((item: HistoryItem) => (
                        <li key={item.id} className="py-4 flex items-center gap-4">
                            <div className="w-10 h-10 bg-slate-100 dark:bg-gray-800/50 rounded-full flex items-center justify-center flex-shrink-0">
                                {HistoryIconMap[item.type]}
                            </div>
                            <div className="flex-grow">
                                <p className="font-medium text-slate-700 dark:text-slate-300 truncate" title={item.content}>
                                    {item.type === 'qa' ? `Asked: "${item.content}"` : item.content}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{formatTimestamp(item.timestamp)}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="text-center py-16 text-slate-500 dark:text-slate-400">
                    <p>No activity yet.</p>
                    <p>Start asking questions or generating quizzes to see your history here.</p>
                </div>
            )}
          </div>
        </div>
    </div>
  );
};

export default HistoryPage;