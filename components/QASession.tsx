import React, { useState, useEffect, useRef } from 'react';
import type { StudyMateResponse, QuizData, FlashcardData } from '../types';
import { SendIcon } from './icons/SendIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { BrainCircuitIcon } from './icons/BrainCircuitIcon';
import { FlashcardIcon } from './icons/FlashcardIcon';
import { AnswerDisplay } from './AnswerDisplay';
import { QuizDisplay } from './QuizDisplay';
import { FlashcardDisplay } from './FlashcardDisplay';
import { MicrophoneIcon } from './icons/MicrophoneIcon';

// Add type definitions for the Web Speech API to fix TypeScript errors.
// These interfaces are based on the MDN documentation for the Web Speech API.
interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  readonly confidence: number;
  readonly transcript: string;
}

interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => any) | null;
  onstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onend: ((this: SpeechRecognition, ev: Event) => any) | null;
  start(): void;
  stop(): void;
}

interface SpeechRecognitionStatic {
  new(): SpeechRecognition;
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionStatic;
    webkitSpeechRecognition?: SpeechRecognitionStatic;
  }
}

interface QASessionProps {
  question: string;
  setQuestion: (question: string) => void;
  answer: StudyMateResponse | null;
  isLoading: boolean;
  error: string | null;
  onAsk: () => void;
  onGenerateQuiz: () => void;
  isQuizLoading: boolean;
  quizData: QuizData | null;
  quizError: string | null;
  onGenerateFlashcards: () => void;
  isFlashcardLoading: boolean;
  flashcardData: FlashcardData | null;
  flashcardError: string | null;
}

type Mode = 'qa' | 'quiz' | 'flashcards';

export const QASession: React.FC<QASessionProps> = ({
  question,
  setQuestion,
  answer,
  isLoading,
  error,
  onAsk,
  onGenerateQuiz,
  isQuizLoading,
  quizData,
  quizError,
  onGenerateFlashcards,
  isFlashcardLoading,
  flashcardData,
  flashcardError,
}) => {
  const [mode, setMode] = useState<Mode>('qa');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            setIsListening(true);
        };
        recognition.onend = () => {
            setIsListening(false);
        };
        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            setIsListening(false);
        };
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setQuestion(transcript);
        };
        recognitionRef.current = recognition;
    }

    return () => {
        recognitionRef.current?.stop();
    };
  }, [setQuestion]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
        alert("Speech recognition is not supported in this browser.");
        return;
    }
    if (isListening) {
        recognitionRef.current.stop();
    } else {
        recognitionRef.current.start();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onAsk();
    }
  };

  const TabButton: React.FC<{ active: boolean, onClick: () => void, children: React.ReactNode, icon: React.ReactNode }> = ({ active, onClick, children, icon }) => (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-3 font-semibold transition-colors duration-200 ${
        active
          ? 'text-purple-600 dark:text-purple-400 border-b-2 border-purple-600 dark:border-purple-400'
          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
      }`}
    >
      {icon}
      {children}
    </button>
  );

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg border border-slate-200 dark:border-gray-700 shadow-sm flex flex-col h-full">
      <div className="border-b border-slate-200 dark:border-gray-700 flex flex-wrap">
        <TabButton active={mode === 'qa'} onClick={() => setMode('qa')} icon={<SparklesIcon className="w-5 h-5" />}>
          Q&A
        </TabButton>
        <TabButton active={mode === 'quiz'} onClick={() => setMode('quiz')} icon={<BrainCircuitIcon className="w-5 h-5" />}>
          Quiz Challenge
        </TabButton>
        <TabButton active={mode === 'flashcards'} onClick={() => setMode('flashcards')} icon={<FlashcardIcon className="w-5 h-5" />}>
          Flashcards
        </TabButton>
      </div>

      <div className="flex-grow p-4 md:p-6 space-y-6 overflow-y-auto">
        {mode === 'qa' && (
          <AnswerDisplay answer={answer} isLoading={isLoading} />
        )}
        {mode === 'quiz' && (
          <QuizDisplay 
            onGenerateQuiz={onGenerateQuiz}
            isQuizLoading={isQuizLoading}
            quizData={quizData}
            quizError={quizError}
          />
        )}
        {mode === 'flashcards' && (
            <FlashcardDisplay
                onGenerateFlashcards={onGenerateFlashcards}
                isFlashcardLoading={isFlashcardLoading}
                flashcardData={flashcardData}
                flashcardError={flashcardError}
            />
        )}
      </div>

      {mode === 'qa' && (
        <div className="p-4 border-t border-slate-200 dark:border-gray-700 mt-auto bg-slate-50/50 dark:bg-black rounded-b-lg">
          {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
          <div className="flex items-center gap-3 bg-white dark:bg-gray-800 rounded-lg border border-slate-300 dark:border-gray-700 focus-within:ring-2 focus-within:ring-purple-500 transition-shadow">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about your material..."
              disabled={isLoading}
              className="w-full bg-transparent p-3 focus:outline-none text-slate-800 dark:text-slate-200 placeholder-slate-500 dark:placeholder-slate-400 disabled:opacity-50"
            />
            {recognitionRef.current && (
                <button
                    onClick={toggleListening}
                    disabled={isLoading}
                    className={`p-3 text-slate-500 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 disabled:hover:text-slate-500 disabled:opacity-50 transition-colors ${isListening ? 'text-red-500' : ''}`}
                    aria-label={isListening ? 'Stop listening' : 'Start listening'}
                    title={isListening ? 'Stop listening' : 'Ask with voice'}
                >
                    <MicrophoneIcon className={`w-5 h-5 ${isListening ? 'animate-pulse' : ''}`} />
                </button>
            )}
            <button
              onClick={onAsk}
              disabled={isLoading}
              className="p-3 text-slate-500 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 disabled:hover:text-slate-500 disabled:opacity-50 transition-colors"
              aria-label="Ask question"
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-slate-600 dark:text-slate-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <SendIcon className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};