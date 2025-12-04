
import React, { useState } from 'react';
import { generateQuiz } from '../services/geminiService';
import type { Quiz, QuizQuestion, FileAttachment } from '../types';
import LoadingSpinner from './common/LoadingSpinner';
import Card from './common/Card';
import FileUpload from './common/FileUpload';
import ExportMenu from './common/ExportMenu';

const QuestionDisplay: React.FC<{ question: QuizQuestion; index: number }> = ({ question, index }) => {
  const [showAnswer, setShowAnswer] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  return (
    <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 transition-all hover:shadow-md">
      <div className="flex items-start gap-4">
        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-400 flex items-center justify-center font-bold text-sm">
          {index + 1}
        </span>
        <div className="flex-1">
          <h4 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">{question.question}</h4>
          <div className="space-y-3">
            {question.options.map((option, i) => {
              let optionClass = "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50";
              
              if (showAnswer) {
                if (option === question.correctAnswer) {
                  optionClass = "border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-800 text-green-700 dark:text-green-400";
                } else if (selectedOption === option) {
                  optionClass = "border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800 text-red-700 dark:text-red-400";
                }
              } else if (selectedOption === option) {
                optionClass = "border-primary-500 ring-1 ring-primary-500 bg-primary-50 dark:bg-primary-900/20";
              }

              return (
                <button
                  key={i}
                  onClick={() => !showAnswer && setSelectedOption(option)}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center justify-between group ${optionClass}`}
                  disabled={showAnswer}
                >
                  <span>{option}</span>
                  {showAnswer && option === question.correctAnswer && (
                    <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
          
          <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700/50">
            <button 
              onClick={() => setShowAnswer(!showAnswer)} 
              className={`text-sm font-medium flex items-center transition-colors ${
                showAnswer 
                  ? 'text-slate-500 hover:text-slate-700' 
                  : 'text-primary-600 hover:text-primary-700'
              }`}
            >
              {showAnswer ? (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                  ซ่อนคำตอบ
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  แสดงเฉลย
                </>
              )}
            </button>
            {showAnswer && <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">เฉลยแล้ว</span>}
          </div>
        </div>
      </div>
    </div>
  );
};

const QuizMaker: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState('ปานกลาง');
  const [attachedFile, setAttachedFile] = useState<FileAttachment | null>(null);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!topic && !attachedFile) {
      setError('กรุณาใส่หัวข้อ หรือแนบไฟล์เอกสาร');
      return;
    }
    setIsLoading(true);
    setError('');
    setQuiz(null);
    try {
      // @ts-ignore: Service updated
      const response = await generateQuiz(topic || "จากไฟล์ที่แนบ", numQuestions, difficulty, attachedFile || undefined);
      const quizData = JSON.parse(response.text);
      setQuiz(quizData);
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดที่ไม่คาดคิด');
    } finally {
      setIsLoading(false);
    }
  };

  // Helper to convert quiz object to HTML string for export
  const getQuizHTML = () => {
     if (!quiz) return '';
     let html = `<h2 style="text-align:center; margin-bottom: 20px;">แบบทดสอบ: ${quiz.topic}</h2>`;
     quiz.questions.forEach((q, i) => {
         html += `<div style="margin-bottom: 20px; page-break-inside: avoid;">
            <p style="font-weight: bold; margin-bottom: 10px;">ข้อที่ ${i + 1}: ${q.question}</p>
            <ul style="list-style-type: none; padding-left: 0;">
                ${q.options.map((opt, idx) => `<li style="margin-bottom: 5px;">${String.fromCharCode(97 + idx)}. ${opt}</li>`).join('')}
            </ul>
            <p style="font-size: 0.9em; color: #666; margin-top: 5px;"><i>(เฉลย: ${q.correctAnswer})</i></p>
         </div>`;
     });
     return html;
  };
  
  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-10 animate-fade-in">
      <header className="space-y-2">
        <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">AI สร้างแบบทดสอบ</h2>
        <p className="text-lg text-slate-600 dark:text-slate-400">สร้างควิซและแบบฝึกหัดจากหัวข้อ หรือแนบไฟล์หนังสือเรียน</p>
      </header>
      
      {!quiz && (
        <Card className="relative overflow-hidden border-none ring-1 ring-slate-200 dark:ring-slate-800 animate-slide-up">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10 mb-6">
            <div className="space-y-2">
              <label htmlFor="quiz-topic" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">หัวข้อแบบทดสอบ</label>
              <input
                type="text"
                id="quiz-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="เช่น การสังเคราะห์ด้วยแสง"
                className="block w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-slate-900 dark:text-white placeholder-slate-400"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="num-questions" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">จำนวนข้อ</label>
              <div className="relative">
                <input
                  type="number"
                  id="num-questions"
                  value={numQuestions}
                  min="1"
                  max="20"
                  onChange={(e) => setNumQuestions(parseInt(e.target.value, 10))}
                  className="block w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-slate-900 dark:text-white"
                />
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400">
                  ข้อ
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="difficulty" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">ระดับความยาก</label>
              <div className="relative">
                <select
                  id="difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="block w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all appearance-none text-slate-900 dark:text-white cursor-pointer"
                >
                  <option>ง่าย</option>
                  <option>ปานกลาง</option>
                  <option>ยาก</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-8">
            <FileUpload 
              onFileSelect={setAttachedFile} 
              label="แนบเอกสารเนื้อหา (เช่น บทความ, หนังสือเรียน PDF) เพื่อให้ออกข้อสอบตามเนื้อหา"
            />
          </div>

          <div className="mt-8">
            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="w-full md:w-auto min-w-[200px] inline-flex justify-center items-center px-8 py-4 border border-transparent text-base font-bold rounded-xl shadow-lg shadow-indigo-500/30 text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:translate-y-[-2px]"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner />
                  <span className="ml-2">กำลังออกข้อสอบ...</span>
                </>
              ) : (
                <>
                  <span className="mr-2">✍️</span> สร้างแบบทดสอบ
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
      
      {quiz && (
        <div className="animate-slide-up space-y-6">
          <div className="flex justify-between items-center mb-4">
             <button 
                onClick={() => setQuiz(null)}
                className="flex items-center gap-2 text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 transition-colors font-medium"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                ถอยกลับ
              </button>

              {/* Top Export Menu */}
              <ExportMenu 
                title={`แบบทดสอบ_${quiz.topic}`} 
                content={getQuizHTML()}
              />
          </div>

          <div className="flex items-center space-x-4 px-2">
            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800"></div>
            <h3 className="text-xl font-semibold text-slate-500 dark:text-slate-400">
              แบบทดสอบ: <span className="text-slate-900 dark:text-white">{quiz.topic}</span>
            </h3>
            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800"></div>
          </div>
          
          <div className="grid gap-6">
            {quiz.questions.map((q, index) => (
              <QuestionDisplay key={index} question={q} index={index} />
            ))}
          </div>

          {/* Bottom Export Menu */}
          <div className="mt-8 flex justify-end p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
             <ExportMenu 
                title={`แบบทดสอบ_${quiz.topic}`} 
                content={getQuizHTML()}
              />
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizMaker;
