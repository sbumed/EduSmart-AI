
import React, { useState, useEffect } from 'react';
import type { User, FileAttachment } from '../types';
import FileUpload from './common/FileUpload';
import Card from './common/Card';

interface ProfileModalProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedUser: User) => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ user, isOpen, onClose, onSave }) => {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [avatar, setAvatar] = useState(user.avatar || '');
  
  useEffect(() => {
    if (isOpen) {
      setName(user.name);
      setEmail(user.email);
      setAvatar(user.avatar || '');
    }
  }, [isOpen, user]);

  const handleFileSelect = (file: FileAttachment | null) => {
    if (file) {
      // Construct Data URI for preview and storage
      const dataUri = `data:${file.mimeType};base64,${file.data}`;
      setAvatar(dataUri);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...user,
      name,
      email,
      avatar
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md relative animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <Card className="relative !p-0 overflow-hidden">
            {/* Header Background */}
            <div className="h-24 bg-gradient-to-r from-primary-500 to-indigo-600 relative">
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <div className="px-6 pb-8">
                {/* Avatar Section */}
                <div className="relative -mt-12 mb-6 flex justify-center">
                    <div className="relative group">
                        <div className="w-24 h-24 rounded-full bg-white dark:bg-slate-800 p-1 shadow-xl">
                            <div className="w-full h-full rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700">
                                {avatar ? (
                                    <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-slate-400">
                                        {name.charAt(0)}
                                    </div>
                                )}
                            </div>
                        </div>
                        {/* Edit Avatar Button Overlay */}
                         <label className="absolute bottom-0 right-0 bg-primary-600 hover:bg-primary-700 text-white p-2 rounded-full shadow-lg cursor-pointer transition-transform transform group-hover:scale-110">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <div className="hidden">
                                <FileUpload onFileSelect={handleFileSelect} accept="image/*" />
                            </div>
                        </label>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="text-center mb-6">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">แก้ไขข้อมูลส่วนตัว</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">อัปเดตข้อมูลโปรไฟล์ของคุณ</p>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">ชื่อ-นามสกุล</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 focus:ring-2 focus:ring-primary-500 outline-none transition-all text-slate-900 dark:text-white"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">อีเมล</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 focus:ring-2 focus:ring-primary-500 outline-none transition-all text-slate-900 dark:text-white"
                            required
                        />
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl transition-colors"
                        >
                            ยกเลิก
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-3 px-4 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl shadow-lg shadow-primary-500/30 transition-colors"
                        >
                            บันทึกข้อมูล
                        </button>
                    </div>
                </form>
            </div>
        </Card>
      </div>
    </div>
  );
};

export default ProfileModal;
