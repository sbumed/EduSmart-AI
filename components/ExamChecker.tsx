
import React, { useState } from 'react';
import Card from './common/Card';
import LoadingSpinner from './common/LoadingSpinner';
import ExportMenu from './common/ExportMenu';
import { gradeExamPaper } from '../services/geminiService';

const ExamChecker: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleGrade = async () => {
    if (!image) return;
    setIsLoading(true);
    try {
        // Remove header
        const base64 = image.split(',')[1];
        const text = await gradeExamPaper(base64, "ช่วยตรวจคำตอบและให้คะแนนอย่างละเอียด");
        setResult(text);
    } catch (e) {
        console.error(e);
        alert("ไม่สามารถประมวลผลภาพได้");
    } finally {
        setIsLoading(false);
    }
  };

  const handleReset = () => {
      setResult('');
      setImage(null);
  };

  // Prepare export content including the image
  const getExportContent = () => {
      let html = `<h1>ผลการตรวจข้อสอบ</h1>`;
      html += `<div>${result.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</div>`;
      if (image) {
          html += `<br/><hr/><br/><h3>ภาพกระดาษคำตอบ</h3><img src="${image}" style="max-width: 100%;" />`;
      }
      return html;
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in space-y-8">
      <header className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">AI ตรวจข้อสอบ</h2>
          <p className="text-slate-500">อัปโหลดรูปภาพกระดาษคำตอบหรือแบบฝึกหัดเพื่อให้ AI ช่วยตรวจ</p>
      </header>

      {!result && (
         <div className="animate-slide-up">
             <Card>
                <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl h-80 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900/50 relative overflow-hidden group transition-colors hover:bg-slate-100 dark:hover:bg-slate-800">
                    {image ? (
                        <img src={image} alt="Exam" className="w-full h-full object-contain" />
                    ) : (
                        <div className="text-center p-4">
                            <div className="w-20 h-20 bg-pink-100 dark:bg-pink-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="text-4xl">📸</span>
                            </div>
                            <span className="text-lg font-semibold text-slate-600 dark:text-slate-300 block mb-1">อัปโหลดกระดาษคำตอบ</span>
                            <span className="text-sm text-slate-400">รองรับไฟล์ .jpg, .png</span>
                        </div>
                    )}
                    <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                </div>
                <button 
                    onClick={handleGrade}
                    disabled={!image || isLoading}
                    className="mt-6 w-full py-4 bg-pink-600 hover:bg-pink-700 text-white rounded-xl font-bold shadow-lg shadow-pink-500/30 disabled:opacity-50 flex justify-center items-center transition-transform active:scale-95"
                >
                    {isLoading ? <LoadingSpinner /> : '🔍 ตรวจข้อสอบ'}
                </button>
            </Card>
         </div>
      )}

      {result && (
         <div className="animate-slide-up">
            <div className="flex justify-between items-center mb-4">
                <button 
                    onClick={handleReset}
                    className="flex items-center gap-2 text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 transition-colors font-medium"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    ถอยกลับ / ตรวจใบใหม่
                </button>

                {/* Top Export Menu */}
                <ExportMenu title="ผลการตรวจข้อสอบ" content={getExportContent()} />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="h-full max-h-[600px] flex items-center justify-center bg-black/5 dark:bg-black/50">
                    <img src={image || ''} alt="Original Exam" className="max-w-full max-h-full object-contain rounded-lg" />
                </Card>
                <Card className="h-full min-h-[400px] border-t-4 border-t-pink-500 flex flex-col">
                    <h3 className="font-bold text-xl mb-4 border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
                        <span className="text-pink-500">✅</span> ผลการตรวจ
                    </h3>
                    <div className="prose prose-sm md:prose-base dark:prose-invert overflow-y-auto max-h-[500px] pr-2 custom-scrollbar flex-1">
                        <div dangerouslySetInnerHTML={{ __html: result.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                    </div>

                    {/* Bottom Export Menu */}
                    <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                        <ExportMenu title="ผลการตรวจข้อสอบ" content={getExportContent()} />
                    </div>
                </Card>
            </div>
         </div>
      )}
    </div>
  );
};

export default ExamChecker;
