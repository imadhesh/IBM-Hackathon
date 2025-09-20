import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import type { StudyMateResponse } from '../types';
import { SparklesIcon } from './icons/SparklesIcon';
import { QuoteIcon } from './icons/QuoteIcon';
import { LightbulbIcon } from './icons/LightbulbIcon';
import { NotebookIcon } from './icons/NotebookIcon';
import { TagIcon } from './icons/TagIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { SpeakerIcon } from './icons/SpeakerIcon';
import { StopCircleIcon } from './icons/StopCircleIcon';

interface AnswerDisplayProps {
  answer: StudyMateResponse | null;
  isLoading: boolean;
}

const LoadingSkeleton: React.FC = () => (
  <div className="space-y-8 animate-pulse">
    <div className="space-y-3">
        <div className="h-5 bg-slate-200 dark:bg-gray-800 rounded w-1/3"></div>
        <div className="h-4 bg-slate-200 dark:bg-gray-800 rounded w-full"></div>
        <div className="h-4 bg-slate-200 dark:bg-gray-800 rounded w-5/6"></div>
    </div>
    <div className="space-y-3">
        <div className="h-5 bg-slate-200 dark:bg-gray-800 rounded w-1/4"></div>
        <div className="h-4 bg-slate-200 dark:bg-gray-800 rounded w-full"></div>
        <div className="h-4 bg-slate-200 dark:bg-gray-800 rounded w-1/2"></div>
    </div>
     <div className="space-y-3">
        <div className="h-5 bg-slate-200 dark:bg-gray-800 rounded w-1/3"></div>
        <div className="flex flex-wrap gap-2">
            <div className="h-6 bg-slate-200 dark:bg-gray-800 rounded-full w-20"></div>
            <div className="h-6 bg-slate-200 dark:bg-gray-800 rounded-full w-28"></div>
            <div className="h-6 bg-slate-200 dark:bg-gray-800 rounded-full w-24"></div>
        </div>
    </div>
    <div className="space-y-3">
        <div className="h-5 bg-slate-200 dark:bg-gray-800 rounded w-1/4"></div>
        <div className="h-10 bg-slate-200/50 dark:bg-gray-800/50 rounded w-full"></div>
    </div>
  </div>
);

const WelcomeMessage: React.FC = () => (
  <div className="text-center text-slate-500 dark:text-slate-400 h-full flex flex-col justify-center items-center p-8">
    <SparklesIcon className="w-12 h-12 mb-4 text-purple-500 dark:text-purple-400" />
    <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-200">Welcome to SmartNotes AI</h3>
    <p>1. Upload your study material on the left.</p>
    <p>2. Ask a question below to begin.</p>
  </div>
);

const AnswerSection: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div>
        <div className="flex items-center gap-2 mb-3">
            {icon}
            <h3 className="text-lg font-semibold text-purple-600 dark:text-purple-400">{title}</h3>
        </div>
        <div className="space-y-2">
            {children}
        </div>
    </div>
);

const highlightTopics = (text: string, topics: string[]) => {
    if (!topics || topics.length === 0) {
        return <>{text}</>;
    }
    const regex = new RegExp(`(${topics.join('|')})`, 'gi');
    const parts = text.split(regex);
    return (
        <>
            {parts.map((part, i) =>
                regex.test(part) ? (
                    <strong key={i} className="bg-yellow-200/50 dark:bg-yellow-500/30 font-semibold rounded">{part}</strong>
                ) : (
                    part
                )
            )}
        </>
    );
};

export const AnswerDisplay: React.FC<AnswerDisplayProps> = ({ answer, isLoading }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [spokenSentenceIndex, setSpokenSentenceIndex] = useState(-1);
  const preferredVoice = useRef<SpeechSynthesisVoice | null>(null);
  // A ref to manage the lifecycle of a speech session and prevent race conditions.
  const speechSessionRef = useRef({ id: 0 });

  const keyPointSentences = useMemo(() => answer?.keyPoints || [], [answer]);
  const shortNoteSentences = useMemo(() => answer?.shortNotes.match(/[^.!?]+[.!?]+/g) || [], [answer]);
  
  const stopSpeech = useCallback(() => {
    // Invalidate any ongoing speech session by incrementing the ID.
    // Callbacks from the old session will see the ID mismatch and stop.
    speechSessionRef.current.id++; 
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setSpokenSentenceIndex(-1);
  }, []);

  useEffect(() => {
    const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
            preferredVoice.current =
                voices.find(voice => voice.name.includes('Google') && voice.lang.startsWith('en')) ||
                voices.find(voice => voice.name.includes('Microsoft') && voice.lang.startsWith('en')) ||
                voices.find(voice => voice.localService && voice.lang.startsWith('en')) ||
                voices.find(voice => voice.lang.startsWith('en')) ||
                voices[0];
        }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    // When the component unmounts or the answer changes, stop any active speech.
    return () => {
      stopSpeech();
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [answer, stopSpeech]);

  const handleToggleSpeech = () => {
    if (!('speechSynthesis' in window) || !answer) {
      alert("Text-to-speech is not supported or there is no content to read.");
      return;
    }

    if (isSpeaking) {
      stopSpeech();
    } else {
      // Stop any previous remnants before starting a new session.
      stopSpeech();
      
      const allSentences = [...keyPointSentences, ...shortNoteSentences];
      if (allSentences.length === 0) return;
      
      // Get the ID for this new session.
      const sessionId = speechSessionRef.current.id;
      setIsSpeaking(true);
      setSpokenSentenceIndex(0);

      let sentenceIndex = 0;
      const speakNext = () => {
        // Critical check: If the session ID has changed, this is an old "zombie" call, so terminate.
        if (speechSessionRef.current.id !== sessionId) {
          return;
        }

        if (sentenceIndex >= allSentences.length) {
          stopSpeech(); // Cleanly end the session.
          return;
        }
        
        const text = allSentences[sentenceIndex];
        const utterance = new SpeechSynthesisUtterance(text);
        if (preferredVoice.current) {
            utterance.voice = preferredVoice.current;
            utterance.pitch = 1.1;
            utterance.rate = 1.1;
        }

        utterance.onend = () => {
          sentenceIndex++;
          setSpokenSentenceIndex(sentenceIndex);
          speakNext();
        };

        utterance.onerror = (e) => {
          const errorEvent = e as SpeechSynthesisErrorEvent;
          // Don't show an alert if the error was just us cancelling it.
          if (errorEvent.error !== 'canceled') {
              console.error(`SpeechSynthesis Error: ${errorEvent.error}`, e);
              alert(`Sorry, an audio error occurred: ${errorEvent.error}. Please try again.`);
          }
          // Ensure we stop this session on any error.
          if (speechSessionRef.current.id === sessionId) {
            stopSpeech();
          }
        };
        
        window.speechSynthesis.speak(utterance);
      };

      speakNext();
    }
  };

  if (isLoading) {
    return <LoadingSkeleton />;
  }
  
  const handleDownload = () => {
    if (!answer) return;

    let content = "SmartNotes AI - Generated Notes\n\n";
    content += "============================\n";
    content += "KEY POINTS\n";
    content += "============================\n\n";
    answer.keyPoints.forEach(point => {
        content += `- ${point}\n`;
    });

    content += "\n\n============================\n";
    content += "SHORT NOTES\n";
    content += "============================\n\n";
    content += answer.shortNotes;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'smartnotes-ai-notes.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!answer) {
    return <WelcomeMessage />;
  }

  const hasContentToDownload = (answer.keyPoints && answer.keyPoints.length > 0) || (answer.shortNotes && answer.shortNotes.trim() !== '');

  return (
    <div className="space-y-8">
        {hasContentToDownload && (
            <div className="flex flex-col sm:flex-row justify-end items-stretch sm:items-center gap-2">
                 <button 
                    onClick={handleToggleSpeech}
                    className="flex items-center justify-center gap-2 text-sm font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 transition-colors py-2 px-4 rounded-md bg-purple-50 dark:bg-purple-900/50 hover:bg-purple-100 dark:hover:bg-purple-900"
                    title={isSpeaking ? 'Stop Reading' : 'Read Aloud'}
                >
                    {isSpeaking ? <StopCircleIcon className="w-5 h-5"/> : <SpeakerIcon className="w-5 h-5" />}
                    <span>{isSpeaking ? 'Stop Reading' : 'Read Aloud'}</span>
                </button>
                <button 
                    onClick={handleDownload}
                    className="flex items-center justify-center gap-2 text-sm font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 transition-colors py-2 px-4 rounded-md bg-purple-50 dark:bg-purple-900/50 hover:bg-purple-100 dark:hover:bg-purple-900"
                    title="Download Notes"
                >
                    <DownloadIcon className="w-5 h-5" />
                    <span>Download Notes</span>
                </button>
            </div>
        )}

        {answer.keyPoints && answer.keyPoints.length > 0 && (
            <AnswerSection title="Key Points" icon={<LightbulbIcon className="w-5 h-5 text-purple-600 dark:text-purple-400"/>}>
                <ul className="list-disc list-inside space-y-2 text-slate-700 dark:text-slate-300">
                    {keyPointSentences.map((point, index) => (
                        <li key={index} className={`${spokenSentenceIndex === index ? 'bg-purple-100 dark:bg-purple-900/50 rounded' : ''}`}>
                          {highlightTopics(point, answer.importantTopics)}
                        </li>
                    ))}
                </ul>
            </AnswerSection>
        )}

        {answer.shortNotes && (
            <AnswerSection title="Short Notes" icon={<NotebookIcon className="w-5 h-5 text-purple-600 dark:text-purple-400"/>}>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {shortNoteSentences.map((sentence, index) => (
                    <span key={index} className={`${spokenSentenceIndex === index + keyPointSentences.length ? 'bg-purple-100 dark:bg-purple-900/50 rounded' : ''}`}>
                      {highlightTopics(sentence, answer.importantTopics)}
                    </span>
                  ))}
                </p>
            </AnswerSection>
        )}
      
        {answer.importantTopics && answer.importantTopics.length > 0 && (
            <AnswerSection title="Important Topics" icon={<TagIcon className="w-5 h-5 text-purple-600 dark:text-purple-400"/>}>
                <div className="flex flex-wrap gap-2">
                    {answer.importantTopics.map((topic, index) => (
                        <span key={index} className="bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300 text-sm font-medium px-3 py-1 rounded-full">
                            {topic}
                        </span>
                    ))}
                </div>
            </AnswerSection>
        )}

        {answer.citations && answer.citations.length > 0 && (
            <AnswerSection title="Citations" icon={<QuoteIcon className="w-5 h-5 text-purple-600 dark:text-purple-400"/>}>
                <div className="space-y-3">
                    {answer.citations.map((citation, index) => (
                    <blockquote key={index} className="border-l-4 border-slate-300 dark:border-gray-600 pl-4 py-2 bg-slate-100 dark:bg-gray-900/50 rounded-r-md text-slate-600 dark:text-slate-400 italic">
                        {citation}
                    </blockquote>
                    ))}
                </div>
            </AnswerSection>
        )}
    </div>
  );
};