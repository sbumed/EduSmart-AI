
import React, { useState } from 'react';
import DashboardGallery from './DashboardGallery';
import FeedbackSection from './FeedbackSection';
import DashboardEditModal from './DashboardEditModal';
import type { Tool, DashboardConfig, GallerySlide, User } from '../types';

interface DashboardProps {
  setActiveTool: (tool: Tool) => void;
  config: DashboardConfig;
  onUpdateConfig: (config: DashboardConfig) => void;
  gallerySlides: GallerySlide[];
  onUpdateGallery: (slides: GallerySlide[]) => void;
  user: User | null;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  setActiveTool, 
  config, 
  onUpdateConfig, 
  gallerySlides,
  onUpdateGallery,
  user 
}) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Updated color scheme to "Shades of Blue/Indigo" for professional look
  const features = [
    { 
      id: 'lesson-media', 
      title: 'แผนการสอน & สื่อ', 
      desc: 'สร้างแผนการสอนและแบบทดสอบอัตโนมัติ',
      icon: '📚',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
      borderColor: 'border-blue-200 dark:border-blue-800'
    },
    { 
      id: 'translator', 
      title: 'แปลภาษาอัจฉริยะ', 
      desc: 'แปลเอกสารและฝึกออกเสียงด้วย AI',
      icon: '🌐',
      color: 'text-sky-600',
      bgColor: 'bg-sky-50 dark:bg-sky-900/20',
      borderColor: 'border-sky-200 dark:border-sky-800'
    },
    { 
      id: 'admin-docs', 
      title: 'งานธุรการ', 
      desc: 'ร่างหนังสือราชการและบันทึกข้อความ',
      icon: '📋',
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50 dark:bg-indigo-900/20',
      borderColor: 'border-indigo-200 dark:border-indigo-800'
    },
    { 
      id: 'media-studio', 
      title: 'สตูดิโอสื่อ AI', 
      desc: 'สร้างภาพประกอบและวิดีโอสั้น (Veo)',
      icon: '🎨',
      color: 'text-violet-600',
      bgColor: 'bg-violet-50 dark:bg-violet-900/20',
      borderColor: 'border-violet-200 dark:border-violet-800'
    },
    { 
      id: 'knowledge-lib', 
      title: 'คลังความรู้', 
      desc: 'ค้นหางานวิจัยและนวัตกรรมการศึกษา',
      icon: '🏛️',
      color: 'text-cyan-600',
      bgColor: 'bg-cyan-50 dark:bg-cyan-900/20',
      borderColor: 'border-cyan-200 dark:border-cyan-800'
    },
    { 
      id: 'tutor-info', 
      title: 'AI Tutor & Info', 
      desc: 'ผู้ช่วยค้นหาข้อมูลและสนทนา Real-time',
      icon: '💡',
      color: 'text-teal-600',
      bgColor: 'bg-teal-50 dark:bg-teal-900/20',
      borderColor: 'border-teal-200 dark:border-teal-800'
    },
    { 
      id: 'exam-checker', 
      title: 'ตรวจข้อสอบ', 
      desc: 'ตรวจกระดาษคำตอบอัตโนมัติจากภาพ',
      icon: '✅',
      color: 'text-slate-600',
      bgColor: 'bg-slate-100 dark:bg-slate-800/50',
      borderColor: 'border-slate-200 dark:border-slate-700'
    },
  ];

  return (
    <div className="w-full mx-auto animate-fade-in space-y-6 pb-20">
        
        {/* Welcome Section - Professional Clean Design */}
        <div className="relative bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 group">
            <div className="flex items-center gap-8">
               {/* User Greeting Avatar - LARGE SIZE */}
               <div className="hidden md:block w-32 h-32 rounded-2xl bg-slate-100 dark:bg-slate-700 shadow-lg p-1 shrink-0">
                  <div className="w-full h-full bg-white dark:bg-slate-800 rounded-xl overflow-hidden flex items-center justify-center">
                     {user?.avatar ? (
                        <img src={user.avatar} alt="User" className="w-full h-full object-cover" />
                     ) : (
                        <span className="text-4xl">👋</span>
                     )}
                  </div>
               </div>
               <div>
                  <h2 className={`${config.welcomeTitleSize} font-bold text-slate-800 dark:text-white tracking-tight mb-2`}>
                    {config.welcomeTitle} {user ? <span className="text-blue-600 dark:text-blue-400">{user.name}</span> : ''}
                  </h2>
                  <p className={`${config.welcomeSubtitleSize} text-slate-500 dark:text-slate-400`}>
                    {config.welcomeSubtitle}
                  </p>
               </div>
            </div>
            <div className="flex gap-3 w-full md:w-auto">
               <button 
                   onClick={() => setIsEditModalOpen(true)}
                   className="flex-1 md:flex-none px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg transition-colors border border-transparent hover:border-slate-300 dark:hover:border-slate-500"
               >
                  แก้ไขข้อความ
               </button>
            </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 md:gap-8">
            {/* Left Column: Gallery & Tools */}
            <div className="xl:col-span-2 space-y-8">
                {/* Gallery Section */}
                <div>
                   <DashboardGallery slides={gallerySlides} onUpdate={onUpdateGallery} />
                </div>

                {/* Quick Access Tools */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                          <span className="w-1.5 h-6 bg-blue-600 rounded-full"></span>
                          {config.toolsTitle}
                        </h3>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {features.map((feature) => (
                            <button
                                key={feature.id}
                                onClick={() => setActiveTool(feature.id as Tool)}
                                className="group text-left focus:outline-none"
                            >
                                <div className={`h-full bg-white dark:bg-slate-800 rounded-xl border ${feature.borderColor} p-5 hover:shadow-md transition-all duration-200 flex items-center gap-4 relative overflow-hidden`}>
                                    <div className={`w-12 h-12 rounded-lg ${feature.bgColor} ${feature.color} flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform`}>
                                        {feature.icon}
                                    </div>
                                    <div className="flex-1 min-w-0 z-10">
                                        <h4 className="font-bold text-slate-800 dark:text-white text-base mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">{feature.title}</h4>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{feature.desc}</p>
                                    </div>
                                    <div className="absolute right-4 text-slate-300 dark:text-slate-600 group-hover:translate-x-1 transition-transform">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
                
                {/* Feedback Section */}
                <FeedbackSection user={user} />
            </div>

            {/* Right Column: Stats & Widgets */}
            <div className="space-y-6">
                {/* System Status Card */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-slate-800 dark:text-white">สถานะระบบ</h3>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                            พร้อมใช้งาน
                        </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-slate-50 dark:bg-slate-700/30 rounded-xl border border-slate-100 dark:border-slate-700/50">
                            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">24</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">แผนการสอน</div>
                        </div>
                        <div className="p-4 bg-slate-50 dark:bg-slate-700/30 rounded-xl border border-slate-100 dark:border-slate-700/50">
                            <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mb-1">12</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">แบบทดสอบ</div>
                        </div>
                        <div className="p-4 bg-slate-50 dark:bg-slate-700/30 rounded-xl border border-slate-100 dark:border-slate-700/50">
                            <div className="text-2xl font-bold text-cyan-600 dark:text-cyan-400 mb-1">5</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">เอกสาร</div>
                        </div>
                         <div className="p-4 bg-slate-50 dark:bg-slate-700/30 rounded-xl border border-slate-100 dark:border-slate-700/50">
                            <div className="text-2xl font-bold text-teal-600 dark:text-teal-400 mb-1">98%</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">Uptime</div>
                        </div>
                    </div>

                    <div className="mt-6">
                        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">กิจกรรมล่าสุด</h4>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 text-sm">
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                <span className="text-slate-600 dark:text-slate-400 flex-1 truncate">สร้างแผนการสอนวิทย์ ป.5</span>
                                <span className="text-xs text-slate-400">2ชม.</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                                <span className="text-slate-600 dark:text-slate-400 flex-1 truncate">ตรวจข้อสอบคณิตศาสตร์</span>
                                <span className="text-xs text-slate-400">5ชม.</span>
                            </div>
                             <div className="flex items-center gap-3 text-sm">
                                <div className="w-2 h-2 bg-cyan-500 rounded-full"></div>
                                <span className="text-slate-600 dark:text-slate-400 flex-1 truncate">ค้นหาข้อมูลประวัติศาสตร์</span>
                                <span className="text-xs text-slate-400">1วัน</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Announcement Widget */}
                <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden">
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-3 opacity-90">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                            </svg>
                            <span className="text-sm font-bold uppercase tracking-wider">ประกาศสำคัญ</span>
                        </div>
                        <h3 className="font-bold text-xl mb-2 leading-tight">ประชุมครูประจำเดือน</h3>
                        <p className="text-blue-100 text-sm mb-4 leading-relaxed">วันศุกร์ที่ 15 นี้ เวลา 14.00 น. ณ ห้องประชุมใหญ่</p>
                        <button className="w-full py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-bold transition-colors backdrop-blur-md border border-white/10">
                            รับทราบ
                        </button>
                    </div>
                    {/* Decorative Circles */}
                    <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                    <div className="absolute bottom-[-20px] left-[-20px] w-24 h-24 bg-blue-500/30 rounded-full blur-xl"></div>
                </div>
            </div>
        </div>

        <DashboardEditModal 
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            config={config}
            onSave={onUpdateConfig}
        />
    </div>
  );
};

export default Dashboard;
