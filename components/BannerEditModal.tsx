
import React, { useState, useEffect } from 'react';
import Card from './common/Card';
import FileUpload from './common/FileUpload';
import type { FileAttachment, BannerConfig } from '../types';

interface BannerEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: BannerConfig;
  onSave: (config: BannerConfig) => void;
}

const fontOptions = [
  { value: 'Prompt', label: 'Prompt (มาตรฐาน)' },
  { value: 'Sarabun', label: 'Sarabun (ทางการ)' },
  { value: 'Chakra Petch', label: 'Chakra Petch (ทันสมัย/Tech)' },
  { value: 'Mali', label: 'Mali (ลายมือ/น่ารัก)' },
  { value: 'Krub', label: 'Krub (โมเดิร์น)' },
];

const sizeOptions = [
  { value: 'text-base sm:text-lg', label: 'เล็ก (Small)' },
  { value: 'text-lg sm:text-xl', label: 'กลาง (Medium)' },
  { value: 'text-lg sm:text-2xl md:text-3xl', label: 'ใหญ่ (Large)' },
  { value: 'text-xl sm:text-3xl md:text-4xl', label: 'ใหญ่มาก (Extra Large)' },
  { value: 'text-2xl sm:text-4xl md:text-5xl', label: 'ใหญ่พิเศษ (Huge)' },
];

const subtitleSizeOptions = [
  { value: 'text-xs sm:text-sm', label: 'เล็ก (Small)' },
  { value: 'text-sm sm:text-base', label: 'กลาง (Medium)' },
  { value: 'text-base sm:text-lg', label: 'ใหญ่ (Large)' },
];

const BannerEditModal: React.FC<BannerEditModalProps> = ({ 
  isOpen, 
  onClose, 
  config,
  onSave 
}) => {
  const [localConfig, setLocalConfig] = useState<BannerConfig>(config);

  useEffect(() => {
    if (isOpen) {
      setLocalConfig(config);
    }
  }, [isOpen, config]);

  const handleFileSelect = (file: FileAttachment | null) => {
    if (file) {
      const dataUri = `data:${file.mimeType};base64,${file.data}`;
      setLocalConfig(prev => ({ ...prev, schoolImage: dataUri }));
    }
  };

  const handleChange = (field: keyof BannerConfig, value: string) => {
    setLocalConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(localConfig);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl relative animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <Card className="relative !p-0 overflow-hidden max-h-[90vh] flex flex-col">
            {/* Header Background */}
            <div className="h-16 bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center px-6 shrink-0">
                <h3 className="text-white font-bold text-lg">ปรับแต่ง Banner โรงเรียน</h3>
                <button 
                    onClick={onClose}
                    className="absolute top-3 right-4 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="flex flex-col md:flex-row gap-6">
                       {/* Image Preview */}
                       <div className="flex-shrink-0 flex justify-center md:justify-start">
                          <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-md bg-slate-100">
                             <img src={localConfig.schoolImage} alt="Preview" className="w-full h-full object-cover" />
                          </div>
                       </div>
                       <div className="flex-1">
                          <FileUpload 
                            label="อัปโหลดโลโก้ / ตราโรงเรียน" 
                            onFileSelect={handleFileSelect} 
                            accept="image/*"
                          />
                       </div>
                    </div>

                    <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
                        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">ข้อมูลชื่อโรงเรียน</h4>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">ชื่อโรงเรียน (ภาษาไทย)</label>
                                <input
                                    type="text"
                                    value={localConfig.schoolName}
                                    onChange={(e) => handleChange('schoolName', e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-900 dark:text-white"
                                    required
                                />
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 mb-1">รูปแบบฟอนต์</label>
                                    <select
                                        value={localConfig.nameFont}
                                        onChange={(e) => handleChange('nameFont', e.target.value)}
                                        className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                                    >
                                        {fontOptions.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 mb-1">ขนาดตัวอักษร</label>
                                    <select
                                        value={localConfig.nameSize}
                                        onChange={(e) => handleChange('nameSize', e.target.value)}
                                        className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                                    >
                                        {sizeOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 mb-1">สีตัวอักษร</label>
                                    <div className="flex items-center gap-2 h-[42px] px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                                        <input 
                                            type="color" 
                                            value={localConfig.nameColor}
                                            onChange={(e) => handleChange('nameColor', e.target.value)}
                                            className="w-8 h-8 cursor-pointer border-none bg-transparent"
                                        />
                                        <span className="text-xs text-slate-500">{localConfig.nameColor}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
                        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">คำขวัญ / รายละเอียด</h4>
                        <div className="space-y-4">
                             <div>
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">ข้อความ</label>
                                <input
                                    type="text"
                                    value={localConfig.schoolSubtitle}
                                    onChange={(e) => handleChange('schoolSubtitle', e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-900 dark:text-white"
                                    required
                                />
                            </div>
                             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 mb-1">รูปแบบฟอนต์</label>
                                    <select
                                        value={localConfig.subFont}
                                        onChange={(e) => handleChange('subFont', e.target.value)}
                                        className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                                    >
                                        {fontOptions.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 mb-1">ขนาดตัวอักษร</label>
                                    <select
                                        value={localConfig.subSize}
                                        onChange={(e) => handleChange('subSize', e.target.value)}
                                        className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                                    >
                                        {subtitleSizeOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 mb-1">สีตัวอักษร</label>
                                    <div className="flex items-center gap-2 h-[42px] px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                                        <input 
                                            type="color" 
                                            value={localConfig.subColor}
                                            onChange={(e) => handleChange('subColor', e.target.value)}
                                            className="w-8 h-8 cursor-pointer border-none bg-transparent"
                                        />
                                        <span className="text-xs text-slate-500">{localConfig.subColor}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex gap-3 shrink-0">
                <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-3 px-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl transition-colors"
                >
                    ยกเลิก
                </button>
                <button
                    onClick={handleSubmit}
                    className="flex-1 py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/30 transition-colors"
                >
                    บันทึกการเปลี่ยนแปลง
                </button>
            </div>
        </Card>
      </div>
    </div>
  );
};

export default BannerEditModal;
