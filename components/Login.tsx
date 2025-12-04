
import React, { useState } from 'react';
import type { User } from '../types';
import LoadingSpinner from './common/LoadingSpinner';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      const mockUser: User = {
        id: '1',
        name: 'คุณครูสมศรี รักเรียน',
        email: email || 'teacher@school.ac.th',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix'
      };
      onLogin(mockUser);
      setIsLoading(false);
    }, 1500);
  };

  const handleSocialLogin = (provider: string) => {
      setIsLoading(true);
      
      // Calculate center position for the popup
      const width = 500;
      const height = 600;
      const left = (window.screen.width - width) / 2;
      const top = (window.screen.height - height) / 2;
      
      // Open a simulation popup
      const popup = window.open(
        '', 
        `Login with ${provider}`, 
        `width=${width},height=${height},left=${left},top=${top}`
      );

      if (popup) {
          // Render a fake login page inside the popup
          popup.document.write(`
            <html>
              <head>
                <title>Login with ${provider}</title>
                <meta charset="utf-8">
                <style>
                  body { font-family: 'Segoe UI', sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background-color: #f8fafc; color: #334155; }
                  .loader { border: 4px solid #e2e8f0; border-top: 4px solid #3b82f6; border-radius: 50%; width: 48px; height: 48px; animation: spin 1s linear infinite; margin: 0 auto 24px; }
                  @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                  .container { text-align: center; background: white; padding: 48px; border-radius: 24px; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1); max-width: 320px; width: 100%; }
                  h2 { color: #0f172a; margin: 0 0 12px; font-size: 24px; }
                  p { color: #64748b; margin: 0; font-size: 16px; }
                  .provider-icon { font-size: 48px; margin-bottom: 16px; display: block; }
                </style>
              </head>
              <body>
                <div class="container">
                   <div class="loader"></div>
                   <h2>${provider}</h2>
                   <p>กำลังเชื่อมต่อบัญชีของคุณ...</p>
                   <p style="font-size: 12px; margin-top: 20px; color: #94a3b8;">(Simulation Mode)</p>
                </div>
              </body>
            </html>
          `);

          // Simulate the time taken for user to login/approve
          setTimeout(() => {
              if (!popup.closed) {
                  popup.close();
                  
                  // Mock User Data based on provider
                  let avatarSeed = 'Felix';
                  let providerColor = 'blue';
                  
                  switch(provider) {
                      case 'Google': avatarSeed = 'GoogleUser'; break;
                      case 'Facebook': avatarSeed = 'FacebookUser'; break;
                      case 'Line': avatarSeed = 'LineUser'; break;
                      case 'Apple': avatarSeed = 'AppleUser'; break;
                      case 'Microsoft': avatarSeed = 'MicrosoftUser'; break;
                  }

                  const mockUser: User = {
                      id: `social-${Date.now()}`,
                      name: `คุณครู (via ${provider})`,
                      email: `teacher@${provider.toLowerCase()}.com`,
                      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`
                  };
                  
                  onLogin(mockUser);
              }
              setIsLoading(false);
          }, 2500);
      } else {
          // Popup blocked
          alert("Please allow popups to sign in with social accounts.");
          setIsLoading(false);
      }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-cyan-500/20 blur-3xl animate-fade-in"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-600/20 blur-3xl animate-fade-in"></div>

      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden relative z-10 animate-slide-up">
        <div className="p-8 md:p-10">
          <div className="text-center mb-8">
            {/* Circular App Logo */}
            <div className="w-24 h-24 mx-auto bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/30 mb-6 transform rotate-3 hover:rotate-0 transition-transform duration-300 ring-4 ring-white dark:ring-slate-800">
              <span className="text-white font-bold text-xl">ACB.AI</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">ยินดีต้อนรับ</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">เข้าสู่ระบบเพื่อใช้งานผู้ช่วย AI อัจฉริยะ</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">อีเมล</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-slate-900 dark:text-white placeholder-slate-400"
                placeholder="teacher@school.ac.th"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">รหัสผ่าน</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-slate-900 dark:text-white placeholder-slate-400 pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center text-slate-500 dark:text-slate-400 cursor-pointer">
                <input type="checkbox" className="mr-2 rounded text-blue-600 focus:ring-blue-500" />
                จดจำฉันไว้
              </label>
              <a href="#" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium">ลืมรหัสผ่าน?</a>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all transform hover:-translate-y-0.5 flex justify-center items-center"
            >
              {isLoading ? <LoadingSpinner /> : 'เข้าสู่ระบบ'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">หรือเข้าสู่ระบบด้วย (Social Login)</p>
            {/* Circular Social Buttons */}
            <div className="flex justify-center gap-3 flex-wrap">
              <button onClick={() => handleSocialLogin('Google')} className="p-3 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors transform hover:scale-105 group shadow-sm" title="Google">
                <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-6 h-6" alt="Google" />
              </button>
              <button onClick={() => handleSocialLogin('Facebook')} className="p-3 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors transform hover:scale-105 shadow-sm" title="Facebook">
                <img src="https://www.svgrepo.com/show/475647/facebook-color.svg" className="w-6 h-6" alt="Facebook" />
              </button>
              <button onClick={() => handleSocialLogin('Line')} className="p-3 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors transform hover:scale-105 shadow-sm" title="Line">
                 <img src="https://www.svgrepo.com/show/452048/line.svg" className="w-6 h-6" alt="Line" />
              </button>
              <button onClick={() => handleSocialLogin('Apple')} className="p-3 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors transform hover:scale-105 shadow-sm" title="Apple ID">
                 <svg className="w-6 h-6 text-slate-900 dark:text-white" viewBox="0 0 24 24" fill="currentColor">
                     <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74 1.18 0 2.45-1.64 4.5-1.64.92.01 2.86.49 4 2.07-3.5 2.18-2.85 7.42.57 9.15-.65 1.72-1.48 3.35-2.66 4.54-.5.55-1.07 1.11-1.49 1.11zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                 </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
