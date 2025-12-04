
import React, { useState, useEffect } from 'react';
import Card from './common/Card';
import type { DashboardConfig } from '../types';

interface DashboardEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: DashboardConfig;
  onSave: (config: DashboardConfig) => void;
}

const titleSizeOptions = [
  { value: 'text-2xl md:text-3xl', label: 'เล็ก' },
  { value: 'text-3xl md:text-4xl', label: 'กลาง' },
  { value: 'text-3xl md:text-5xl', label: 'ใหญ่' },
  { value: 'text-4xl md:text-6xl', label: 'ใหญ่มาก' },
];

const subtitleSizeOptions = [
  { value: 'text-sm', label: 'เล็ก' },
  { value: 'text-base', label: 'กลาง' },
  { value: 'text-xl', label: 'ใหญ่' },
  { value: 'text-2xl', label: 'ใหญ่มาก' },
  { value: 'text-2xl md:text-3xl', label: 'ใหญ่พิเศษ' },
];

const sectionTitleSizeOptions = [
  { value: 'text-lg', label: 'เล็ก' },
  { value: 'text-xl', label: 'กลาง' },
  { value: 'text-2xl', label: 'ใหญ่' },
];

const DashboardEditModal: React.FC<DashboardEditModalProps> = ({ 
  isOpen, 
  onClose, 
  config,
  onSave 
}) => {
  const [localConfig, setLocalConfig] = useState<DashboardConfig>(config);

  useEffect(() => {
    if (isOpen) {
      setLocalConfig(config);
    }
  }, [isOpen, config]);

  const handleChange = (field: keyof DashboardConfig, value: string) => {
    setLocalConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(localConfig);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-xl relative animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <Card className="relative !p-0 overflow-hidden">
            {/* Header Background */}
            <div className="h-16 bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center px-6 shrink-0">
                <h3 className="text-white font-bold text-lg">แก้ไขข้อความแดชบอร์ด</h3>
                <button 
                    onClick={onClose}
                    className="absolute top-3 right-4 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <div className="p-6">
                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Welcome Title */}
                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">หัวข้อหลัก (Quote/Title)</label>
                        <textarea
                            rows={2}
                            value={localConfig.welcomeTitle}
                            onChange={(e) => handleChange('welcomeTitle', e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-900 dark:text-white"
                            placeholder="ใส่คำคมหรือข้อความต้อนรับ"
                        />
                        <div className="flex items-center gap-3">
                           <span className="text-xs text-slate-500">ขนาดตัวอักษร:</span>
                           <select 
                             value={localConfig.welcomeTitleSize}
                             onChange={(e) => handleChange('welcomeTitleSize', e.target.value)}
                             className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                           >
                             {titleSizeOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                           </select>
                        </div>
                    </div>

                    {/* Subtitle */}
                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">คำโปรยรอง (Subtitle)</label>
                        <input
                            type="text"
                            value={localConfig.welcomeSubtitle}
                            onChange={(e) => handleChange('welcomeSubtitle', e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-900 dark:text-white"
                            placeholder="ข้อความสนับสนุน"
                        />
                        <div className="flex items-center gap-3">
                           <span className="text-xs text-slate-500">ขนาดตัวอักษร:</span>
                           <select 
                             value={localConfig.welcomeSubtitleSize}
                             onChange={(e) => handleChange('welcomeSubtitleSize', e.target.value)}
                             className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                           >
                             {subtitleSizeOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                           </select>
                        </div>
                    </div>

                    {/* Tools Title */}
                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">ชื่อหัวข้อเมนู</label>
                        <input
                            type="text"
                            value={localConfig.toolsTitle}
                            onChange={(e) => handleChange('toolsTitle', e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-900 dark:text-white"
                            placeholder="เช่น เมนูเครื่องมืออัจฉริยะ"
                        />
                        <div className="flex items-center gap-3">
                           <span className="text-xs text-slate-500">ขนาดตัวอักษร:</span>
                           <select 
                             value={localConfig.toolsTitleSize}
                             onChange={(e) => handleChange('toolsTitleSize', e.target.value)}
                             className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                           >
                             {sectionTitleSizeOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                           </select>
                        </div>
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 px-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl transition-colors"
                        >
                            ยกเลิก
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/30 transition-colors"
                        >
                            บันทึก
                        </button>
                    </div>
                </form>
            </div>
        </Card>
      </div>
    </div>
  );
};

export default DashboardEditModal;
