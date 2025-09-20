// --- START OF REPLACEMENT App.tsx CODE ---

import React, { useState, useCallback, useEffect } from 'react';
import { StudyContextProvider } from './components/StudyContextProvider';
import { QASession } from './components/QASession';
import { Header } from './components/Header';
// NOTE: We are keeping the original Gemini service for Quiz/Flashcards
import { getAnswerFromContext, generateQuizFromContext, generateFlashcardsFromContext } from './services/geminiService'; 
// This is our new service for the IBM/Hugging Face model
import { getAnswerFromGranite } from './services/ibmAiService'; 
import * as pdfjs from 'pdfjs-dist';
import type { StudyMateResponse, QuizData, FlashcardData, User, UserStats, HistoryItem, PlannerTask, CommunityPost, PostComment } from './types';
import LoginPage from './components/LoginPage';
import SignUpPage from './components/SignUpPage';
import ProfilePage from './components/ProfilePage';
import DashboardPage from './components/DashboardPage';
import StudyPlannerPage from './components/StudyPlannerPage';
import HistoryPage from './components/HistoryPage';
import EmailVerificationPage from './components/EmailVerificationPage';
import CommunityPage from './components/CommunityPage';
import { Sidebar } from './components/Sidebar';
import ForgotPasswordPage from './components/ForgotPasswordPage';
import ResetPasswordPage from './components/ResetPasswordPage';

// ======================================================================================
// === THIS IS THE DEFINITIVE FIX FOR THE PDF ERROR ===
// It tells the PDF library to load the worker file from our new 'public' folder,
// guaranteeing that the API and Worker versions always match.
pdfjs.GlobalWorkerOptions.workerSrc = `/pdf.worker.mjs`;
// ======================================================================================

type Page = 'login' | 'signup' | 'app' | 'profile' | 'dashboard' | 'planner' | 'history' | 'emailVerification' | 'community' | 'forgotPassword' | 'resetPassword';
type Theme = 'light' | 'dark';

const App: React.FC = () => {
  const [context, setContext] = useState<string>('');
  const [question, setQuestion] = useState<string>('');
  const [answer, setAnswer] = useState<StudyMateResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [isQuizLoading, setIsQuizLoading] = useState<boolean>(false);
  const [quizError, setQuizError] = useState<string | null>(null);

  const [flashcardData, setFlashcardData] = useState<FlashcardData | null>(null);
  const [isFlashcardLoading, setIsFlashcardLoading] = useState<boolean>(false);
  const [flashcardError, setFlashcardError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState<Page>('login');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userToVerify, setUserToVerify] = useState<string | null>(null);
  const [emailToReset, setEmailToReset] = useState<string | null>(null);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>([]);

  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const storedTheme = localStorage.getItem('theme');
      if (storedTheme === 'dark' || storedTheme === 'light') {
        return storedTheme;
      }
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    } catch (e) {
      // Fallback
    }
    return 'light';
  });
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 1024) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('theme', theme);
    } catch (e) {
      console.error("Could not save theme to localStorage", e);
    }
  }, [theme]);
  
  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };
  
  const toggleSidebar = () => {
    setIsSidebarOpen(prev => !prev);
  };

  useEffect(() => {
    try {
      const storedPosts = localStorage.getItem('studyMateCommunityPosts');
      if (storedPosts) {
        setCommunityPosts(JSON.parse(storedPosts));
      }
    } catch (e) {
      console.error("Could not load community posts from localStorage", e);
    }
  }, []);

  const updateUserInLocalStorage = (user: User) => {
    try {
      const storedUsers = localStorage.getItem('studyMateUsers');
      const users = storedUsers ? JSON.parse(storedUsers) : {};
      if (users[user.email]) {
        users[user.email] = {
            ...users[user.email],
            ...user,
        };
        localStorage.setItem('studyMateUsers', JSON.stringify(users));
      }
    } catch (e) {
      console.error("Could not update user in localStorage", e);
    }
  };

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('studyMateUser');
      if (storedUser) {
        const parsedUser: { email: string } = JSON.parse(storedUser);
        const storedUsers = localStorage.getItem('studyMateUsers');
        const users = storedUsers ? JSON.parse(storedUsers) : {};
        const userData = users[parsedUser.email];
        if (userData && userData.isVerified) {
            setCurrentUser({
                name: userData.name,
                email: parsedUser.email,
                isVerified: userData.isVerified,
                profilePictureUrl: userData.profilePictureUrl,
                mobile: userData.mobile,
                dob: userData.dob,
                education: userData.education,
                location: userData.location,
                stats: userData.stats || { questionsAsked: 0, quizzesGenerated: 0, flashcardsGenerated: 0 },
                history: userData.history || [],
                planner: userData.planner || {},
            });
            setCurrentPage('app');
        }
      }
    } catch (e) {
      console.error("Failed to parse user from localStorage", e);
      localStorage.removeItem('studyMateUser');
    }
  }, []);
  
  const addHistoryItem = useCallback((item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    setCurrentUser(prevUser => {
        if (!prevUser) return null;
        const newItem: HistoryItem = { ...item, id: Date.now().toString(), timestamp: new Date().toISOString() };
        const updatedHistory = [newItem, ...prevUser.history].slice(0, 50);
        const updatedUser = { ...prevUser, history: updatedHistory };
        updateUserInLocalStorage(updatedUser);
        return updatedUser;
    });
  }, []);

  const handleStatUpdate = useCallback((stat: keyof UserStats) => {
    setCurrentUser(prevUser => {
        if (!prevUser) return null;
        const updatedStats = { ...prevUser.stats, [stat]: prevUser.stats[stat] + 1 };
        const updatedUser = { ...prevUser, stats: updatedStats };
        updateUserInLocalStorage(updatedUser);
        return updatedUser;
    });
  }, []);


  const handleAskQuestion = useCallback(async () => {
    if (!context.trim()) {
      setError('Please provide your study material first.');
      return;
    }
    if (!question.trim()) {
      setError('Please enter a question.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnswer(null);

    try {
      // This now calls our backend server (Hugging Face or IBM Cloud)
      const result = await getAnswerFromGranite(context, question);
      setAnswer({ answer: result.answer, context_used: context });
      handleStatUpdate('questionsAsked');
      addHistoryItem({ type: 'qa', content: question });
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [context, question, handleStatUpdate, addHistoryItem]);

  const handleGenerateQuiz = useCallback(async () => {
    if (!context.trim()) {
      setQuizError('Please provide your study material first to generate a quiz.');
      return;
    }

    setIsQuizLoading(true);
    setQuizError(null);
    setQuizData(null);

    try {
      // This still uses Gemini as we didn't change it
      const result = await generateQuizFromContext(context, 15);
      setQuizData(result);
      handleStatUpdate('quizzesGenerated');
      addHistoryItem({ type: 'quiz', content: 'Generated a new quiz' });
    } catch (err) {
      console.error(err);
      setQuizError(err instanceof Error ? err.message : 'An unknown error occurred while generating the quiz.');
    } finally {
      setIsQuizLoading(false);
    }
  }, [context, handleStatUpdate, addHistoryItem]);

  const handleGenerateFlashcards = useCallback(async () => {
    if (!context.trim()) {
      setFlashcardError('Please provide your study material first to generate flashcards.');
      return;
    }

    setIsFlashcardLoading(true);
    setFlashcardError(null);
    setFlashcardData(null);

    try {
      // This still uses Gemini as we didn't change it
      const result = await generateFlashcardsFromContext(context, 10);
      setFlashcardData(result);
      handleStatUpdate('flashcardsGenerated');
      addHistoryItem({ type: 'flashcards', content: 'Generated a new flashcard deck' });
    } catch (err) {
      console.error(err);
      setFlashcardError(err instanceof Error ? err.message : 'An unknown error occurred while generating flashcards.');
    } finally {
      setIsFlashcardLoading(false);
    }
  }, [context, handleStatUpdate, addHistoryItem]);
  
  const handleUpdatePlanner = (newPlanner: { [date: string]: PlannerTask[] }) => {
    setCurrentUser(prevUser => {
        if (!prevUser) return null;
        const updatedUser = { ...prevUser, planner: newPlanner };
        updateUserInLocalStorage(updatedUser);
        return updatedUser;
    });
  };

  const handleUpdateUser = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    updateUserInLocalStorage(updatedUser);
  };

  const handleLogin = useCallback((user: User) => {
    setCurrentUser(user);
    localStorage.setItem('studyMateUser', JSON.stringify({ email: user.email }));
    setCurrentPage('app');
  }, []);

  const handleStartVerification = useCallback((email: string) => {
    setUserToVerify(email);
    setCurrentPage('emailVerification');
  }, []);

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
    localStorage.removeItem('studyMateUser');
    setContext('');
    setQuestion('');
    setAnswer(null);
    setError(null);
    setQuizData(null);
    setQuizError(null);
    setFlashcardData(null);
    setFlashcardError(null);
    setCurrentPage('login');
  }, []);
  
  const handleCreatePost = (post: Omit<CommunityPost, 'id' | 'timestamp' | 'comments'>) => {
    const newPost: CommunityPost = { ...post, id: Date.now().toString(), timestamp: new Date().toISOString(), comments: [] };
    const updatedPosts = [newPost, ...communityPosts];
    setCommunityPosts(updatedPosts);
    localStorage.setItem('studyMateCommunityPosts', JSON.stringify(updatedPosts));
  };
  
  const handleAddComment = (postId: string, comment: Omit<PostComment, 'id' | 'timestamp'>) => {
    const newComment: PostComment = { ...comment, id: Date.now().toString(), timestamp: new Date().toISOString() };
    const updatedPosts = communityPosts.map(post => {
        if (post.id === postId) {
            return { ...post, comments: [...post.comments, newComment] };
        }
        return post;
    });
    setCommunityPosts(updatedPosts);
    localStorage.setItem('studyMateCommunityPosts', JSON.stringify(updatedPosts));
  };

  const navigateTo = (page: Page) => setCurrentPage(page);

  const handleStartPasswordReset = (email: string) => {
    const storedUsers = localStorage.getItem('studyMateUsers');
    const users = storedUsers ? JSON.parse(storedUsers) : {};
    if (!users[email]) {
        return false;
    }
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(`Password Reset OTP for ${email} is: ${otp}`);
    localStorage.setItem('studyMatePasswordReset', JSON.stringify({ email, otp, timestamp: Date.now() }));
    setEmailToReset(email);
    navigateTo('resetPassword');
    return true;
  };

  const mainAppPages: Page[] = ['app', 'dashboard', 'planner', 'history', 'community'];

  if (!mainAppPages.includes(currentPage) && currentPage !== 'profile') {
    if (currentPage === 'login') return <LoginPage onLogin={handleLogin} onNavigateToSignUp={() => navigateTo('signup')} onNeedsVerification={handleStartVerification} onNavigateToForgotPassword={() => navigateTo('forgotPassword')} />;
    if (currentPage === 'signup') return <SignUpPage onStartVerification={handleStartVerification} onNavigateToLogin={() => navigateTo('login')} />;
    if (currentPage === 'emailVerification') return <EmailVerificationPage email={userToVerify!} onVerifySuccess={handleLogin} onNavigateToLogin={() => navigateTo('login')} />;
    if (currentPage === 'forgotPassword') return <ForgotPasswordPage onStartReset={handleStartPasswordReset} onNavigateToLogin={() => navigateTo('login')} />;
    if (currentPage === 'resetPassword') return <ResetPasswordPage email={emailToReset!} onNavigateToLogin={() => navigateTo('login')} />;
  }

  if (currentPage === 'profile') {
    return <ProfilePage user={currentUser!} onLogout={handleLogout} onBackToApp={() => navigateTo('app')} onUpdateUser={handleUpdateUser} />;
  }
  
  const renderPage = () => {
      switch (currentPage) {
          case 'dashboard': return <DashboardPage user={currentUser!} />;
          case 'planner': return <StudyPlannerPage user={currentUser!} onUpdatePlanner={handleUpdatePlanner} />;
          case 'history': return <HistoryPage user={currentUser!} />;
          case 'community': return <CommunityPage user={currentUser!} posts={communityPosts} onCreatePost={handleCreatePost} onAddComment={handleAddComment} />;
          case 'app':
          default:
              return (
                <>
                  <div className="flex-grow container mx-auto p-4 md:p-6 flex flex-col lg:flex-row gap-6 lg:gap-8">
                    <div className="w-full lg:w-1/2 flex flex-col">
                        <StudyContextProvider context={context} setContext={setContext} />
                    </div>
                    <div className="w-full lg:w-1/2 flex flex-col">
                        <QASession
                          question={question}
                          setQuestion={setQuestion}
                          answer={answer}
                          isLoading={isLoading}
                          error={error}
                          onAsk={handleAskQuestion}
                          onGenerateQuiz={handleGenerateQuiz}
                          isQuizLoading={isQuizLoading}
                          quizData={quizData}
                          quizError={quizError}
                          onGenerateFlashcards={handleGenerateFlashcards}
                          isFlashcardLoading={isFlashcardLoading}
                          flashcardData={flashcardData}
                          flashcardError={flashcardError}
                        />
                    </div>
                  </div>
                  <footer className="text-center p-4 text-xs text-slate-500 dark:text-gray-500">
                    <p>Powered by AI. For educational purposes only.</p>
                  </footer>
                </>
              );
      }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex dark:bg-black dark:text-gray-300">
      <Sidebar user={currentUser!} currentPage={currentPage} onNavigate={(page) => navigateTo(page as Page)} onLogout={handleLogout} isOpen={isSidebarOpen} />
      {isSidebarOpen && <div onClick={toggleSidebar} className="fixed inset-0 bg-black/50 z-10 lg:hidden" aria-hidden="true"></div>}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${isSidebarOpen ? 'lg:pl-64' : 'lg:pl-20'}`}>
          <Header user={currentUser} onProfileClick={() => navigateTo('profile')} theme={theme} toggleTheme={toggleTheme} onToggleSidebar={toggleSidebar} />
          <main className="flex-grow flex flex-col overflow-y-auto">
            {renderPage()}
          </main>
      </div>
    </div>
  );
};

export default App;

// --- END OF REPLACEMENT App.tsx CODE ---