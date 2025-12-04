
import React, { useState } from 'react';
import Card from './common/Card';
import LoadingSpinner from './common/LoadingSpinner';
import FileUpload from './common/FileUpload';
import ExportMenu from './common/ExportMenu';
import { generateAdminDoc } from '../services/geminiService';
import type { FileAttachment } from '../types';

const AdminDocs: React.FC = () => {
  const [docType, setDocType] = useState('บันทึกข้อความ');
  const [details, setDetails] = useState('');
  const [attachedFile, setAttachedFile] = useState<FileAttachment | null>(null);
  const [result, setResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!details && !attachedFile) return;
    setIsLoading(true);
    try {
      // @ts-ignore: Service updated
      const text = await generateAdminDoc(docType, details, attachedFile || undefined);
      setResult(text);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // Convert whitespace to HTML for export
  const formattedContent = result.replace(/\n/g, '<br/>');

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
       <header className="space-y-2 text-center">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white">ธุรการ & เอกสาร</h2>
        <p className="text-slate-500 dark:text-slate-400">ผู้ช่วยร่างหนังสือราชการ โครงการ และเอกสารต่างๆ</p>
      </header>

      {!result && (
        <Card className="animate-slide-up">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">ประเภทเอกสาร</label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3"
                  >
                    <option>บันทึกข้อความ (ภายใน)</option>
                    <option>หนังสือราชการ (ภายนอก)</option>
                    <option>โครงการโรงเรียน</option>
                    <option>รายงานการประชุม</option>
                    <option>จดหมายเชิญผู้ปกครอง</option>
                  </select>
               </div>
               <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">รายละเอียด / เนื้อหาที่ต้องการ</label>
                  <textarea
                    rows={4}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    className="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3"
                    placeholder="ระบุรายละเอียด เช่น เรื่อง, เรียนใคร, เนื้อหาสำคัญ..."
                  />
               </div>
            </div>

            <div>
              <FileUpload 
                 onFileSelect={setAttachedFile} 
                 label="แนบไฟล์อ้างอิง (เช่น บันทึกเดิม, เอกสารแนบ)"
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={isLoading || (!details && !attachedFile)}
              className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold shadow-lg shadow-primary-500/30 disabled:opacity-50 flex justify-center items-center"
            >
              {isLoading ? <LoadingSpinner /> : '⚡ สร้างเอกสาร'}
            </button>
          </div>
        </Card>
      )}

      {result && (
        <div className="animate-slide-up">
          <div className="flex justify-between items-center mb-4">
             <button 
                onClick={() => setResult('')}
                className="flex items-center gap-2 text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 transition-colors font-medium"
             >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                ถอยกลับ
             </button>

             {/* Top Export Menu */}
             <ExportMenu 
                title={`${docType}`} 
                content={formattedContent}
             />
          </div>

          <Card className="bg-white border-t-4 border-t-primary-500">
            <div className="flex justify-between mb-4">
              <h3 className="font-bold text-lg">ผลลัพธ์</h3>
              <button onClick={() => navigator.clipboard.writeText(result)} className="text-primary-600 text-sm">คัดลอก</button>
            </div>
            <div className="prose prose-slate dark:prose-invert max-w-none whitespace-pre-wrap font-sans">
              {result}
            </div>

            {/* Bottom Export Menu */}
            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <ExportMenu 
                    title={`${docType}`} 
                    content={formattedContent}
                />
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AdminDocs;
