import React from 'react';

interface PasswordStrengthIndicatorProps {
  strength: number; // 0 (none) to 5 (strongest)
}

export const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({ strength }) => {
  const strengthLevels = [
    { label: 'Very Weak', color: 'bg-red-500' }, // strength 1
    { label: 'Weak', color: 'bg-orange-500' }, // strength 2
    { label: 'Medium', color: 'bg-yellow-500' }, // strength 3
    { label: 'Strong', color: 'bg-green-500' }, // strength 4
    { label: 'Very Strong', color: 'bg-emerald-500' }, // strength 5
  ];
  const barCount = 5;
  const currentLevel = strength > 0 ? strengthLevels[strength - 1] : null;

  return (
    <div className="mt-2 h-6">
      <div className="flex w-full h-2 bg-slate-200 dark:bg-gray-700 rounded-full overflow-hidden gap-1">
        {Array.from({ length: barCount }).map((_, index) => (
          <div
            key={index}
            className={`w-1/5 h-full rounded-full transition-colors ${
              strength > index ? currentLevel?.color : 'bg-slate-200 dark:bg-gray-700'
            }`}
          />
        ))}
      </div>
      {currentLevel && (
        <p className={`text-xs font-semibold mt-1 text-right transition-opacity ${
            currentLevel.color.replace('bg-', 'text-')
        }`}>
          {currentLevel.label}
        </p>
      )}
    </div>
  );
};