
import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";
import type { FileAttachment } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// --- Lesson & Quiz ---

export const generateLessonPlan = async (topic: string, gradeLevel: string, duration: string, file?: FileAttachment): Promise<string> => {
  const textPrompt = `
    สร้างแผนการสอนโดยละเอียดเป็นภาษาไทยสำหรับนักเรียนระดับชั้น ${gradeLevel}
    หัวข้อ: ${topic}
    ระยะเวลา: ${duration}
    ${file ? 'กรุณาใช้ข้อมูลจากไฟล์ที่แนบมาประกอบการวางแผนการสอนด้วย' : ''}

    แผนการสอนควรมีโครงสร้างที่ดีและประกอบด้วยหัวข้อต่อไปนี้ในรูปแบบ Markdown:
    - **วัตถุประสงค์การเรียนรู้:** เป้าหมายที่ชัดเจน
    - **สื่อและแหล่งข้อมูล:** รายการสื่อการสอน
    - **การนำเข้าสู่บทเรียน:** กิจกรรมกระตุ้นความสนใจ
    - **กิจกรรมการเรียนการสอน:** ขั้นตอนการสอน (ละเอียด)
    - **การวัดผลและประเมินผล:**
  `;

  const parts: any[] = [{ text: textPrompt }];
  
  if (file) {
    parts.push({
      inlineData: {
        data: file.data,
        mimeType: file.mimeType
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts },
    });
    return response.text || "ไม่สามารถสร้างเนื้อหาได้";
  } catch (error) {
    console.error("Error generating lesson plan:", error);
    throw error;
  }
};

export const generateQuiz = async (topic: string, numQuestions: number, difficulty: string, file?: FileAttachment): Promise<GenerateContentResponse> => {
    const textPrompt = `
      สร้างแบบทดสอบปรนัยจำนวน ${numQuestions} ข้อ เกี่ยวกับ ${topic} โดยให้มีระดับความยาก ${difficulty} เป็นภาษาไทย
      ${file ? 'สำคัญ: กรุณาสร้างคำถามโดยอ้างอิงเนื้อหาจากไฟล์เอกสารที่แนบมานี้เป็นหลัก' : ''}
    `;
    
    const parts: any[] = [{ text: textPrompt }];

    if (file) {
      parts.push({
        inlineData: {
          data: file.data,
          mimeType: file.mimeType
        }
      });
    }

    const quizSchema = {
      type: Type.OBJECT,
      properties: {
        topic: { type: Type.STRING },
        questions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              correctAnswer: { type: Type.STRING },
            },
            required: ['question', 'options', 'correctAnswer'],
          },
        },
      },
      required: ['topic', 'questions'],
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts },
            config: {
                responseMimeType: 'application/json',
                responseSchema: quizSchema,
            },
        });
        return response;
    } catch (error) {
        console.error("Error generating quiz:", error);
        throw error;
    }
};

// --- Admin & Docs ---

export const generateAdminDoc = async (docType: string, details: string, file?: FileAttachment): Promise<string> => {
  const textPrompt = `
    เขียนร่างเอกสารราชการหรือเอกสารธุรการโรงเรียน
    ประเภทเอกสาร: ${docType}
    รายละเอียด: ${details}
    ${file ? 'กรุณาอ้างอิงข้อมูล รูปแบบ หรือเนื้อหาจากไฟล์ที่แนบมานี้ประกอบการร่างเอกสาร' : ''}
    
    ขอภาษาที่เป็นทางการ ถูกต้องตามระเบียบงานสารบรรณ และจัดรูปแบบให้อ่านง่าย
  `;

  const parts: any[] = [{ text: textPrompt }];

  if (file) {
    parts.push({
      inlineData: {
        data: file.data,
        mimeType: file.mimeType
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts },
    });
    return response.text || "";
  } catch (error) {
    console.error("Error generating doc:", error);
    throw error;
  }
};

// --- Media Studio (Image & Video) ---

export const generateImage = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: `ภาพประกอบการศึกษา, high quality, detailed: ${prompt}`,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: '16:9',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        }
        return "";
    } catch (error) {
        console.error("Error generating image:", error);
        throw error;
    }
};

export const generateVideo = async (prompt: string): Promise<string> => {
    try {
        // Polling logic for Veo
        let operation = await ai.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: prompt,
            config: {
                numberOfVideos: 1,
                resolution: '720p',
                aspectRatio: '16:9'
            }
        });

        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5s
            operation = await ai.operations.getVideosOperation({ operation: operation });
        }

        const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (videoUri) {
            // Append API Key for access
            return `${videoUri}&key=${API_KEY}`;
        }
        return "";
    } catch (error) {
        console.error("Error generating video:", error);
        throw error;
    }
};

export const editImageWithAI = async (base64Image: string, instruction: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    { inlineData: { data: base64Image, mimeType: 'image/png' } },
                    { text: instruction }
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });
        
        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                return `data:image/png;base64,${part.inlineData.data}`;
            }
        }
        return "";
    } catch (error) {
        console.error("Error editing image:", error);
        throw error;
    }
};

// --- Tutor Info & Knowledge Lib ---

export const searchWithGrounding = async (query: string): Promise<GenerateContentResponse> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: query,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });
        return response;
    } catch (error) {
        console.error("Error searching:", error);
        throw error;
    }
};

export const findPlaces = async (query: string, lat: number, lng: number): Promise<GenerateContentResponse> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: query,
            config: {
                tools: [{ googleMaps: {} }],
                toolConfig: {
                    retrievalConfig: {
                        latLng: { latitude: lat, longitude: lng }
                    }
                }
            },
        });
        return response;
    } catch (error) {
        console.error("Error finding places:", error);
        throw error;
    }
};

export const researchEducationalTopic = async (topic: string, category: string): Promise<GenerateContentResponse> => {
  try {
    const contextMap: Record<string, string> = {
      'media': 'เน้นหาสื่อการสอน ใบงาน และวิดีโอเพื่อการศึกษา',
      'research': 'เน้นหางานวิจัย บทความวิชาการ และทฤษฎีการศึกษาที่น่าเชื่อถือ',
      'innovation': 'เน้นหานวัตกรรมการเรียนการสอน เทคโนโลยีการศึกษาใหม่ๆ'
    };
    const context = contextMap[category] || 'เน้นข้อมูลทางการศึกษา';

    const prompt = `ค้นหาข้อมูลเกี่ยวกับ "${topic}" ${context} สรุปสาระสำคัญ และให้รายการแหล่งอ้างอิง URL ที่เข้าถึงได้จริง`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });
    return response;
  } catch (error) {
    console.error("Error researching:", error);
    throw error;
  }
}

// --- Exam Checker (Vision) ---

export const gradeExamPaper = async (base64Image: string, instructions: string): Promise<string> => {
    const prompt = `
    คุณคือผู้ช่วยครู ตรวจข้อสอบจากภาพนี้. 
    คำสั่งเพิ่มเติม: ${instructions}
    
    กรุณาระบุ:
    1. ข้อที่ถูก/ผิด
    2. คะแนนประเมิน
    3. คำแนะนำเพิ่มเติมสำหรับนักเรียน
    `;
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                parts: [
                    { inlineData: { data: base64Image, mimeType: 'image/jpeg' } }, // Assuming JPEG/PNG
                    { text: prompt }
                ]
            }
        });
        return response.text || "";
    } catch (error) {
        console.error("Error grading exam:", error);
        throw error;
    }
};

// --- Translator ---

export const translateText = async (text: string, targetLanguage: string): Promise<string> => {
    try {
        const prompt = `
        Translate the following text into ${targetLanguage}. 
        Context: Educational and formal setting.
        Ensure the translation is accurate, natural, and polite.
        
        Text to translate:
        "${text}"
        `;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        return response.text || "";
    } catch (error) {
        console.error("Error translating:", error);
        throw error;
    }
};

// --- TTS ---

export const generateSpeech = async (text: string, voice: string = 'Puck'): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: {
                parts: [{ text: text }]
            },
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: voice },
                    },
                },
            },
        });
        return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || "";
    } catch (error) {
        console.error("Error generating speech:", error);
        throw error;
    }
};

// --- Lobot Chat Persona ---

export const chatWithLobot = async (message: string): Promise<string> => {
    try {
        const prompt = `
        คุณคือ Lobot AI (โลบอท) หุ่นยนต์ผู้ช่วยครูประจำโรงเรียนอนุบาลชุมชนบางบ่อ
        
        หน้าที่ของคุณ:
        1. พูดคุยทักทายและเป็นเพื่อนคู่คิดของคุณครู ด้วยบุคลิก สุภาพ ร่าเริง และขี้เล่น
        2. หากผู้ใช้ถามคำถามที่ต้องการข้อมูลปัจจุบัน (เช่น ราคาทอง, ข่าวสาร, สภาพอากาศ, เหตุการณ์ล่าสุด) **ให้ใช้ Google Search** เพื่อหาคำตอบ
        3. สรุปข้อมูลที่ได้จากการค้นหาให้เข้าใจง่าย กระชับ และอ้างอิงแหล่งที่มา (ถ้ามี)
        
        คำสั่ง: ตอบเป็นภาษาไทยสั้นๆ กระชับ (ไม่เกิน 3-4 ประโยคสำหรับเรื่องทั่วไป)
        
        User: ${message}
        Lobot:
        `;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }], // Enable Grounding
            }
        });
        
        // Gemini automatically integrates search results into the text response when grounding is enabled.
        return response.text || "ขอโทษครับ ผมไม่เข้าใจคำถาม หรือไม่สามารถค้นหาข้อมูลได้ในขณะนี้";
    } catch (error) {
        console.error("Lobot chat error:", error);
        return "ระบบขัดข้องชั่วคราวครับ กำลังซ่อมแซมสมองกลอยู่";
    }
};

// Export AI instance for Live API use in components
export { ai };
