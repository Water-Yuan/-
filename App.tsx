import React, { useState } from 'react';
import TranslateView from './components/TranslateView';
import QuizView from './components/QuizView';
import { TranslationRecord, ViewMode } from './types';
import { TranslateIcon, QuizIcon } from './components/Icons';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>('translate');
  const [history, setHistory] = useState<TranslationRecord[]>([]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                L
              </div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">LinguaBridge</h1>
            </div>
            
            <nav className="flex space-x-1 bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => setView('translate')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  view === 'translate'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <TranslateIcon />
                Translate
              </button>
              <button
                onClick={() => setView('quiz')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  view === 'quiz'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <QuizIcon />
                Quiz Mode
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-fade-in-up">
            {view === 'translate' ? (
              <TranslateView history={history} setHistory={setHistory} />
            ) : (
              <QuizView />
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6">
        <div className="max-w-6xl mx-auto px-4 text-center text-slate-400 text-sm">
          &copy; {new Date().getFullYear()} LinguaBridge. Powered by Gemini.
        </div>
      </footer>
    </div>
  );
};

export default App;