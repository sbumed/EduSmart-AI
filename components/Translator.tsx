
import React, { useState } from 'react';
import Card from './common/Card';
import LoadingSpinner from './common/LoadingSpinner';
import ExportMenu from './common/ExportMenu';
import { translateText, generateSpeech } from '../services/geminiService';

const languages = [
  { code: 'English', label: '🇬🇧 ภาษาอังกฤษ' },
  { code: 'Thai', label: '🇹🇭 ภาษาไทย' },
  { code: 'Chinese (Simplified)', label: '🇨🇳 ภาษาจีน' },
  { code: 'Japanese', label: '🇯🇵 ภาษาญี่ปุ่น' },
  { code: 'Korean', label: '🇰🇷 ภาษาเกาหลี' },
  { code: 'French', label: '🇫🇷 ภาษาฝรั่งเศส' },
  { code: 'German', label: '🇩🇪 ภาษาเยอรมัน' },
  { code: 'Spanish', label: '🇪🇸 ภาษาสเปน' },
];

const voices = [
  { id: 'Puck', label: 'ชาย (นุ่มนวล) - Puck' },
  { id: 'Charon', label: 'ชาย (ทุ้มลึก) - Charon' },
  { id: 'Fenrir', label: 'ชาย (เข้มแข็ง) - Fenrir' },
  { id: 'Kore', label: 'หญิง (สดใส) - Kore' },
  { id: 'Zephyr', label: 'หญิง (อ่อนหวาน) - Zephyr' },
];

const Translator: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [targetLang, setTargetLang] = useState('English');
  const [translatedText, setTranslatedText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // TTS Settings
  const [selectedVoice, setSelectedVoice] = useState('Puck');
  const [autoPlay, setAutoPlay] = useState(false);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null); // 'input' | 'output' | null

  const handleTranslate = async () => {
    if (!inputText.trim()) return;
    setIsLoading(true);
    setTranslatedText('');
    try {
      const result = await translateText(inputText, targetLang);
      setTranslatedText(result);
      
      // Auto Play Logic
      if (autoPlay) {
         // Small delay to ensure UI updates then play
         setTimeout(() => handleSpeak(result, 'output'), 500);
      }
    } catch (error) {
      console.error(error);
      setTranslatedText('เกิดข้อผิดพลาดในการแปลภาษา กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    if (text) {
      navigator.clipboard.writeText(text);
    }
  };

  const handleSpeak = async (text: string, source: 'input' | 'output') => {
    if (!text || playingAudio) return;
    
    setPlayingAudio(source);
    try {
        // Use selected voice for output, maybe default for input (or same)
        const voiceToUse = source === 'output' ? selectedVoice : 'Puck';
        const base64Audio = await generateSpeech(text, voiceToUse);
        
        if (base64Audio) {
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            const binaryString = atob(base64Audio);
            const len = binaryString.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }

            const dataInt16 = new Int16Array(bytes.buffer);
            const frameCount = dataInt16.length;
            const buffer = audioContext.createBuffer(1, frameCount, 24000);
            const channelData = buffer.getChannelData(0);
            for (let i = 0; i < frameCount; i++) {
                channelData[i] = dataInt16[i] / 32768.0;
            }

            const sourceNode = audioContext.createBufferSource();
            sourceNode.buffer = buffer;
            sourceNode.connect(audioContext.destination);
            sourceNode.onended = () => setPlayingAudio(null);
            sourceNode.start(0);
        } else {
            setPlayingAudio(null);
        }
    } catch (error) {
        console.error("Failed to play audio:", error);
        setPlayingAudio(null);
    }
  };

  // Prepare export content
  const exportContent = `
    <h3>Original Text</h3>
    <p>${inputText.replace(/\n/g, '<br/>')}</p>
    <hr/>
    <h3>Translated Text (${targetLang})</h3>
    <p>${translatedText.replace(/\n/g, '<br/>')}</p>
  `;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-10">
      <header className="space-y-2">
        <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-500 to-blue-500 bg-clip-text text-transparent">
          AI แปลภาษาอัจฉริยะ
        </h2>
        <p className="text-lg text-slate-600 dark:text-slate-400">
          แปลเอกสารและฝึกการออกเสียงด้วยเทคโนโลยี AI Voice
        </p>
      </header>

      <div className="animate-slide-up">
        <Card className="bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-800/50 border-cyan-200 dark:border-cyan-900/30">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Input Section */}
            <div className="flex-1 space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  ข้อความต้นฉบับ
                </label>
                <button 
                    onClick={() => setInputText('')}
                    className="text-xs text-red-500 hover:text-red-600 font-medium"
                >
                    ล้างข้อมูล
                </button>
              </div>
              <div className="relative w-full h-64">
                <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="วางข้อความที่ต้องการแปลที่นี่..."
                    className="w-full h-full p-4 pb-12 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 focus:ring-2 focus:ring-cyan-500 outline-none resize-none shadow-inner text-lg leading-relaxed"
                />
                {/* Input Actions */}
                <div className="absolute bottom-4 right-4 flex gap-2">
                    {inputText && (
                        <button 
                            onClick={() => handleSpeak(inputText, 'input')}
                            disabled={!!playingAudio}
                            className={`p-2 rounded-lg shadow-md transition-colors flex items-center justify-center ${
                                playingAudio === 'input'
                                ? 'bg-cyan-100 text-cyan-600 dark:bg-cyan-900 dark:text-cyan-300 animate-pulse cursor-not-allowed' 
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-cyan-600'
                            }`}
                            title="ฟังเสียงอ่าน"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                            </svg>
                        </button>
                    )}
                </div>
              </div>
            </div>

            {/* Controls (Mobile: Center, Desktop: Middle Vertical) */}
            <div className="flex lg:flex-col items-center justify-center gap-4 py-2 lg:py-0">
               <div className="hidden lg:block h-full w-px bg-slate-200 dark:bg-slate-800"></div>
               
               <div className="flex flex-col gap-3 w-full lg:w-auto items-center">
                   <div className="w-10 h-10 rounded-full bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 flex items-center justify-center text-xl shadow-sm">
                      ➡️
                   </div>
               </div>

               <div className="hidden lg:block h-full w-px bg-slate-200 dark:bg-slate-800"></div>
            </div>

            {/* Output Section */}
            <div className="flex-1 space-y-4">
               <div className="flex flex-wrap justify-between items-center gap-2">
                <label className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  แปลเป็น
                </label>
                <div className="flex flex-wrap items-center gap-2">
                    {/* Voice Selector */}
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg p-1 pr-2 border border-slate-200 dark:border-slate-700">
                        <span className="text-xs text-slate-400 font-semibold ml-1">เสียง:</span>
                        <select 
                            value={selectedVoice}
                            onChange={(e) => setSelectedVoice(e.target.value)}
                            className="text-sm py-1 px-1 bg-transparent border-none focus:ring-0 cursor-pointer font-medium text-slate-700 dark:text-slate-300 outline-none w-32 truncate"
                            title="เลือกเสียงอ่าน"
                        >
                            {voices.map(v => <option key={v.id} value={v.id}>{v.label}</option>)}
                        </select>
                    </div>

                    {/* Language Selector */}
                    <select 
                        value={targetLang}
                        onChange={(e) => setTargetLang(e.target.value)}
                        className="text-sm py-1.5 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-cyan-500 cursor-pointer font-bold text-cyan-700 dark:text-cyan-400 outline-none"
                    >
                        {languages.map(lang => (
                            <option key={lang.code} value={lang.code}>{lang.label}</option>
                        ))}
                    </select>
                </div>
              </div>
              <div className="relative w-full h-64">
                 {isLoading ? (
                     <div className="absolute inset-0 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                        <div className="flex flex-col items-center">
                            <LoadingSpinner />
                            <p className="mt-3 text-sm text-cyan-600 dark:text-cyan-400 animate-pulse font-medium">กำลังแปลภาษา...</p>
                        </div>
                     </div>
                 ) : (
                     <textarea
                        readOnly
                        value={translatedText}
                        placeholder="ผลลัพธ์การแปลจะปรากฏที่นี่..."
                        className="w-full h-full p-4 pb-12 rounded-2xl border border-cyan-100 dark:border-cyan-900/50 bg-cyan-50/30 dark:bg-cyan-900/10 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-cyan-500 outline-none resize-none text-lg leading-relaxed"
                      />
                 )}
                 
                 {/* Output Actions */}
                 <div className="absolute bottom-4 right-4 flex gap-2">
                    {translatedText && !isLoading && (
                        <>
                            <button 
                                onClick={() => handleSpeak(translatedText, 'output')}
                                disabled={!!playingAudio}
                                className={`p-2 rounded-lg shadow-md transition-colors flex items-center justify-center ${
                                    playingAudio === 'output'
                                    ? 'bg-cyan-100 text-cyan-600 dark:bg-cyan-900 dark:text-cyan-300 animate-pulse cursor-not-allowed' 
                                    : 'bg-white dark:bg-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-cyan-600'
                                }`}
                                title="ฟังเสียงอ่าน"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                                </svg>
                            </button>
                            <button 
                                onClick={() => handleCopy(translatedText)}
                                className="p-2 bg-white dark:bg-slate-800 rounded-lg shadow-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-slate-500 hover:text-cyan-600"
                                title="คัดลอก"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                            </button>
                        </>
                    )}
                 </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-4">
             <button 
                onClick={handleTranslate}
                disabled={isLoading || !inputText.trim()}
                className="px-10 py-4 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-bold rounded-2xl shadow-lg shadow-cyan-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-transform active:scale-95 flex items-center gap-3 text-lg"
             >
                {isLoading ? 'กำลังแปล...' : (
                    <>
                        <span className="text-xl">🌐</span> แปลภาษา
                    </>
                )}
             </button>

             <div className="flex items-center gap-6">
                {/* Auto Play Toggle */}
                <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-500 hover:text-cyan-600 transition-colors select-none">
                    <div className="relative">
                        <input 
                            type="checkbox" 
                            className="sr-only peer" 
                            checked={autoPlay} 
                            onChange={() => setAutoPlay(!autoPlay)} 
                        />
                        <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-cyan-300 dark:peer-focus:ring-cyan-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-cyan-500"></div>
                    </div>
                    <span>อ่านออกเสียงอัตโนมัติ</span>
                </label>
                
                {translatedText && (
                    <ExportMenu title={`แปลภาษา-${targetLang}`} content={exportContent} />
                )}
             </div>
          </div>

          {/* Bottom Export Menu */}
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              {translatedText && (
                  <ExportMenu title={`แปลภาษา-${targetLang}`} content={exportContent} />
              )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Translator;
