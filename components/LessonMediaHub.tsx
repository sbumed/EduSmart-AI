
import React, { useState } from 'react';
import LessonPlanner from './LessonPlanner';
import QuizMaker from './QuizMaker';
import type { SubTool } from '../types';

const LessonMediaHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SubTool>('plan');

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-center p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl max-w-md mx-auto">
        <button
          onClick={() => setActiveTab('plan')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'plan'
              ? 'bg-white dark:bg-slate-700 text-primary-600 dark:text-primary-400 shadow-sm'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          📖 แผนการสอน
        </button>
        <button
          onClick={() => setActiveTab('quiz')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'quiz'
              ? 'bg-white dark:bg-slate-700 text-primary-600 dark:text-primary-400 shadow-sm'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          📝 แบบทดสอบ
        </button>
      </div>

      <div className="mt-6">
        {activeTab === 'plan' ? <LessonPlanner /> : <QuizMaker />}
      </div>
    </div>
  );
};

export default LessonMediaHub;
