import React, { useState, useEffect } from 'react';
import type { FlashcardData } from '../types';
import { FlashcardIcon } from './icons/FlashcardIcon';
import { ArrowLeftIcon } from './icons/ArrowLeftIcon';

interface FlashcardDisplayProps {
  onGenerateFlashcards: () => void;
  isFlashcardLoading: boolean;
  flashcardData: FlashcardData | null;
  flashcardError: string | null;
}

export const FlashcardDisplay: React.FC<FlashcardDisplayProps> = ({
  onGenerateFlashcards,
  isFlashcardLoading,
  flashcardData,
  flashcardError,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [flashcardData]);

  const handleNext = () => {
    if (flashcardData && currentIndex < flashcardData.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsFlipped(false);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setIsFlipped(false);
    }
  };

  if (isFlashcardLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center">
        <svg className="animate-spin h-10 w-10 text-purple-600 dark:text-purple-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="mt-4 text-slate-600 dark:text-slate-300 font-semibold">Building your flashcards...</p>
        <p className="text-slate-500 dark:text-slate-400 text-sm">This may take a moment.</p>
      </div>
    );
  }

  if (flashcardData && flashcardData.length > 0) {
    const card = flashcardData[currentIndex];
    return (
      <div className="flex flex-col items-center justify-center h-full w-full">
        {/* Card container with perspective for 3D effect */}
        <div className="w-full max-w-lg h-64 [perspective:1000px] mb-6">
            {/* Card inner element for flipping */}
            <div 
                className={`relative w-full h-full text-center transition-transform duration-700 [transform-style:preserve-3d] ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`}
                onClick={() => setIsFlipped(!isFlipped)}
            >
                {/* Front of the card */}
                <div className="absolute w-full h-full bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-lg shadow-md flex items-center justify-center p-6 [backface-visibility:hidden]">
                    <p className="text-xl font-semibold text-slate-800 dark:text-slate-100">{card.front}</p>
                </div>
                {/* Back of the card */}
                <div className="absolute w-full h-full bg-purple-50 dark:bg-purple-900 border border-purple-200 dark:border-purple-800 rounded-lg shadow-md flex items-center justify-center p-6 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                    <p className="text-md text-slate-700 dark:text-slate-300">{card.back}</p>
                </div>
            </div>
        </div>

        <p className="text-slate-500 dark:text-slate-400 font-medium mb-4">
          Card {currentIndex + 1} of {flashcardData.length}
        </p>

        <div className="flex items-center gap-4">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="p-3 rounded-full bg-slate-200 dark:bg-gray-800 hover:bg-slate-300 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Previous card"
          >
            <ArrowLeftIcon className="w-5 h-5 text-slate-700 dark:text-slate-200" />
          </button>
          <button
            onClick={handleNext}
            disabled={currentIndex === flashcardData.length - 1}
            className="p-3 rounded-full bg-slate-200 dark:bg-gray-800 hover:bg-slate-300 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Next card"
          >
            <ArrowRightIcon className="w-5 h-5 text-slate-700 dark:text-slate-200" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <FlashcardIcon className="w-16 h-16 mb-4 text-purple-400" />
      <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Revise with Flashcards</h3>
      <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-sm">Generate a set of flashcards from your material to practice key terms and concepts.</p>
      <button
        onClick={onGenerateFlashcards}
        className="mt-6 bg-purple-600 text-white font-semibold py-2 px-5 rounded-lg hover:bg-purple-700 transition-colors shadow-sm"
      >
        Generate Flashcards
      </button>
      {flashcardError && <p className="text-red-500 text-sm mt-4">{flashcardError}</p>}
    </div>
  );
};

// A new ArrowRightIcon for navigation
const ArrowRightIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="m12 5 7 7-7 7" />
    <path d="M5 12h14" />
  </svg>
);