
export type Tool = 
  | 'dashboard' 
  | 'lesson-media' 
  | 'admin-docs' 
  | 'media-studio' 
  | 'tutor-info' 
  | 'exam-checker'
  | 'knowledge-lib'
  | 'translator';

export type SubTool = 
  | 'plan' | 'quiz' // Lesson Media
  | 'image-gen' | 'video-gen' | 'image-edit' // Media Studio
  | 'search' | 'maps' | 'conversation' // Tutor Info
  | 'research' | 'materials'; // Knowledge Lib

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface Quiz {
  topic: string;
  questions: QuizQuestion[];
}

export interface GeneratedVideo {
  uri: string;
  mimeType: string;
}

export interface FileAttachment {
  name: string;
  data: string; // Base64 string
  mimeType: string;
}

export interface BannerConfig {
  schoolName: string;
  schoolSubtitle: string;
  schoolImage: string;
  nameFont: string;
  nameSize: string;
  nameColor: string;
  subFont: string;
  subSize: string;
  subColor: string;
}

export interface DashboardConfig {
  welcomeTitle: string;
  welcomeTitleSize: string;
  welcomeSubtitle: string;
  welcomeSubtitleSize: string;
  toolsTitle: string;
  toolsTitleSize: string;
}

export interface GallerySlide {
  url: string;
  title: string;
  subtitle: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}
