
import React, { useState } from 'react';
import Card from './common/Card';
import LoadingSpinner from './common/LoadingSpinner';
import ExportMenu from './common/ExportMenu';
import { researchEducationalTopic } from '../services/geminiService';

type Category = 'media' | 'research' | 'innovation';

const KnowledgeLibrary: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category>('media');
  const [result, setResult] = useState<{ text: string; chunks?: any[] } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async () => {
    if (!query) return;
    setIsLoading(true);
    setResult(null);
    try {
      const response = await researchEducationalTopic(query, category);
      setResult({
        text: response.text || 'ไม่พบข้อมูล',
        chunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks
      });
    } catch (error) {
      console.error(error);
      setResult({ text: 'เกิดข้อผิดพลาดในการค้นหา', chunks: [] });
    } finally {
      setIsLoading(false);
    }
  };

  const categories: { id: Category; label: string; icon: string }[] = [
    { id: 'media', label: 'สื่อการสอน & ใบงาน', icon: '📝' },
    { id: 'research', label: 'งานวิจัยทางการศึกษา', icon: '🔬' },
    { id: 'innovation', label: 'นวัตกรรมใหม่ๆ', icon: '💡' },
  ];

  // Helper to generate export content
  const getExportContent = () => {
      if (!result) return '';
      let html = `<h2>หัวข้อ: ${query}</h2>`;
      html += `<div>${result.text.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</div>`;
      
      if (result.chunks && result.chunks.length > 0) {
          html += `<hr/><h3>แหล่งข้อมูลอ้างอิง</h3><ul>`;
          result.chunks.forEach((chunk: any) => {
              const uri = chunk.web?.uri || chunk.maps?.googleMapsUri;
              const title = chunk.web?.title || chunk.maps?.title || uri;
              if (uri) {
                  html += `<li><a href="${uri}">${title}</a></li>`;
              }
          });
          html += `</ul>`;
      }
      return html;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-10">
      <header className="space-y-2">
        <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
          คลังความรู้ AI
        </h2>
        <p className="text-lg text-slate-600 dark:text-slate-400">
          ศูนย์รวมสื่อการสอน งานวิจัย และนวัตกรรมทางการศึกษาจากทั่วโลก
        </p>
      </header>

      {!result && (
        <div className="animate-slide-up">
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all duration-200 ${
                  category === cat.id
                    ? 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400 shadow-md ring-2 ring-teal-500/20'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                <span className="text-xl">{cat.icon}</span>
                {cat.label}
              </button>
            ))}
          </div>

          <Card className="bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-800/50">
            <div className="flex flex-col md:flex-row gap-4">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder={`ค้นหา${categories.find(c => c.id === category)?.label}...`}
                className="flex-1 px-6 py-4 text-lg rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-teal-500 outline-none shadow-sm"
              />
              <button
                onClick={handleSearch}
                disabled={isLoading || !query}
                className="px-8 py-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold shadow-lg shadow-teal-500/30 disabled:opacity-50 flex items-center justify-center min-w-[140px] transition-transform active:scale-95"
              >
                {isLoading ? <LoadingSpinner /> : '🔍 ค้นหา'}
              </button>
            </div>
          </Card>
        </div>
      )}

      {result && (
        <div className="animate-slide-up space-y-6">
          <div className="flex justify-between items-center mb-4">
            <button 
                onClick={() => setResult(null)}
                className="flex items-center gap-2 text-slate-500 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 transition-colors font-medium"
            >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                ถอยกลับ
            </button>

             {/* Top Export Menu */}
             <ExportMenu 
                title={`คลังความรู้_${query}`} 
                content={getExportContent()} 
             />
          </div>

          <Card className="border-t-4 border-t-teal-500">
             <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
               <span className="text-teal-500">✦</span> ผลลัพธ์จาก AI
             </h3>
             <div className="prose prose-lg dark:prose-invert max-w-none leading-relaxed">
                <div dangerouslySetInnerHTML={{ __html: result.text.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong class="text-teal-700 dark:text-teal-300">$1</strong>') }} />
             </div>
             
             {result.chunks && result.chunks.length > 0 && (
                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                    <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">แหล่งข้อมูลอ้างอิง</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {result.chunks.map((chunk: any, index: number) => {
                        const uri = chunk.web?.uri || chunk.maps?.googleMapsUri;
                        const title = chunk.web?.title || chunk.maps?.title || 'แหล่งข้อมูลอ้างอิง';
                        if (!uri) return null;

                        return (
                        <a 
                            key={index} 
                            href={uri} 
                            target="_blank" 
                            rel="noreferrer"
                            className="block bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all hover:border-teal-300 dark:hover:border-teal-700 group"
                        >
                            <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-500 group-hover:text-teal-600 transition-colors">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                                </div>
                                <div className="flex-1 min-w-0">
                                <h4 className="font-semibold text-slate-900 dark:text-white truncate group-hover:text-teal-600 transition-colors">{title}</h4>
                                <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{uri}</p>
                                </div>
                            </div>
                        </a>
                        );
                    })}
                    </div>
                </div>
             )}

             {/* Bottom Export Menu */}
             <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <ExportMenu 
                    title={`คลังความรู้_${query}`} 
                    content={getExportContent()} 
                />
             </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default KnowledgeLibrary;
