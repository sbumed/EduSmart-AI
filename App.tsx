
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import LessonMediaHub from './components/LessonMediaHub';
import AdminDocs from './components/AdminDocs';
import MediaStudio from './components/MediaStudio';
import TutorInfo from './components/TutorInfo';
import ExamChecker from './components/ExamChecker';
import KnowledgeLibrary from './components/KnowledgeLibrary';
import Translator from './components/Translator';
import ProfileModal from './components/ProfileModal';
import BannerEditModal from './components/BannerEditModal';
import LobotChat from './components/LobotChat';
import type { Tool, User, BannerConfig, DashboardConfig, GallerySlide } from './types';

// Always initialize with a user, effectively removing the Login screen
const DEFAULT_USER: User = {
  id: 'teacher-guest',
  name: 'คุณครู',
  email: 'teacher@school.ac.th',
  avatar: "https://i.postimg.cc/tgwkxxg1/wr-dech-ysw-t'hna.png"
};

const App: React.FC = () => {
  const [activeTool, setActiveTool] = useState<Tool>('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // User state is always initialized, so no Login screen is ever shown
  const [user, setUser] = useState<User | null>(DEFAULT_USER);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Modals
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);

  // School Banner State
  const [bannerConfig, setBannerConfig] = useState<BannerConfig>({
    schoolName: 'โรงเรียนอนุบาลชุมชนบางบ่อ(ศุภพิพัฒน์รังสรรค์)',
    schoolSubtitle: 'ระบบบริหารจัดการการเรียนการสอนอัจฉริยะ',
    schoolImage: 'https://i.postimg.cc/y36fppLn/image.png',
    nameFont: 'Prompt',
    nameSize: 'text-lg sm:text-2xl md:text-3xl',
    nameColor: '#1e293b', 
    subFont: 'Prompt',
    subSize: 'text-sm sm:text-base',
    subColor: '#64748b'
  });

  // Dashboard Text Config
  const [dashboardConfig, setDashboardConfig] = useState<DashboardConfig>({
    welcomeTitle: 'ยินดีต้อนรับ,',
    welcomeTitleSize: 'text-3xl md:text-4xl',
    welcomeSubtitle: 'จัดการเรียนการสอนและงานธุรการได้อย่างมืออาชีพ',
    welcomeSubtitleSize: 'text-base md:text-lg',
    toolsTitle: 'เครื่องมือปฏิบัติงาน',
    toolsTitleSize: 'text-lg'
  });

  // Gallery Slides State
  const [gallerySlides, setGallerySlides] = useState<GallerySlide[]>([
    {
      url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=2000&auto=format&fit=crop',
      title: 'ห้องเรียนแห่งการเรียนรู้',
      subtitle: 'ส่งเสริมทักษะแห่งศตวรรษที่ 21'
    },
    {
      url: 'https://images.unsplash.com/photo-1427504746383-796abb02d7e4?q=80&w=2000&auto=format&fit=crop',
      title: 'เทคโนโลยีการศึกษา',
      subtitle: 'ก้าวทันโลกดิจิทัล'
    }
  ]);

  useEffect(() => {
    const prefersDarkMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDarkMode(prefersDarkMode);
    if (prefersDarkMode) {
      document.documentElement.classList.add('dark');
    }

    const savedUser = localStorage.getItem('ai_teacher_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        // If error, we still have DEFAULT_USER, so no crash
        localStorage.removeItem('ai_teacher_user');
      }
    }

    const savedBannerConfig = localStorage.getItem('ai_teacher_banner_config');
    if (savedBannerConfig) {
      try {
        setBannerConfig(JSON.parse(savedBannerConfig));
      } catch (e) {
         console.error("Error parsing banner config", e);
      }
    }

    const savedDashboardConfig = localStorage.getItem('ai_teacher_dashboard_config');
    if (savedDashboardConfig) {
      try {
        const parsed = JSON.parse(savedDashboardConfig);
        setDashboardConfig(prev => ({ ...prev, ...parsed }));
      } catch (e) {
        console.error("Error parsing dashboard config", e);
      }
    }

    const savedGallerySlides = localStorage.getItem('ai_teacher_gallery_slides');
    if (savedGallerySlides) {
      try {
        setGallerySlides(JSON.parse(savedGallerySlides));
      } catch (e) {
        console.error("Error parsing gallery slides", e);
      }
    }

    setIsLoading(false);
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  // Logout essentially resets to Default User
  const handleLogout = () => {
    setUser(DEFAULT_USER); 
    localStorage.removeItem('ai_teacher_user');
    window.location.reload();
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('ai_teacher_user', JSON.stringify(updatedUser));
    setIsProfileModalOpen(false);
  };

  const handleUpdateBanner = (newConfig: BannerConfig) => {
    setBannerConfig(newConfig);
    localStorage.setItem('ai_teacher_banner_config', JSON.stringify(newConfig));
  };

  const handleUpdateDashboardConfig = (newConfig: DashboardConfig) => {
    setDashboardConfig(newConfig);
    localStorage.setItem('ai_teacher_dashboard_config', JSON.stringify(newConfig));
  };

  const handleUpdateGallery = (newSlides: GallerySlide[]) => {
    setGallerySlides(newSlides);
    localStorage.setItem('ai_teacher_gallery_slides', JSON.stringify(newSlides));
  };

  const renderActiveTool = () => {
    switch (activeTool) {
      case 'dashboard': 
        return <Dashboard 
                  setActiveTool={setActiveTool} 
                  config={dashboardConfig} 
                  onUpdateConfig={handleUpdateDashboardConfig} 
                  gallerySlides={gallerySlides}
                  onUpdateGallery={handleUpdateGallery}
                  user={user}
                />;
      case 'lesson-media': return <LessonMediaHub />;
      case 'translator': return <Translator />;
      case 'admin-docs': return <AdminDocs />;
      case 'media-studio': return <MediaStudio />;
      case 'knowledge-lib': return <KnowledgeLibrary />;
      case 'tutor-info': return <TutorInfo />;
      case 'exam-checker': return <ExamChecker />;
      default: 
        return <Dashboard 
                  setActiveTool={setActiveTool} 
                  config={dashboardConfig} 
                  onUpdateConfig={handleUpdateDashboardConfig} 
                  gallerySlides={gallerySlides}
                  onUpdateGallery={handleUpdateGallery}
                  user={user}
                />;
    }
  };

  if (isLoading) return null;

  return (
    <div className="min-h-screen font-sans text-slate-800 dark:text-slate-200 bg-slate-100/50 dark:bg-slate-950 flex">
      
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTool={activeTool} 
        setActiveTool={setActiveTool} 
        isDarkMode={isDarkMode} 
        toggleDarkMode={toggleDarkMode}
        user={user}
        onLogout={handleLogout}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onEditProfile={() => setIsProfileModalOpen(true)}
      />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72 transition-all duration-300">
        
        {/* Professional Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 py-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm">
          
          <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              
              {/* Page Title / Breadcrumb */}
              <div className="hidden md:flex flex-col">
                  <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100 leading-none">
                    {activeTool === 'dashboard' ? 'Dashboard' : 
                     activeTool === 'lesson-media' ? 'แผนการสอน' :
                     activeTool === 'translator' ? 'แปลภาษา' :
                     activeTool === 'admin-docs' ? 'งานธุรการ' :
                     activeTool === 'media-studio' ? 'สตูดิโอสื่อ' :
                     activeTool === 'knowledge-lib' ? 'คลังความรู้' :
                     activeTool === 'tutor-info' ? 'AI Tutor' : 'ตรวจข้อสอบ'}
                  </h1>
                  <span className="text-xs text-slate-400 font-medium mt-1">โรงเรียนอนุบาลชุมชนบางบ่อ</span>
              </div>
          </div>

           {/* Search Bar - Clean & Minimal */}
           <div className="flex-1 max-w-xl mx-4">
              <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                  </div>
                  <input 
                      type="text" 
                      className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-none rounded-lg text-sm text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500/20 focus:bg-white dark:focus:bg-slate-800 transition-all placeholder-slate-400"
                      placeholder="ค้นหาเมนู..."
                  />
              </div>
           </div>

           <div className="flex items-center justify-end gap-3">
               <div className="hidden sm:flex items-center gap-2">
                   <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-full transition-colors relative">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white dark:ring-slate-900"></span>
                   </button>
               </div>
               
               <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1"></div>

               {user && (
                   <button onClick={() => setIsProfileModalOpen(true)} className="flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 p-1 pr-3 rounded-full transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700">
                       <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-slate-700 overflow-hidden ring-2 ring-white dark:ring-slate-800 shadow-sm">
                           {user.avatar ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-indigo-600 font-bold text-xs">{user.name.charAt(0)}</div>}
                       </div>
                       <div className="hidden sm:block text-left">
                           <p className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-none">{user.name.split(' ')[0]}</p>
                           <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Admin</p>
                       </div>
                   </button>
               )}
           </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full flex flex-col gap-6 animate-fade-in">
           {renderActiveTool()}
        </main>
      </div>

      {/* Profile Edit Modal */}
      <ProfileModal 
        user={user!} 
        isOpen={isProfileModalOpen} 
        onClose={() => setIsProfileModalOpen(false)} 
        onSave={handleUpdateUser}
      />

      {/* Banner Edit Modal */}
      <BannerEditModal
        isOpen={isBannerModalOpen}
        onClose={() => setIsBannerModalOpen(false)}
        config={bannerConfig}
        onSave={handleUpdateBanner}
      />

      {/* Lobot AI Mascot */}
      <LobotChat />
    </div>
  );
};

export default App;
