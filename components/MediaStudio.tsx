
import React, { useState } from 'react';
import Card from './common/Card';
import LoadingSpinner from './common/LoadingSpinner';
import ExportMenu from './common/ExportMenu';
import { generateImage, generateVideo, editImageWithAI } from '../services/geminiService';
import type { SubTool } from '../types';

const MediaStudio: React.FC = () => {
  const [mode, setMode] = useState<SubTool | null>(null);
  const [prompt, setPrompt] = useState('');
  const [resultUrl, setResultUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // For Image Editing
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const switchMode = (newMode: SubTool | null) => {
      setMode(newMode);
      setPrompt('');
      setResultUrl('');
      setSelectedImage(null);
      setIsLoading(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!mode) return;
    if (!prompt && mode !== 'image-edit') return;
    if (mode === 'image-edit' && (!prompt || !selectedImage)) return;

    setIsLoading(true);
    setResultUrl('');
    
    try {
      let url = '';
      if (mode === 'image-gen') {
        url = await generateImage(prompt);
      } else if (mode === 'video-gen') {
        if (window.aistudio && !await window.aistudio.hasSelectedApiKey()) {
            await window.aistudio.openSelectKey();
             if (!await window.aistudio.hasSelectedApiKey()) {
                 alert("กรุณาเลือก API Key ก่อนใช้งาน Video Generation");
                 setIsLoading(false);
                 return;
             }
        }
        url = await generateVideo(prompt);
      } else if (mode === 'image-edit' && selectedImage) {
         const base64 = selectedImage.split(',')[1];
         url = await editImageWithAI(base64, prompt);
      }
      setResultUrl(url);
    } catch (error) {
      console.error(error);
      alert('เกิดข้อผิดพลาดในการสร้างสื่อ');
    } finally {
      setIsLoading(false);
    }
  };

  // Generate export content for image results
  const getExportContent = () => {
      if (!resultUrl || mode === 'video-gen') return '';
      
      let html = `<h2>Media Generation Result</h2>`;
      html += `<p><strong>Type:</strong> ${mode === 'image-gen' ? 'Text-to-Image' : 'Image Editing'}</p>`;
      html += `<p><strong>Prompt:</strong> ${prompt}</p>`;
      html += `<br/><img src="${resultUrl}" style="max-width: 100%; border: 1px solid #ccc;" />`;
      
      return html;
  };

  // Render Main Menu (3 Big Cards)
  if (!mode) {
      return (
        <div className="max-w-6xl mx-auto animate-fade-in pb-10">
             <header className="text-center mb-10 space-y-2">
                <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  สตูดิโอสื่อ AI
                </h2>
                <p className="text-lg text-slate-600 dark:text-slate-400">
                  สร้างสรรค์สื่อการสอนระดับมืออาชีพด้วยพลัง AI
                </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Image Gen Card */}
                <button onClick={() => setMode('image-gen')} className="group text-left focus:outline-none h-full">
                    <Card className="h-full hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 border-transparent hover:border-purple-400 relative overflow-hidden bg-white dark:bg-slate-900 flex flex-col">
                        <div className="w-16 h-16 rounded-2xl bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center text-4xl mb-6 shadow-sm">
                           🖼
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-purple-600 transition-colors">สร้างภาพประกอบ</h3>
                        <p className="text-slate-500 dark:text-slate-400 leading-relaxed flex-grow">
                           เนรมิตภาพวาด ภาพถ่าย หรือภาพกราฟิกสำหรับสื่อการสอน เพียงแค่พิมพ์คำบรรยาย
                        </p>
                        <div className="mt-6 flex items-center text-purple-600 font-semibold">
                            เริ่มสร้างเลย <span className="ml-2 transition-transform group-hover:translate-x-1">→</span>
                        </div>
                         <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl group-hover:bg-purple-500/20 transition-colors"></div>
                    </Card>
                </button>

                {/* Video Gen Card */}
                <button onClick={() => setMode('video-gen')} className="group text-left focus:outline-none h-full">
                    <Card className="h-full hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 border-transparent hover:border-pink-400 relative overflow-hidden bg-white dark:bg-slate-900 flex flex-col">
                        <div className="w-16 h-16 rounded-2xl bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 flex items-center justify-center text-4xl mb-6 shadow-sm">
                           🎬
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-pink-600 transition-colors">สร้างวิดีโอสั้น</h3>
                        <p className="text-slate-500 dark:text-slate-400 leading-relaxed flex-grow">
                           สร้างวิดีโอภาพเคลื่อนไหว 1080p จากข้อความ (Veo) เพื่อดึงดูดความสนใจนักเรียน
                        </p>
                        <div className="mt-6 flex items-center text-pink-600 font-semibold">
                            เริ่มสร้างเลย <span className="ml-2 transition-transform group-hover:translate-x-1">→</span>
                        </div>
                        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-pink-500/10 rounded-full blur-3xl group-hover:bg-pink-500/20 transition-colors"></div>
                    </Card>
                </button>

                {/* Image Edit Card */}
                <button onClick={() => setMode('image-edit')} className="group text-left focus:outline-none h-full">
                    <Card className="h-full hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 border-transparent hover:border-indigo-400 relative overflow-hidden bg-white dark:bg-slate-900 flex flex-col">
                        <div className="w-16 h-16 rounded-2xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-4xl mb-6 shadow-sm">
                           ✏️
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-indigo-600 transition-colors">แก้ไขภาพ AI</h3>
                        <p className="text-slate-500 dark:text-slate-400 leading-relaxed flex-grow">
                           ปรับแต่ง ลบ หรือเพิ่มเติมองค์ประกอบในรูปภาพที่มีอยู่แล้วด้วยคำสั่ง AI
                        </p>
                        <div className="mt-6 flex items-center text-indigo-600 font-semibold">
                            เริ่มสร้างเลย <span className="ml-2 transition-transform group-hover:translate-x-1">→</span>
                        </div>
                        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-colors"></div>
                    </Card>
                </button>
            </div>
        </div>
      );
  }

  // Render Tool Interface
  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button 
                onClick={() => switchMode(null)}
                className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-500 border border-slate-200 dark:border-slate-700 shadow-sm transition-colors flex items-center gap-2 font-medium"
            >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                ถอยกลับ
            </button>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
                <span className="text-3xl">
                    {mode === 'image-gen' && '🖼'}
                    {mode === 'video-gen' && '🎬'}
                    {mode === 'image-edit' && '✏️'}
                </span>
                {mode === 'image-gen' && 'สร้างภาพประกอบสื่อ'}
                {mode === 'video-gen' && 'สร้างวิดีโอสั้น (Veo)'}
                {mode === 'image-edit' && 'แก้ไขภาพด้วย AI'}
            </h2>
          </div>
          
          {/* Top Export Button */}
          {resultUrl && mode !== 'video-gen' && (
             <ExportMenu title="AI_Generated_Image" content={getExportContent()} />
          )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card className="h-full">
            {mode === 'image-edit' && (
               <div className="mb-6">
                 <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">1. อัปโหลดภาพต้นฉบับ</label>
                 <div className="relative group">
                    <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"/>
                    <div className={`border-2 border-dashed rounded-xl p-4 text-center transition-all ${selectedImage ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50 dark:border-slate-700'}`}>
                        {selectedImage ? (
                            <img src={selectedImage} alt="Preview" className="max-h-40 mx-auto rounded-lg shadow-sm" />
                        ) : (
                            <div className="py-4 text-slate-400">
                                <div className="text-2xl mb-2">📤</div>
                                <span className="text-sm">คลิกเพื่อเลือกรูปภาพ</span>
                            </div>
                        )}
                    </div>
                 </div>
               </div>
            )}

            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {mode === 'image-edit' ? '2. คำสั่งแก้ไขภาพ' : 'คำอธิบาย (Prompt)'}
            </label>
            <textarea
              rows={6}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3 mb-4 focus:ring-2 focus:ring-purple-500 outline-none transition-all"
              placeholder={mode === 'video-gen' ? 'เช่น A cinematic drone shot of a futuristic school...' : 'บรรยายสิ่งที่ต้องการอย่างละเอียด...'}
            />
            
            <button
              onClick={handleGenerate}
              disabled={isLoading || !prompt || (mode === 'image-edit' && !selectedImage)}
              className={`w-full py-3.5 text-white rounded-xl font-bold shadow-lg disabled:opacity-50 flex justify-center items-center transition-all transform active:scale-95 ${
                  mode === 'video-gen' 
                  ? 'bg-gradient-to-r from-pink-500 to-rose-500 shadow-pink-500/30' 
                  : mode === 'image-edit'
                  ? 'bg-gradient-to-r from-indigo-500 to-blue-500 shadow-indigo-500/30'
                  : 'bg-gradient-to-r from-purple-600 to-pink-600 shadow-purple-500/30'
              }`}
            >
              {isLoading ? <LoadingSpinner /> : (
                  <>
                    <span className="mr-2">✨</span>
                    {mode === 'image-gen' ? 'สร้างรูปภาพ' : mode === 'video-gen' ? 'สร้างวิดีโอ' : 'แก้ไขรูปภาพ'}
                  </>
              )}
            </button>

             {mode === 'video-gen' && <p className="text-xs text-slate-400 mt-3 text-center bg-slate-50 dark:bg-slate-800 p-2 rounded-lg">💡 วิดีโออาจใช้เวลาสร้าง 1-2 นาที โปรดรอสักครู่</p>}
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="h-full flex flex-col items-center justify-center min-h-[500px] bg-slate-50 dark:bg-slate-900/50 border-dashed border-2 border-slate-200 dark:border-slate-800 relative overflow-hidden">
            {isLoading ? (
               <div className="text-center z-10">
                 <LoadingSpinner />
                 <p className="mt-4 text-slate-500 font-medium animate-pulse">AI กำลังร่ายมนตร์...</p>
               </div>
            ) : resultUrl ? (
              <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                {mode === 'video-gen' ? (
                    <div className="w-full flex-1 flex items-center justify-center bg-black rounded-xl overflow-hidden">
                        <video controls autoPlay loop className="max-w-full max-h-full" src={resultUrl} />
                    </div>
                ) : (
                    <div className="relative group w-full flex-1 flex items-center justify-center">
                        <img src={resultUrl} alt="Generated" className="max-w-full max-h-full rounded-xl shadow-2xl object-contain" />
                        <a 
                          href={resultUrl} 
                          download={`ai-generated-${Date.now()}.png`}
                          className="absolute bottom-4 right-4 bg-white text-slate-900 px-4 py-2 rounded-full font-bold shadow-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 hover:bg-slate-50"
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          ดาวน์โหลด
                        </a>
                    </div>
                )}

                {/* Bottom Export Menu */}
                {mode !== 'video-gen' && (
                   <div className="w-full flex justify-center pt-4 border-t border-slate-200 dark:border-slate-700">
                       <ExportMenu title="AI_Generated_Image" content={getExportContent()} />
                   </div>
                )}
              </div>
            ) : (
              <div className="text-center text-slate-400 z-10">
                <div className="text-6xl mb-4 opacity-50">
                    {mode === 'video-gen' ? '🎬' : '🎨'}
                </div>
                <p className="text-lg font-medium">พื้นที่แสดงผลงาน</p>
                <p className="text-sm opacity-70">ผลงานที่คุณสร้างจะปรากฏที่นี่</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MediaStudio;
