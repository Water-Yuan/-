import React, { useState, useRef } from 'react';
import { parseCSV } from '../utils/csvUtils';
import { QuizItem } from '../types';
import { CheckIcon, UploadIcon, XIcon } from './Icons';

const QuizView: React.FC = () => {
  const [questions, setQuestions] = useState<QuizItem[]>([]);
  const [fileLoaded, setFileLoaded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const parsed = parseCSV(text);
      setQuestions(parsed);
      setFileLoaded(true);
    };
    reader.readAsText(file);
  };

  const handleAnswerChange = (id: string, val: string) => {
    setQuestions(prev => prev.map(q => q.id === id ? { ...q, userAnswer: val, isSubmitted: false } : q));
  };

  const handleSubmitAnswer = (id: string) => {
    setQuestions(prev => prev.map(q => {
      if (q.id === id) {
        // Normalize for comparison: trim, lowercase, remove punctuation for lenient check
        const normalize = (str: string) => str.trim().toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "");
        const isCorrect = normalize(q.userAnswer) === normalize(q.correctAnswer);
        return { ...q, isSubmitted: true, isCorrect };
      }
      return q;
    }));
  };

  const handleReset = () => {
    setQuestions([]);
    setFileLoaded(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  if (!fileLoaded) {
    return (
      <div className="max-w-2xl mx-auto mt-12">
        <div 
          className="border-2 border-dashed border-slate-300 rounded-2xl p-12 text-center bg-slate-50 hover:bg-blue-50 hover:border-blue-300 transition-colors cursor-pointer group"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
            <UploadIcon />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">Upload CSV Quiz</h3>
          <p className="text-slate-500 mb-6">Select a CSV file generated from the Translator to start your quiz.</p>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            accept=".csv" 
            className="hidden" 
          />
          <button className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium shadow-sm hover:bg-blue-700 pointer-events-none">
            Choose File
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200 sticky top-4 z-10">
        <h2 className="text-lg font-bold text-slate-800">Quiz Mode <span className="text-slate-400 font-normal ml-2">({questions.length} questions)</span></h2>
        <button 
          onClick={handleReset}
          className="text-sm font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-lg transition-colors"
        >
          Upload Different File
        </button>
      </div>

      <div className="space-y-4 pb-12">
        {questions.map((q, index) => (
          <div key={q.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 transition-all hover:shadow-md">
            <div className="flex flex-col gap-4">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Question {index + 1}</span>
                <p className="text-lg font-medium text-slate-800 mt-1">{q.question}</p>
              </div>
              
              <div className="flex gap-2">
                <input
                  type="text"
                  value={q.userAnswer}
                  onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                  disabled={q.isSubmitted && q.isCorrect}
                  placeholder="Type your translation..."
                  className={`flex-1 p-3 border rounded-lg outline-none transition-all ${
                    q.isSubmitted 
                      ? q.isCorrect 
                        ? "bg-green-50 border-green-200 text-green-900" 
                        : "bg-red-50 border-red-200 text-red-900"
                      : "bg-slate-50 border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  }`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSubmitAnswer(q.id);
                  }}
                />
                <button
                  onClick={() => handleSubmitAnswer(q.id)}
                  className="bg-slate-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-slate-800 transition-colors"
                >
                  Submit
                </button>
              </div>

              {q.isSubmitted && (
                <div className={`flex items-start gap-3 p-3 rounded-lg ${q.isCorrect ? 'bg-green-50' : 'bg-red-50'}`}>
                  <div className="mt-0.5">
                    {q.isCorrect ? <CheckIcon /> : <XIcon />}
                  </div>
                  <div>
                    <p className={`font-semibold ${q.isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                      {q.isCorrect ? 'Correct!' : 'Incorrect'}
                    </p>
                    {!q.isCorrect && (
                      <p className="text-sm text-slate-600 mt-1">
                        Answer: <span className="font-medium">{q.correctAnswer}</span>
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuizView;