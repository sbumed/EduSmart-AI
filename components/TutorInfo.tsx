
import React, { useState, useRef, useEffect } from 'react';
import Card from './common/Card';
import { searchWithGrounding, findPlaces, ai } from '../services/geminiService';
import { LiveServerMessage, Modality } from '@google/genai';
import LoadingSpinner from './common/LoadingSpinner';
import ExportMenu from './common/ExportMenu';

const TutorInfo: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'conversation' | 'search' | 'maps'>('conversation');
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  // --- Live API State ---
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [audioLevel, setAudioLevel] = useState(0);
  
  // Transcript State
  const [conversationHistory, setConversationHistory] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  
  // Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const audioQueueRef = useRef<AudioBufferSourceNode[]>([]);

  // Clear state when switching tabs
  useEffect(() => {
    setQuery('');
    setResult(null);
    // If leaving conversation tab, stop live session
    if (activeTab !== 'conversation') {
      stopLiveSession();
    }
  }, [activeTab]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopLiveSession();
    };
  }, []);

  // Scroll to bottom of chat
  useEffect(() => {
    if (chatScrollRef.current) {
        chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [conversationHistory]);

  // --- Search & Maps Logic ---
  const handleSearch = async () => {
    if (!query) return;
    setIsLoading(true);
    setResult(null);
    try {
      if (activeTab === 'search') {
        const res = await searchWithGrounding(query);
        setResult({ text: res.text, chunks: res.candidates?.[0]?.groundingMetadata?.groundingChunks });
      } else if (activeTab === 'maps') {
        // Default to Bangkok coordinates
        let lat = 13.7563;
        let lng = 100.5018;
        
        if (navigator.geolocation) {
            try {
                const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
                    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
                });
                lat = pos.coords.latitude;
                lng = pos.coords.longitude;
            } catch (e) {
                console.warn("Geolocation failed, using default.");
            }
        }

        const res = await findPlaces(query, lat, lng);
        setResult({ text: res.text, chunks: res.candidates?.[0]?.groundingMetadata?.groundingChunks });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  // --- Live API Logic ---

  const startLiveSession = async () => {
    if (isLiveActive) return;
    
    setIsLiveActive(true);
    setConnectionStatus('connecting');
    setConversationHistory([]); // Reset history

    try {
        // 1. Initialize Audio Contexts
        // Output: 24kHz for Gemini
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        nextStartTimeRef.current = audioContextRef.current.currentTime;
        
        // Input: 16kHz for Gemini
        inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });

        // 2. Get Microphone Stream
        const stream = await navigator.mediaDevices.getUserMedia({ 
            audio: { 
                channelCount: 1,
                sampleRate: 16000,
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true
            } 
        });
        streamRef.current = stream;

        // 3. Connect to Gemini Live
        const sessionPromise = ai.live.connect({
            model: 'gemini-2.5-flash-native-audio-preview-09-2025',
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: { 
                  voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } 
                },
                inputAudioTranscription: {}, // Request transcription for user input
                outputAudioTranscription: {}, // Request transcription for model output
                systemInstruction: `
                  You are a friendly and patient English tutor for a Thai student.
                  - Encourage the student to speak.
                  - Correct their grammar gently if they make mistakes.
                  - Speak clearly and at a moderate pace.
                  - Keep the conversation engaging.
                `,
            },
            callbacks: {
                onopen: () => {
                    setConnectionStatus('connected');
                    console.log("Gemini Live Connected");
                },
                onmessage: async (msg: LiveServerMessage) => {
                    // Handle Audio Output
                    if (msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data) {
                         const base64Audio = msg.serverContent.modelTurn.parts[0].inlineData.data;
                         playAudioChunk(base64Audio);
                         
                         // Visualizer effect
                         setAudioLevel(Math.random() * 0.8 + 0.2);
                    }

                    // Handle Transcription (User Input)
                    const inputTr = msg.serverContent?.inputTranscription?.text;
                    if (inputTr) {
                        setConversationHistory(prev => {
                            const last = prev[prev.length - 1];
                            if (last && last.role === 'user') {
                                // Append to existing user message
                                return [...prev.slice(0, -1), { ...last, text: last.text + inputTr }];
                            }
                            // Create new user message
                            return [...prev, { role: 'user', text: inputTr }];
                        });
                    }

                    // Handle Transcription (Model Output)
                    const outputTr = msg.serverContent?.outputTranscription?.text;
                    if (outputTr) {
                        setConversationHistory(prev => {
                             const last = prev[prev.length - 1];
                             if (last && last.role === 'model') {
                                 // Append to existing model message
                                 return [...prev.slice(0, -1), { ...last, text: last.text + outputTr }];
                             }
                             // Create new model message
                             return [...prev, { role: 'model', text: outputTr }];
                        });
                    }
                    
                    if (msg.serverContent?.turnComplete) {
                        // Turn complete
                        setAudioLevel(0);
                    }
                    
                    if (msg.serverContent?.interrupted) {
                        // Clear audio queue if interrupted
                        audioQueueRef.current.forEach(source => source.stop());
                        audioQueueRef.current = [];
                        if (audioContextRef.current) {
                            nextStartTimeRef.current = audioContextRef.current.currentTime;
                        }
                    }
                },
                onclose: () => {
                   console.log("Gemini Live Closed");
                   stopLiveSession();
                },
                onerror: (err) => {
                    console.error("Gemini Live Error:", err);
                    stopLiveSession();
                }
            }
        });

        // 4. Process Microphone Input
        const source = inputAudioContextRef.current.createMediaStreamSource(stream);
        sourceRef.current = source;
        
        // Use ScriptProcessor for raw PCM access (bufferSize, inputChannels, outputChannels)
        const processor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            
            // Calculate volume for visualizer
            let sum = 0;
            for(let i = 0; i < inputData.length; i++) sum += inputData[i] * inputData[i];
            const rms = Math.sqrt(sum / inputData.length);
            // Only update UI occasionally to save perf
            if (Math.random() > 0.7) setAudioLevel(rms * 5); 

            // Convert Float32 to Int16 PCM
            const pcmData = new Int16Array(inputData.length);
            for (let i = 0; i < inputData.length; i++) {
                // Clamp values
                let s = Math.max(-1, Math.min(1, inputData[i]));
                pcmData[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
            }
            
            // Base64 encode raw bytes
            let binary = '';
            const bytes = new Uint8Array(pcmData.buffer);
            const len = bytes.byteLength;
            for (let i = 0; i < len; i++) binary += String.fromCharCode(bytes[i]);
            const base64 = btoa(binary);

            // Send to Gemini
            sessionPromise.then(session => {
                session.sendRealtimeInput({ 
                    media: { 
                        mimeType: 'audio/pcm;rate=16000', 
                        data: base64 
                    } 
                });
            });
        };
        
        source.connect(processor);
        processor.connect(inputAudioContextRef.current.destination);

    } catch (err) {
        console.error("Failed to start live session", err);
        stopLiveSession();
        alert("ไม่สามารถเข้าถึงไมโครโฟนได้ กรุณาตรวจสอบการตั้งค่า");
    }
  };

  const stopLiveSession = () => {
    // Stop Tracks
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
    
    // Disconnect Nodes
    if (processorRef.current && sourceRef.current) {
        sourceRef.current.disconnect();
        processorRef.current.disconnect();
        processorRef.current = null;
        sourceRef.current = null;
    }
    
    // Close Contexts
    if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
    }
    if (inputAudioContextRef.current) {
        inputAudioContextRef.current.close();
        inputAudioContextRef.current = null;
    }

    audioQueueRef.current = [];
    setIsLiveActive(false);
    setConnectionStatus('disconnected');
    setAudioLevel(0);
  };

  const playAudioChunk = (base64: string) => {
      if (!audioContextRef.current) return;
      const ctx = audioContextRef.current;
      
      // Decode Base64 to Bytes
      const binaryString = atob(base64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
      
      // Bytes to Int16 PCM
      const dataInt16 = new Int16Array(bytes.buffer);
      
      // Int16 to Float32 for Web Audio API
      const float32Data = new Float32Array(dataInt16.length);
      for (let i = 0; i < dataInt16.length; i++) {
          float32Data[i] = dataInt16[i] / 32768.0;
      }

      // Create Buffer
      const buffer = ctx.createBuffer(1, float32Data.length, 24000);
      buffer.copyToChannel(float32Data, 0);

      // Create Source
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      
      // Schedule Playback
      // Ensure chunks play sequentially
      const startTime = Math.max(ctx.currentTime, nextStartTimeRef.current);
      source.start(startTime);
      nextStartTimeRef.current = startTime + buffer.duration;
      
      audioQueueRef.current.push(source);
      
      source.onended = () => {
          const index = audioQueueRef.current.indexOf(source);
          if (index > -1) audioQueueRef.current.splice(index, 1);
      };
  };

  // Helper to generate export content
  const getExportContent = () => {
    if (!result) return '';
    let html = `<h2>หัวข้อค้นหา: ${query}</h2>`;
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

  // Visualizer Bars Component
  const VisualizerBars = () => {
    const bars = [1, 2, 3, 4, 5];
    return (
        <div className="flex items-center justify-center gap-1.5 h-12">
            {bars.map((i) => (
                <div 
                    key={i}
                    className={`w-2.5 bg-white rounded-full transition-all duration-75 ease-in-out`}
                    style={{ 
                        height: isLiveActive 
                            ? `${Math.max(6, Math.min(40, audioLevel * 30 * (i % 2 === 0 ? 1.5 : 0.8) * 5 + 6))}px` 
                            : '6px',
                        opacity: connectionStatus === 'connected' ? 1 : 0.5
                    }}
                ></div>
            ))}
        </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-10">
      <header className="space-y-2 text-center md:text-left">
        <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
          AI Tutor & Info
        </h2>
        <p className="text-lg text-slate-600 dark:text-slate-400">
          คู่หูการเรียนรู้: ฝึกภาษา ค้นหาข้อมูล และสำรวจโลกกว้าง
        </p>
      </header>

      {/* Custom Tabs */}
      <div className="bg-white dark:bg-slate-800 p-2 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row gap-2">
        <button
          onClick={() => setActiveTab('conversation')}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
            activeTab === 'conversation'
              ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 ring-2 ring-orange-500/20'
              : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'
          }`}
        >
          <span className="text-xl">🎙️</span> ฝึกการสนทนา (Live)
        </button>
        <button
          onClick={() => setActiveTab('search')}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
            activeTab === 'search'
              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 ring-2 ring-blue-500/20'
              : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'
          }`}
        >
          <span className="text-xl">🔍</span> ค้นหาข้อมูลล่าสุด
        </button>
        <button
          onClick={() => setActiveTab('maps')}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
            activeTab === 'maps'
              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 ring-2 ring-green-500/20'
              : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'
          }`}
        >
          <span className="text-xl">🗺️</span> ข้อมูลภูมิศาสตร์
        </button>
      </div>

      <div className="animate-slide-up">
        {activeTab === 'conversation' && (
          <Card className="text-center py-0 border-orange-200 dark:border-orange-900/30 relative overflow-hidden min-h-[500px] flex flex-col">
             {/* Live Interface Overlay */}
             {isLiveActive ? (
                 <div className="absolute inset-0 bg-slate-900 z-20 flex flex-col">
                    {/* Header */}
                    <div className="p-4 flex items-center justify-between bg-black/20 backdrop-blur-md border-b border-white/10 z-30">
                        <div className="flex items-center gap-3">
                             <div className={`w-2 h-2 rounded-full ${connectionStatus === 'connected' ? 'bg-green-400 animate-pulse' : 'bg-yellow-400'}`}></div>
                             <span className="text-white font-bold text-sm">{connectionStatus === 'connected' ? 'Live Conversation' : 'Connecting...'}</span>
                        </div>
                        <button 
                            onClick={stopLiveSession}
                            className="px-4 py-1.5 bg-red-500/20 hover:bg-red-500/40 text-red-200 text-xs font-bold rounded-full transition-colors border border-red-500/30"
                        >
                            End Session
                        </button>
                    </div>
                    
                    {/* Main Chat Area */}
                    <div className="flex-1 overflow-hidden relative flex flex-col w-full">
                        {/* Chat History */}
                        <div 
                            ref={chatScrollRef}
                            className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar scroll-smooth"
                        >
                             {conversationHistory.length === 0 && connectionStatus === 'connected' && (
                                 <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50">
                                     <p className="mb-2">Listening...</p>
                                     <span className="text-4xl">👂</span>
                                 </div>
                             )}
                             {conversationHistory.map((msg, idx) => (
                                 <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}>
                                     <div className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed text-left ${
                                         msg.role === 'user' 
                                         ? 'bg-gradient-to-br from-blue-600 to-blue-500 text-white rounded-tr-sm shadow-lg shadow-blue-900/20' 
                                         : 'bg-slate-800 text-slate-200 rounded-tl-sm border border-slate-700 shadow-sm'
                                     }`}>
                                         {msg.text}
                                     </div>
                                 </div>
                             ))}
                        </div>

                        {/* Visualizer & Avatar Footer */}
                        <div className="p-4 bg-black/20 backdrop-blur-sm border-t border-white/5 flex items-center gap-4 shrink-0 z-30">
                             <div className="relative w-12 h-12 shrink-0">
                                 <div className={`absolute inset-0 bg-green-500 rounded-full blur opacity-20 ${audioLevel > 0.1 ? 'animate-pulse' : ''}`}></div>
                                 <img 
                                    src="https://cdn-icons-png.flaticon.com/512/8943/8943377.png" 
                                    className="w-full h-full rounded-full object-cover border-2 border-white/10 relative z-10" 
                                    alt="AI"
                                 />
                             </div>
                             <div className="flex-1 h-12 flex items-center justify-center">
                                 <VisualizerBars />
                             </div>
                        </div>
                    </div>
                 </div>
             ) : (
                // Idle State
                <div className="animate-fade-in flex flex-col items-center justify-center h-full py-20">
                    <div className="mb-8 relative">
                        <div className="w-28 h-28 mx-auto rounded-full bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center text-5xl mb-6 text-orange-500 shadow-inner border border-orange-100 dark:border-orange-800">
                            🎙️
                        </div>
                        <h3 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white mb-2">
                            ฝึกภาษาอังกฤษแบบ Real-time
                        </h3>
                        <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                            สนทนาโต้ตอบกับ AI Tutor ด้วยเสียง พร้อมแสดงข้อความโต้ตอบเพื่อช่วยในการเรียนรู้
                        </p>
                    </div>

                    <button 
                        onClick={startLiveSession} 
                        className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-gradient-to-r from-orange-500 to-red-500 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-600 hover:scale-105 shadow-xl shadow-orange-500/30"
                    >
                        <span className="relative flex items-center gap-3 text-lg">
                            <svg className="w-6 h-6 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                            </svg>
                            เริ่มบทสนทนา (Live)
                        </span>
                    </button>
                </div>
             )}
          </Card>
        )}

        {(activeTab === 'search' || activeTab === 'maps') && (
          <div className="space-y-6">
            {!result && (
                <Card className={`border-t-4 animate-slide-up ${activeTab === 'search' ? 'border-t-blue-500' : 'border-t-green-500'}`}>
                   <div className="flex flex-col md:flex-row gap-4">
                     <div className="flex-1 relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <span className="text-slate-400 text-lg">{activeTab === 'search' ? '🔍' : '📍'}</span>
                        </div>
                        <input 
                            className="w-full pl-12 pr-4 py-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-primary-500 outline-none shadow-sm text-lg"
                            placeholder={activeTab === 'search' ? 'อยากรู้อะไร? ถาม AI ได้เลย (ข้อมูล Real-time)...' : 'ค้นหาสถานที่ ประเทศ หรือข้อมูลเชิงภูมิศาสตร์...'}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        />
                     </div>
                     <button 
                       onClick={handleSearch} 
                       disabled={isLoading || !query}
                       className={`px-8 py-4 text-white rounded-xl font-bold shadow-lg disabled:opacity-50 flex items-center justify-center min-w-[140px] transition-transform active:scale-95 ${
                           activeTab === 'search' 
                           ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/30' 
                           : 'bg-green-600 hover:bg-green-700 shadow-green-500/30'
                       }`}
                     >
                       {isLoading ? <LoadingSpinner /> : 'ค้นหา'}
                     </button>
                   </div>
                </Card>
            )}

            {result && (
                <div className="animate-slide-up">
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
                        <ExportMenu title={`ข้อมูล_${query}`} content={getExportContent()} />
                    </div>

                    <Card>
                         <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                           {activeTab === 'search' 
                             ? <span className="text-blue-500">✦ ผลการค้นหา</span> 
                             : <span className="text-green-500">✦ ข้อมูลสถานที่</span>
                           }
                         </h3>
                         <div className="prose prose-lg dark:prose-invert max-w-none leading-relaxed">
                            <div dangerouslySetInnerHTML={{ __html: result.text.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                         </div>

                         {result.chunks && result.chunks.length > 0 && (
                            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                                <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">แหล่งข้อมูลอ้างอิง</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {result.chunks.map((chunk: any, i: number) => {
                                         const uri = chunk.web?.uri || chunk.maps?.googleMapsUri;
                                         const title = chunk.web?.title || chunk.maps?.title || 'ลิงก์อ้างอิง';
                                         if (!uri) return null;
                                         
                                         return (
                                            <a 
                                                key={i} 
                                                href={uri} 
                                                target="_blank" 
                                                rel="noreferrer"
                                                className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group"
                                            >
                                                <div className="w-8 h-8 rounded bg-white dark:bg-slate-700 flex items-center justify-center shadow-sm text-xs">
                                                    🔗
                                                </div>
                                                <span className="text-sm font-medium text-blue-600 dark:text-blue-400 truncate group-hover:underline">{title}</span>
                                            </a>
                                         )
                                    })}
                                </div>
                            </div>
                         )}
                         
                         {/* Bottom Export Menu */}
                         <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                            <ExportMenu title={`ข้อมูล_${query}`} content={getExportContent()} />
                         </div>
                    </Card>
                </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TutorInfo;
