import React, { useState, useMemo, useEffect, useRef } from 'react';
import type { QuizData } from '../types';
import { BrainCircuitIcon } from './icons/BrainCircuitIcon';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { XCircleIcon } from './icons/XCircleIcon';
import { TrophyIcon } from './icons/TrophyIcon';
import { TimerIcon } from './icons/TimerIcon';

interface QuizDisplayProps {
  onGenerateQuiz: () => void;
  isQuizLoading: boolean;
  quizData: QuizData | null;
  quizError: string | null;
}

export const QuizDisplay: React.FC<QuizDisplayProps> = ({ onGenerateQuiz, isQuizLoading, quizData, quizError }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showResults, setShowResults] = useState(false);
  
  const [timeElapsed, setTimeElapsed] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (quizData && !showResults) {
      timerRef.current = window.setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [quizData, showResults]);

  useEffect(() => {
    // Reset state when new quiz data arrives
    if (quizData) {
      setCurrentQuestionIndex(0);
      setUserAnswers([]);
      setSelectedOption(null);
      setIsAnswered(false);
      setShowResults(false);
      setTimeElapsed(0);
    }
  }, [quizData]);

  const score = useMemo(() => {
    if (!quizData) return 0;
    return userAnswers.reduce((total, answer, index) => {
      return answer === quizData[index].answer ? total + 1 : total;
    }, 0);
  }, [userAnswers, quizData]);

  const handleOptionSelect = (option: string) => {
    if (isAnswered) return;
    setSelectedOption(option);
  };

  const handleSubmitAnswer = () => {
    if (!selectedOption) return;
    setUserAnswers([...userAnswers, selectedOption]);
    setIsAnswered(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < quizData!.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setShowResults(true);
    }
  };

  const handleRestart = () => {
    onGenerateQuiz();
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const currentQuestion = quizData?.[currentQuestionIndex];

  if (isQuizLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center">
        <svg className="animate-spin h-10 w-10 text-purple-600 dark:text-purple-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="mt-4 text-slate-600 dark:text-slate-300 font-semibold">Generating your quiz...</p>
        <p className="text-slate-500 dark:text-slate-400 text-sm">This may take a moment.</p>
      </div>
    );
  }

  if (showResults) {
    const percentage = Math.round((score / quizData!.length) * 100);
    return (
        <div className="flex flex-col items-center justify-center h-full text-center p-4">
            <TrophyIcon className={`w-12 h-12 sm:w-16 sm:h-16 mb-4 ${percentage >= 70 ? 'text-yellow-500' : 'text-slate-400 dark:text-slate-500'}`} />
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Quiz Complete!</h3>
            
            <div className="flex flex-col md:flex-row items-center gap-6 md:gap-12 my-6">
                <div className="text-center">
                    <p className="text-lg text-slate-600 dark:text-slate-400">Your Score</p>
                    <p className="text-4xl sm:text-5xl font-bold text-purple-600 dark:text-purple-400">{percentage}%</p>
                    <p className="text-slate-500 dark:text-slate-400">{score} out of {quizData!.length} correct</p>
                </div>
                <div className="text-center">
                    <p className="text-lg text-slate-600 dark:text-slate-400">Time Taken</p>
                    <div className="flex items-center justify-center gap-2">
                         <TimerIcon className="w-8 h-8 sm:w-10 sm:h-10 text-purple-600 dark:text-purple-400" />
                         <p className="text-4xl sm:text-5xl font-bold text-purple-600 dark:text-purple-400">{formatTime(timeElapsed)}</p>
                    </div>
                </div>
            </div>
            
            <button
                onClick={handleRestart}
                className="mt-8 bg-purple-600 text-white font-semibold py-2 px-6 rounded-lg hover:bg-purple-700 transition-colors shadow-sm"
            >
                Take a New Quiz
            </button>
        </div>
    );
  }

  if (quizData && currentQuestion) {
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Question {currentQuestionIndex + 1} of {quizData.length}</p>
                <div className="flex items-center gap-2 text-sm font-semibold text-purple-600 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/50 px-3 py-1 rounded-full">
                    <TimerIcon className="w-4 h-4" />
                    <span>{formatTime(timeElapsed)}</span>
                </div>
            </div>
            <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100">{currentQuestion.question}</h3>
            <div className="space-y-3">
                {currentQuestion.options.map((option, index) => {
                    const isCorrect = option === currentQuestion.answer;
                    const isSelected = option === selectedOption;
                    let optionClass = "border-slate-300 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/30";
                    if (isAnswered) {
                        if (isCorrect) {
                            optionClass = "border-green-500 bg-green-50 dark:bg-green-900/30 text-green-800 dark:text-green-300 font-semibold";
                        } else if (isSelected && !isCorrect) {
                            optionClass = "border-red-500 bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-300 font-semibold";
                        } else {
                            optionClass = "border-slate-300 dark:border-gray-700 text-slate-500 dark:text-slate-400";
                        }
                    } else if (isSelected) {
                        optionClass = "border-purple-600 dark:border-purple-400 bg-purple-100 dark:bg-purple-900/50 ring-2 ring-purple-500";
                    }

                    return (
                        <button key={index} onClick={() => handleOptionSelect(option)} disabled={isAnswered} className={`w-full text-left p-4 border rounded-lg transition-all flex items-center gap-4 ${optionClass}`}>
                            <span className="flex-grow">{option}</span>
                            {isAnswered && isCorrect && <CheckCircleIcon className="w-6 h-6 text-green-500" />}
                            {isAnswered && isSelected && !isCorrect && <XCircleIcon className="w-6 h-6 text-red-500" />}
                        </button>
                    )
                })}
            </div>
             <div className="mt-6 text-right">
                {isAnswered ? (
                    <button onClick={handleNextQuestion} className="bg-purple-600 text-white font-semibold py-2 px-6 rounded-lg hover:bg-purple-700 transition-colors shadow-sm">
                        {currentQuestionIndex < quizData.length - 1 ? 'Next Question' : 'Show Results'}
                    </button>
                ) : (
                    <button onClick={handleSubmitAnswer} disabled={!selectedOption} className="bg-slate-700 text-white font-semibold py-2 px-6 rounded-lg hover:bg-slate-800 transition-colors disabled:bg-slate-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed shadow-sm">
                        Submit Answer
                    </button>
                )}
            </div>
        </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <BrainCircuitIcon className="w-16 h-16 mb-4 text-purple-400" />
      <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100">Test Your Knowledge</h3>
      <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-sm">Once you've uploaded your study material, you can generate a quiz to check your understanding.</p>
      <button
        onClick={onGenerateQuiz}
        className="mt-6 bg-purple-600 text-white font-semibold py-2 px-5 rounded-lg hover:bg-purple-700 transition-colors shadow-sm"
      >
        Generate Quiz
      </button>
      {quizError && <p className="text-red-500 text-sm mt-4">{quizError}</p>}
    </div>
  );
};