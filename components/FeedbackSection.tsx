
import React, { useState, useEffect } from 'react';
import Card from './common/Card';
import type { User } from '../types';

interface Comment {
  id: string;
  userName: string;
  userAvatar?: string;
  text: string;
  timestamp: Date;
  likes: number;
  likedBy: string[]; // Array of User IDs
}

const FeedbackSection: React.FC<{ user: User | null }> = ({ user }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [input, setInput] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('ai_teacher_comments');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Restore Date objects and ensure new fields exist for legacy data
        const fixed = parsed.map((c: any) => ({ 
            ...c, 
            timestamp: new Date(c.timestamp),
            likes: c.likes || 0,
            likedBy: c.likedBy || []
        }));
        setComments(fixed);
      } catch (e) { console.error(e); }
    } else {
        // Demo comments
        setComments([
            {
                id: '1',
                userName: 'ครูสมชาย ใจดี',
                text: 'ระบบใช้งานง่ายมากครับ ช่วยลดเวลาเตรียมสอนได้เยอะเลย',
                timestamp: new Date(Date.now() - 86400000),
                likes: 5,
                likedBy: []
            },
            {
                id: '2',
                userName: 'ครูวิไล',
                text: 'อยากให้เพิ่มวิชาศิลปะในส่วนแผนการสอนด้วยค่ะ',
                timestamp: new Date(Date.now() - 3600000),
                likes: 2,
                likedBy: []
            }
        ]);
    }
  }, []);

  const saveComments = (updatedComments: Comment[]) => {
      setComments(updatedComments);
      localStorage.setItem('ai_teacher_comments', JSON.stringify(updatedComments));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user) return;

    const newComment: Comment = {
      id: Date.now().toString(),
      userName: user.name,
      userAvatar: user.avatar,
      text: input,
      timestamp: new Date(),
      likes: 0,
      likedBy: []
    };

    const updated = [newComment, ...comments];
    saveComments(updated);
    setInput('');
  };

  const handleLike = (commentId: string) => {
      if (!user) return; // Must be logged in

      const updated = comments.map(comment => {
          if (comment.id === commentId) {
              const isLiked = comment.likedBy.includes(user.id);
              let newLikedBy = [...comment.likedBy];
              let newLikes = comment.likes;

              if (isLiked) {
                  // Unlike
                  newLikedBy = newLikedBy.filter(id => id !== user.id);
                  newLikes--;
              } else {
                  // Like
                  newLikedBy.push(user.id);
                  newLikes++;
              }
              
              return { ...comment, likes: Math.max(0, newLikes), likedBy: newLikedBy };
          }
          return comment;
      });

      saveComments(updated);
  };

  return (
    <Card className="mt-8 border-t-4 border-t-blue-500">
      <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
        <span className="text-2xl">💬</span> 
        <span>แสดงความคิดเห็น / ข้อเสนอแนะ</span>
      </h3>

      {/* Comment List */}
      <div className="space-y-4 mb-6 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
        {comments.length === 0 && (
            <p className="text-center text-slate-400 py-4">ยังไม่มีความคิดเห็น เป็นคนแรกที่แสดงความคิดเห็นสิ!</p>
        )}
        {comments.map(comment => {
          const isLiked = user ? comment.likedBy.includes(user.id) : false;
          
          return (
            <div key={comment.id} className="flex gap-3 group animate-fade-in">
                <div className="shrink-0">
                <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden border border-white dark:border-slate-600 shadow-sm">
                    {comment.userAvatar ? (
                    <img src={comment.userAvatar} alt={comment.userName} className="w-full h-full object-cover" />
                    ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-500 font-bold">
                        {comment.userName.charAt(0)}
                    </div>
                    )}
                </div>
                </div>
                <div className="flex-1 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl rounded-tl-none border border-slate-100 dark:border-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative">
                    <div className="flex justify-between items-start mb-1">
                        <span className="font-bold text-sm text-slate-700 dark:text-slate-200">{comment.userName}</span>
                        <span className="text-[10px] text-slate-400">{new Date(comment.timestamp).toLocaleString('th-TH')}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-wrap mb-2">{comment.text}</p>
                    
                    {/* Like Button */}
                    <div className="flex items-center justify-end gap-2">
                        <button 
                            onClick={() => handleLike(comment.id)}
                            className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full transition-all ${
                                isLiked 
                                ? 'text-pink-600 bg-pink-50 dark:bg-pink-900/20' 
                                : 'text-slate-400 hover:text-pink-500 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                            title={isLiked ? "เลิกถูกใจ" : "ถูกใจ"}
                        >
                            <svg 
                                xmlns="http://www.w3.org/2000/svg" 
                                viewBox="0 0 24 24" 
                                fill={isLiked ? "currentColor" : "none"} 
                                stroke="currentColor" 
                                strokeWidth={isLiked ? 0 : 2}
                                className={`w-4 h-4 ${isLiked ? 'animate-breathing' : ''}`}
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                            </svg>
                            <span>{comment.likes > 0 ? comment.likes : 'ถูกใจ'}</span>
                        </button>
                    </div>
                </div>
            </div>
          );
        })}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="relative pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex gap-3 items-start">
           <div className="shrink-0 hidden sm:block">
               <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 font-bold">
                  {user?.name.charAt(0) || '?'}
               </div>
           </div>
           <div className="flex-1 relative">
             <textarea
               value={input}
               onChange={(e) => setInput(e.target.value)}
               placeholder="เขียนความคิดเห็นของคุณที่นี่..."
               className="w-full p-3 pr-12 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-blue-500 outline-none resize-none shadow-inner transition-all text-sm"
               rows={2}
             />
             <button 
               type="submit"
               disabled={!input.trim()}
               className="absolute bottom-3 right-3 p-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
               title="ส่งความคิดเห็น"
             >
               <svg className="w-4 h-4 transform rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
               </svg>
             </button>
           </div>
        </div>
      </form>
    </Card>
  );
};

export default FeedbackSection;
