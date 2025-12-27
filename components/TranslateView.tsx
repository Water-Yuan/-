import React, { useState, useCallback } from 'react';
import { translateText } from '../services/geminiService';
import { TranslationRecord } from '../types';
import { generateCSV, downloadCSV } from '../utils/csvUtils';
import { DownloadIcon, TranslateIcon } from './Icons';

interface TranslateViewProps {
  history: TranslationRecord[];
  setHistory: React.Dispatch<React.SetStateAction<TranslationRecord[]>>;
}

const TranslateView: React.FC<TranslateViewProps> = ({ history, setHistory }) => {
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastResult, setLastResult] = useState<TranslationRecord | null>(null);

  const handleTranslate = async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setLastResult(null);
    try {
      const result = await translateText(inputText);
      
      const newRecord: TranslationRecord = {
        id: Date.now().toString(),
        original: result.original,
        translation: result.translation,
        timestamp: Date.now(),
      };

      setLastResult(newRecord);
      setHistory(prev => [newRecord, ...prev]);
      setInputText(''); 
    } catch (error) {
      alert("Translation failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (history.length === 0) return;
    const csvContent = generateCSV(history);
    downloadCSV(csvContent, `lingua-bridge-history-${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Input Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
        <label htmlFor="translate-input" className="block text-sm font-semibold text-slate-700 mb-2">
          Enter text (Chinese or English)
        </label>
        <div className="relative">
          <textarea
            id="translate-input"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
               if (e.key === 'Enter' && !e.shiftKey) {
                 e.preventDefault();
                 handleTranslate();
               }
            }}
            placeholder="e.g., 你好 or Hello"
            className="w-full h-32 p-4 text-lg bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none outline-none"
          />
          <button
            onClick={handleTranslate}
            disabled={isLoading || !inputText.trim()}
            className="absolute bottom-4 right-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg font-medium shadow-md transition-all flex items-center gap-2"
          >
            {isLoading ? (
              <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
            ) : (
              <>
                <TranslateIcon />
                <span>Translate</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Result Card (Most Recent) */}
      {lastResult && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 p-6 animate-fade-in">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <span className="text-xs font-bold text-blue-500 uppercase tracking-wide">Original</span>
              <p className="mt-1 text-xl text-slate-800 font-medium">{lastResult.original}</p>
            </div>
            <div className="hidden md:block w-px bg-blue-200"></div>
            <div className="flex-1">
              <span className="text-xs font-bold text-indigo-500 uppercase tracking-wide">Translation</span>
              <p className="mt-1 text-xl text-indigo-900 font-medium">{lastResult.translation}</p>
            </div>
          </div>
        </div>
      )}

      {/* History Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800">Translation History</h2>
          <button
            onClick={handleDownload}
            disabled={history.length === 0}
            className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800 disabled:text-slate-400 transition-colors"
          >
            <DownloadIcon />
            Export CSV
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">Original</th>
                <th className="px-6 py-4 font-semibold">Translation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={2} className="px-6 py-12 text-center text-slate-400">
                    No history yet. Try translating something above!
                  </td>
                </tr>
              ) : (
                history.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-slate-700">{record.original}</td>
                    <td className="px-6 py-4 text-slate-900 font-medium">{record.translation}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TranslateView;