
import React, { useState } from 'react';
import { generateLessonPlan } from '../services/geminiService';
import LoadingSpinner from './common/LoadingSpinner';
import Card from './common/Card';
import FileUpload from './common/FileUpload';
import ExportMenu from './common/ExportMenu';
import type { FileAttachment } from '../types';

const LessonPlanner: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [gradeLevel, setGradeLevel] = useState('ประถมศึกษาปีที่ 5');
  const [duration, setDuration] = useState('45 นาที');
  const [attachedFile, setAttachedFile] = useState<FileAttachment | null>(null);
  const [lessonPlan, setLessonPlan] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!topic) {
      setError('กรุณาใส่หัวข้อ');
      return;
    }
    setIsLoading(true);
    setError('');
    setLessonPlan('');
    try {
      // @ts-ignore: Service updated to accept optional file
      const plan = await generateLessonPlan(topic, gradeLevel, duration, attachedFile || undefined);
      setLessonPlan(plan);
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดที่ไม่คาดคิด');
    } finally {
      setIsLoading(false);
    }
  };

  // Convert Markdown-like bold to HTML for export
  const formattedContent = lessonPlan
    .replace(/\n/g, '<br/>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/- /g, '• ');

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-10 animate-fade-in">
      <header className="space-y-2">
        <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
          AI วางแผนการสอน
        </h2>
        <p className="text-lg text-slate-600 dark:text-slate-400">
          สร้างแผนการสอนที่ครบถ้วนสมบูรณ์ภายในไม่กี่วินาที พร้อมรองรับการแนบเอกสารอ้างอิง
        </p>
      </header>

      {!lessonPlan && (
        <Card className="relative overflow-hidden border-none ring-1 ring-slate-200 dark:ring-slate-800 animate-slide-up">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10 mb-6">
            <div className="space-y-2">
              <label htmlFor="topic" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">
                หัวข้อการเรียนรู้
              </label>
              <input
                type="text"
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="เช่น วัฏจักรของน้ำ"
                className="block w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-slate-900 dark:text-white placeholder-slate-400"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="gradeLevel" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">
                ระดับชั้น
              </label>
              <div className="relative">
                <select
                  id="gradeLevel"
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value)}
                  className="block w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all appearance-none text-slate-900 dark:text-white cursor-pointer"
                >
                  <option>อนุบาล</option>
                  <option>ประถมศึกษาปีที่ 1</option>
                  <option>ประถมศึกษาปีที่ 2</option>
                  <option>ประถมศึกษาปีที่ 3</option>
                  <option>ประถมศึกษาปีที่ 4</option>
                  <option>ประถมศึกษาปีที่ 5</option>
                  <option>มัธยมศึกษาตอนต้น</option>
                  <option>มัธยมศึกษาตอนปลาย</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="duration" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">
                ระยะเวลา
              </label>
              <input
                type="text"
                id="duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="เช่น 45 นาที"
                className="block w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-slate-900 dark:text-white placeholder-slate-400"
              />
            </div>
          </div>

          <div className="mb-8">
            <FileUpload 
              onFileSelect={setAttachedFile} 
              label="แนบเอกสารประกอบ (เช่น หลักสูตร, หนังสือเรียน PDF)"
            />
          </div>
          
          <div className="mt-8">
            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="w-full md:w-auto min-w-[200px] inline-flex justify-center items-center px-8 py-4 border border-transparent text-base font-bold rounded-xl shadow-lg shadow-primary-500/30 text-white bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:translate-y-[-2px]"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner />
                  <span className="ml-2">กำลังเขียนแผนการสอน...</span>
                </>
              ) : (
                <>
                  <span className="mr-2">✨</span> สร้างแผนการสอน
                </>
              )}
            </button>
          </div>
          {error && (
            <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-xl text-red-600 dark:text-red-400 flex items-center animate-fade-in">
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}
        </Card>
      )}

      {isLoading && (
        <Card className="animate-pulse">
          <div className="space-y-6">
            <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-full w-1/3"></div>
            <div className="space-y-3">
              <div className="h-4 bg-slate-100 dark:bg-slate-800/50 rounded-full w-full"></div>
              <div className="h-4 bg-slate-100 dark:bg-slate-800/50 rounded-full w-5/6"></div>
              <div className="h-4 bg-slate-100 dark:bg-slate-800/50 rounded-full w-4/6"></div>
            </div>
            <div className="space-y-3 pt-4">
              <div className="h-4 bg-slate-100 dark:bg-slate-800/50 rounded-full w-11/12"></div>
              <div className="h-4 bg-slate-100 dark:bg-slate-800/50 rounded-full w-full"></div>
              <div className="h-4 bg-slate-100 dark:bg-slate-800/50 rounded-full w-3/4"></div>
            </div>
          </div>
        </Card>
      )}

      {lessonPlan && (
        <div className="animate-slide-up">
          <div className="flex justify-between items-center mb-4">
             <button 
                onClick={() => setLessonPlan('')}
                className="flex items-center gap-2 text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 transition-colors font-medium"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                ถอยกลับ
              </button>

              {/* Top Export Menu */}
              <ExportMenu 
                title={`แผนการสอน_${topic}`} 
                content={formattedContent}
              />
          </div>

          <Card className="border-t-4 border-t-primary-500">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center">
                <span className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg mr-3 text-primary-600 dark:text-primary-400">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </span>
                แผนการสอน
              </h3>
              <button 
                onClick={() => navigator.clipboard.writeText(lessonPlan)}
                className="text-sm text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 transition-colors flex items-center px-3 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                คัดลอก
              </button>
            </div>
            <div className="prose prose-lg prose-slate dark:prose-invert max-w-none font-sans">
                <div dangerouslySetInnerHTML={{ __html: formattedContent }} />
            </div>

            {/* Bottom Export Menu */}
            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <ExportMenu 
                    title={`แผนการสอน_${topic}`} 
                    content={formattedContent}
                />
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default LessonPlanner;
