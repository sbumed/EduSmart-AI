
import React, { useState, useEffect } from 'react';
import FileUpload from './common/FileUpload';
import type { GallerySlide, FileAttachment } from '../types';

interface GalleryEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  slides: GallerySlide[];
  onSave: (slides: GallerySlide[]) => void;
}

const GalleryEditModal: React.FC<GalleryEditModalProps> = ({ 
  isOpen, 
  onClose, 
  slides,
  onSave 
}) => {
  const [localSlides, setLocalSlides] = useState<GallerySlide[]>([]);

  useEffect(() => {
    if (isOpen) {
      setLocalSlides([...slides]);
    }
  }, [isOpen, slides]);

  const handleAddSlide = () => {
    setLocalSlides([
      ...localSlides,
      {
        url: 'https://via.placeholder.com/800x400?text=New+Image',
        title: 'กิจกรรมใหม่',
        subtitle: 'คำบรรยายกิจกรรม'
      }
    ]);
  };

  const handleRemoveSlide = (index: number) => {
    const newSlides = [...localSlides];
    newSlides.splice(index, 1);
    setLocalSlides(newSlides);
  };

  const handleChange = (index: number, field: keyof GallerySlide, value: string) => {
    const newSlides = [...localSlides];
    newSlides[index] = { ...newSlides[index], [field]: value };
    setLocalSlides(newSlides);
  };

  const handleFileSelect = (index: number, file: FileAttachment | null) => {
    if (file) {
      const dataUri = `data:${file.mimeType};base64,${file.data}`;
      handleChange(index, 'url', dataUri);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(localSlides);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-50 dark:bg-slate-900 flex flex-col animate-slide-up">
      
      {/* Header Fixed Top */}
      <div className="h-16 bg-gradient-to-r from-pink-600 to-orange-600 flex items-center justify-between px-4 md:px-8 shrink-0 shadow-md z-20">
        <div className="flex items-center gap-3">
            <button 
                onClick={onClose}
                className="p-2 -ml-2 text-white/80 hover:text-white hover:bg-white/20 rounded-full transition-colors"
                title="ย้อนกลับ"
            >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
            </button>
            <h3 className="text-white font-bold text-xl tracking-tight">จัดการแกลเลอรี่ภาพกิจกรรม</h3>
        </div>
        
        <button 
            onClick={onClose}
            className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors"
        >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
        </button>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-8">
        <div className="max-w-5xl mx-auto pb-20">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 mb-6">
                <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2 pb-4 border-b border-slate-100 dark:border-slate-700">
                    <span className="text-pink-500">🖼️</span> รายการรูปภาพทั้งหมด ({localSlides.length})
                </h4>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    {localSlides.map((slide, index) => (
                        <div key={index} className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm relative group transition-all hover:shadow-md hover:border-pink-300 dark:hover:border-pink-800">
                             <button
                                type="button"
                                onClick={() => handleRemoveSlide(index)}
                                className="absolute top-4 right-4 p-2 bg-white dark:bg-slate-800 text-red-500 border border-slate-200 dark:border-slate-700 hover:bg-red-50 hover:border-red-200 rounded-lg transition-colors shadow-sm z-10"
                                title="ลบรูปภาพนี้"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                            
                            <div className="flex flex-col lg:flex-row gap-6">
                                <div className="w-full lg:w-64 shrink-0">
                                    <div className="aspect-video rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-700 mb-3 border border-slate-300 dark:border-slate-600 shadow-inner relative group/img">
                                        <img src={slide.url} alt="Preview" className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/10 transition-colors"></div>
                                    </div>
                                    <div>
                                        <FileUpload 
                                            label="เปลี่ยนรูปภาพ" 
                                            onFileSelect={(f) => handleFileSelect(index, f)}
                                            accept="image/*"
                                        />
                                    </div>
                                </div>
                                <div className="flex-1 space-y-4">
                                    <div className="absolute -top-3 -left-3 w-8 h-8 bg-slate-800 text-white text-sm font-bold rounded-full flex items-center justify-center shadow-md border-2 border-white dark:border-slate-700">
                                        {index + 1}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">หัวข้อกิจกรรม (Title)</label>
                                        <input
                                            type="text"
                                            value={slide.title}
                                            onChange={(e) => handleChange(index, 'title', e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-pink-500 outline-none text-base transition-shadow shadow-sm"
                                            placeholder="ระบุชื่อกิจกรรม"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">คำบรรยายเพิ่มเติม (Subtitle)</label>
                                        <input
                                            type="text"
                                            value={slide.subtitle}
                                            onChange={(e) => handleChange(index, 'subtitle', e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-pink-500 outline-none text-base transition-shadow shadow-sm"
                                            placeholder="รายละเอียดสั้นๆ เกี่ยวกับกิจกรรม"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={handleAddSlide}
                        className="w-full py-5 border-3 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl text-slate-500 hover:border-pink-500 hover:text-pink-600 hover:bg-pink-50 dark:hover:bg-pink-900/10 transition-all flex items-center justify-center gap-3 font-bold text-lg group"
                    >
                        <div className="p-2 bg-slate-200 dark:bg-slate-700 rounded-full group-hover:bg-pink-200 dark:group-hover:bg-pink-900 transition-colors">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                            </svg>
                        </div>
                        เพิ่มรูปภาพกิจกรรมใหม่
                    </button>
                </form>
            </div>
        </div>
      </div>

      {/* Footer Fixed Bottom */}
      <div className="p-4 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 shrink-0 z-20 shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.1)]">
         <div className="max-w-5xl mx-auto flex flex-col sm:flex-row gap-4">
            <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3.5 px-6 bg-slate-100 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-bold rounded-xl transition-colors text-lg"
            >
                ยกเลิก
            </button>
            <button
                onClick={handleSubmit}
                className="flex-[2] py-3.5 px-6 bg-gradient-to-r from-pink-600 to-orange-600 hover:from-pink-700 hover:to-orange-700 text-white font-bold rounded-xl shadow-lg shadow-pink-500/30 transition-transform active:scale-95 text-lg flex items-center justify-center gap-2"
            >
                <span>บันทึกการเปลี่ยนแปลง</span>
                <span className="bg-white/20 px-2 py-0.5 rounded-md text-sm font-normal">{localSlides.length} รูป</span>
            </button>
         </div>
      </div>

    </div>
  );
};

export default GalleryEditModal;
