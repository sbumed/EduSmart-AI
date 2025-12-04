
import React, { useState, useEffect, useRef } from 'react';
import { chatWithLobot, generateSpeech } from '../services/geminiService';
import type { ChatMessage } from '../types';
import { ai } from '../services/geminiService';
import { LiveServerMessage, Modality } from '@google/genai';

const GREETINGS = [
  "สวัสดีครับคุณครู มีอะไรให้ผมช่วยไหมครับ",
  "สวัสดีครับ ยินดีที่ได้ดูแลคุณครูครับ",
  "พร้อมทำงานแล้วครับ ถามผมได้เลย",
  "สวัสดีครับ วันนี้อากาศดีนะครับ",
  "สวัสดีครับ ผมโลบอท ผู้ช่วยอัจฉริยะครับ"
];

const LobotChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  
  // Text Chat State
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasGreetedRef = useRef(false); // Track if initial greeting occurred

  // Live Voice State
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [audioLevel, setAudioLevel] = useState(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  // Scroll to bottom of chat
  useEffect(() => {
    if (isOpen && !isLiveMode) {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isLiveMode]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
        stopLiveSession();
    };
  }, []);

  // --- Greeting Logic ---
  const playGreeting = async () => {
    // Don't speak if already speaking or in live mode
    if (isSpeaking || isLiveMode) return;

    // Pick a random greeting
    const text = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
    
    await playAudioResponse(text);
  };

  // Setup Auto Greeting on First Interaction
  useEffect(() => {
    const handleFirstInteraction = () => {
      if (!hasGreetedRef.current) {
        hasGreetedRef.current = true;
        playGreeting();
      }
      // Remove listeners after attempt
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };

    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('keydown', handleFirstInteraction);

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, []);

  const handleMascotClick = () => {
    const newOpenState = !isOpen;
    setIsOpen(newOpenState);
    
    // If opening the chat manually and haven't greeted recently (or force greet), we can greet.
    // But typically we just let the auto-greet handle the first time.
    // If user clicks mascot to open, that counts as interaction, so auto-greet might fire simultaneously if not careful.
    // But since we check hasGreetedRef, it should be fine. 
    // Let's ensuring opening the chat implies a greeting if one hasn't happened yet is covered by the listener.
  };

  // --- Text Chat Logic ---
  const playAudioResponse = async (text: string) => {
      // Simple check to avoid reading very long search results entirely
      if (text.length > 300) return; 

      setIsSpeaking(true);
      try {
          const base64Audio = await generateSpeech(text, 'Puck');
          if (base64Audio) {
              const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
              const binaryString = atob(base64Audio);
              const len = binaryString.length;
              const bytes = new Uint8Array(len);
              for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
              
              const dataInt16 = new Int16Array(bytes.buffer);
              const buffer = audioCtx.createBuffer(1, dataInt16.length, 24000);
              const channelData = buffer.getChannelData(0);
              for (let i = 0; i < dataInt16.length; i++) {
                  channelData[i] = dataInt16[i] / 32768.0;
              }

              const source = audioCtx.createBufferSource();
              source.buffer = buffer;
              source.connect(audioCtx.destination);
              source.onended = () => setIsSpeaking(false);
              source.start(0);
          }
      } catch (e) {
          console.error(e);
          setIsSpeaking(false);
      }
  };

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim()) return;

    const newUserMsg: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        text: textToSend,
        timestamp: new Date()
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInput('');
    setIsThinking(true);

    try {
        const responseText = await chatWithLobot(textToSend);
        const newBotMsg: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            text: responseText,
            timestamp: new Date()
        };
        setMessages(prev => [...prev, newBotMsg]);
        setIsThinking(false);
        playAudioResponse(responseText);
    } catch (error) {
        console.error(error);
        setIsThinking(false);
    }
  };

  // --- Live Voice Logic ---
  const startLiveSession = async () => {
    setIsLiveMode(true);
    setConnectionStatus('connecting');

    try {
        // 1. Setup Audio Contexts
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });

        // 2. Get Microphone Stream
        const stream = await navigator.mediaDevices.getUserMedia({ 
            audio: { 
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true
            } 
        });
        streamRef.current = stream;

        // 3. Setup Processor
        const source = inputCtx.createMediaStreamSource(stream);
        sourceRef.current = source;
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        // 4. Connect to Gemini Live
        const sessionPromise = ai.live.connect({
            model: 'gemini-2.5-flash-native-audio-preview-09-2025',
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: { 
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } } 
                },
                systemInstruction: `
                    คุณคือ Lobot AI (โลบอท) หุ่นยนต์ผู้ช่วยครูประจำโรงเรียนอนุบาลชุมชนบางบ่อ
                    บุคลิก: สุภาพ ร่าเริง ขี้เล่นนิดๆ รักเด็กและคุณครู พูดจาไพเราะ (มีครับ/ค่ะ)
                    หน้าที่: สนทนาโต้ตอบ เป็นเพื่อนคุย คลายเครียด และให้ข้อมูลทั่วไป
                    ภาษา: พูดภาษาไทยเป็นหลัก
                    สไตล์การตอบ: สั้น กระชับ ไม่เยิ่นเย้อ เหมือนการสนทนาจริง
                `,
            },
            callbacks: {
                onopen: () => {
                    setConnectionStatus('connected');
                    console.log("Lobot Connected");
                },
                onmessage: async (msg: LiveServerMessage) => {
                    // Handle Audio Output
                    if (msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data) {
                         const audioData = msg.serverContent.modelTurn.parts[0].inlineData.data;
                         await playAudioData(audioData);
                         // Fake audio level for visualizer based on packet arrival
                         setAudioLevel(Math.random() * 0.8 + 0.2);
                         setTimeout(() => setAudioLevel(0), 200);
                    }
                },
                onclose: () => {
                   setConnectionStatus('disconnected');
                   stopLiveSession();
                },
                onerror: (err) => {
                    console.error(err);
                    setConnectionStatus('disconnected');
                    stopLiveSession();
                }
            }
        });

        // 5. Stream Audio Input
        processor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            
            // Simple volume detection for local visualizer
            let sum = 0;
            for(let i=0; i<inputData.length; i++) sum += inputData[i] * inputData[i];
            const rms = Math.sqrt(sum / inputData.length);
            // Only update state occasionally to avoid lag
            if (Math.random() > 0.8) setAudioLevel(rms * 5); 

            // Convert Float32 to Int16 PCM
            const pcmData = new Int16Array(inputData.length);
            for (let i = 0; i < inputData.length; i++) pcmData[i] = inputData[i] * 32768;
            
            // Base64 encode
            let binary = '';
            const bytes = new Uint8Array(pcmData.buffer);
            for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
            const base64 = btoa(binary);

            sessionPromise.then(session => {
                session.sendRealtimeInput({ media: { mimeType: 'audio/pcm;rate=16000', data: base64 } });
            });
        };
        
        source.connect(processor);
        processor.connect(inputCtx.destination);

    } catch (err) {
        console.error("Failed to start live session", err);
        setConnectionStatus('disconnected');
        setIsLiveMode(false);
        alert("ไม่สามารถเข้าถึงไมโครโฟนได้");
    }
  };

  const stopLiveSession = () => {
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
    if (processorRef.current && sourceRef.current) {
        sourceRef.current.disconnect();
        processorRef.current.disconnect();
        processorRef.current = null;
        sourceRef.current = null;
    }
    if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
    }
    setIsLiveMode(false);
    setConnectionStatus('disconnected');
    setAudioLevel(0);
  };

  const playAudioData = async (base64: string) => {
      if (!audioContextRef.current) return;
      const ctx = audioContextRef.current;
      
      const binaryString = atob(base64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
      
      const dataInt16 = new Int16Array(bytes.buffer);
      const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
      const channelData = buffer.getChannelData(0);
      for (let i = 0; i < dataInt16.length; i++) {
          channelData[i] = dataInt16[i] / 32768.0;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start();
  };

  // Helper for Visualizer bars
  const renderBars = () => {
      const bars = [1, 2, 3, 4, 5];
      return (
        <div className="flex items-center justify-center gap-1 h-12">
            {bars.map((i) => (
                <div 
                    key={i}
                    className="w-2 bg-white rounded-full transition-all duration-75"
                    style={{ 
                        height: `${Math.max(4, Math.min(48, audioLevel * 20 * (i % 2 === 0 ? 1.5 : 0.8) * 10 + 4))}px`,
                        opacity: connectionStatus === 'connected' ? 1 : 0.3
                    }}
                ></div>
            ))}
        </div>
      );
  };

  return (
    <div className="fixed bottom-12 right-12 z-50 flex flex-col items-end gap-4">
      
      {/* Chat/Voice Window */}
      {isOpen && (
        <div className="w-80 h-96 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden animate-slide-up origin-bottom-right mb-2">
            
            {/* Header */}
            <div className={`p-4 flex justify-between items-center transition-colors duration-300 ${isLiveMode ? 'bg-gradient-to-r from-red-500 to-pink-600' : 'bg-gradient-to-r from-blue-600 to-purple-600'}`}>
                <h3 className="text-white font-bold flex items-center gap-2">
                    {isLiveMode ? '📞 Voice Call' : '🤖 Lobot AI'} 
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${connectionStatus === 'connected' ? 'bg-green-400 text-green-900' : 'bg-white/20'}`}>
                        {isLiveMode ? (connectionStatus === 'connecting' ? 'Connecting...' : 'Live') : 'Online'}
                    </span>
                </h3>
                <div className="flex items-center gap-2">
                    {!isLiveMode && (
                        <button 
                            onClick={startLiveSession}
                            className="p-1.5 bg-white/20 hover:bg-white/30 rounded-full text-white transition-colors"
                            title="โทรคุยกับ Lobot"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                        </button>
                    )}
                    <button onClick={() => { setIsOpen(false); stopLiveSession(); }} className="text-white/80 hover:text-white">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            </div>
            
            {/* Body */}
            {isLiveMode ? (
                // Live Voice Interface
                <div className="flex-1 bg-slate-900 flex flex-col items-center justify-center relative overflow-hidden">
                    {/* Background Pulse */}
                    <div className={`absolute inset-0 bg-red-600/20 rounded-full blur-3xl transform scale-150 ${connectionStatus === 'connected' ? 'animate-pulse' : ''}`}></div>
                    
                    {/* Avatar */}
                    <div className="relative z-10 mb-6">
                        <div className={`w-32 h-32 rounded-full border-4 ${connectionStatus === 'connected' ? 'border-green-400' : 'border-white/20'} p-1 shadow-2xl overflow-hidden bg-white`}>
                            <img 
                                src="https://cdn-icons-png.flaticon.com/512/8943/8943377.png" 
                                alt="Lobot" 
                                className={`w-full h-full object-contain ${audioLevel > 0.1 ? 'animate-bounce' : ''}`} 
                            />
                        </div>
                        {connectionStatus === 'connecting' && (
                            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 text-xs text-white font-medium bg-black/50 px-2 py-1 rounded-full">
                                กำลังเชื่อมต่อ...
                            </div>
                        )}
                    </div>

                    {/* Visualizer */}
                    <div className="relative z-10 h-16 flex items-center justify-center w-full">
                         {renderBars()}
                    </div>

                    <p className="text-slate-400 text-sm mt-4 font-medium relative z-10">
                        {connectionStatus === 'connected' ? 'พูดคุยได้เลยครับ...' : 'รอสักครู่...'}
                    </p>

                    {/* Hangup Button */}
                    <button 
                        onClick={stopLiveSession}
                        className="absolute bottom-6 p-4 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg transition-transform hover:scale-110"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-2.257 1.13a11.042 11.042 0 00-5.516-5.516l1.13-2.257a1 1 0 00-.502-1.21L8.28 3.83C7.88 3.3 7.22 3 6.5 3H5z" />
                        </svg>
                    </button>
                </div>
            ) : (
                // Text Chat Interface
                <>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar bg-slate-50 dark:bg-slate-900/50">
                        {messages.length === 0 && (
                            <div className="text-center text-slate-400 mt-10 text-sm">
                                <p>สวัสดีครับ! ผมช่วยหาข้อมูลได้นะ</p>
                                <button onClick={() => handleSend("ราคาทองคำวันนี้")} className="mt-2 text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded hover:bg-blue-100 block w-fit mx-auto">"ราคาทองคำวันนี้"</button>
                                <button onClick={() => handleSend("สภาพอากาศบางบ่อ")} className="mt-1 text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded hover:bg-blue-100 block w-fit mx-auto">"สภาพอากาศบางบ่อ"</button>
                                <p className="text-xs mt-4 text-blue-500 cursor-pointer hover:underline" onClick={startLiveSession}>
                                    หรือกดปุ่ม 📞 เพื่อโทรคุยกัน
                                </p>
                            </div>
                        )}
                        {messages.map(msg => (
                            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                                    msg.role === 'user' 
                                    ? 'bg-blue-600 text-white rounded-br-none' 
                                    : 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white rounded-bl-none shadow-sm'
                                }`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {isThinking && (
                            <div className="flex justify-start">
                                <div className="bg-white dark:bg-slate-700 p-3 rounded-2xl rounded-bl-none shadow-sm flex gap-1 items-center">
                                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75"></div>
                                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150"></div>
                                    <span className="text-xs text-slate-400 ml-1">กำลังค้นหา...</span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-3 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 flex gap-2">
                        <input 
                            type="text" 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="พิมพ์ข้อความ..."
                            className="flex-1 bg-transparent outline-none text-sm text-slate-700 dark:text-white"
                        />
                        <button onClick={() => handleSend()} className="text-blue-600 hover:text-blue-700 disabled:opacity-50" disabled={!input.trim()}>
                            <svg className="w-5 h-5 transform rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                        </button>
                    </div>
                </>
            )}
        </div>
      )}

      {/* Mascot Avatar Button */}
      <div 
        className="relative w-32 h-32 md:w-40 md:h-40 cursor-pointer group animate-float hover:pause-animation"
        onClick={handleMascotClick}
      >
        {!isOpen && (
            <div className="absolute -top-12 right-0 bg-white dark:bg-slate-800 px-4 py-2 rounded-2xl rounded-br-none shadow-lg border border-slate-100 dark:border-slate-700 transform scale-0 group-hover:scale-100 transition-transform origin-bottom-right">
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">คลิกเพื่อคุยกับผม!</p>
            </div>
        )}

        <div className={`w-full h-full transition-transform duration-300 animate-sway`}>
            <div className={`absolute inset-0 bg-blue-500/30 blur-3xl rounded-full ${isLiveMode ? 'animate-ping bg-red-500/40' : 'animate-pulse'}`}></div>
            <img 
                src="https://cdn-icons-png.flaticon.com/512/8943/8943377.png" 
                alt="Lobot AI" 
                className="relative w-full h-full object-contain drop-shadow-2xl z-10"
            />
        </div>
        
        {/* Shadow */}
        <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 w-20 h-4 bg-black/20 blur-md rounded-[100%] animate-breathing"></div>
      </div>
    </div>
  );
};

export default LobotChat;
