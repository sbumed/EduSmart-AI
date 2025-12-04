
import React, { useState, useEffect } from 'react';
import GalleryEditModal from './GalleryEditModal';
import type { GallerySlide } from '../types';

interface DashboardGalleryProps {
  slides: GallerySlide[];
  onUpdate: (slides: GallerySlide[]) => void;
}

const DashboardGallery: React.FC<DashboardGalleryProps> = ({ slides, onUpdate }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Handle empty slides case to prevent crashes
  const activeSlides = slides.length > 0 ? slides : [{
    url: 'https://via.placeholder.com/1200x600?text=No+Image',
    title: 'ยินดีต้อนรับ',
    subtitle: 'เพิ่มรูปภาพกิจกรรมของคุณที่นี่'
  }];

  const prevSlide = () => {
    const isFirstSlide = currentIndex === 0;
    const newIndex = isFirstSlide ? activeSlides.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  };

  const nextSlide = () => {
    const isLastSlide = currentIndex === activeSlides.length - 1;
    const newIndex = isLastSlide ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  };

  const goToSlide = (slideIndex: number) => {
    setCurrentIndex(slideIndex);
  };

  // Auto-play functionality
  useEffect(() => {
    const interval = setInterval(() => {
      if (activeSlides.length > 1) {
          nextSlide();
      }
    }, 5000); 

    return () => clearInterval(interval);
  }, [currentIndex, activeSlides.length]);

  return (
    <>
      <div className="w-full h-[250px] sm:h-[350px] md:h-[450px] relative group rounded-3xl overflow-hidden shadow-xl shadow-slate-200 dark:shadow-black/30 mb-8 border border-slate-100 dark:border-slate-800">
        
        {/* Edit Button (Always Visible & Prominent) */}
        <button 
            onClick={() => setIsEditModalOpen(true)}
            className="absolute top-4 right-4 z-30 px-4 py-2 bg-black/40 hover:bg-black/60 text-white rounded-full backdrop-blur-md border border-white/20 shadow-lg transition-all duration-300 flex items-center gap-2 group/btn"
            title="แก้ไขรูปภาพแกลเลอรี่"
        >
            <svg className="w-4 h-4 group-hover/btn:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            <span className="text-xs font-bold tracking-wide">แก้ไขรูปภาพ</span>
        </button>

        {/* Image Background */}
        <div 
          style={{ backgroundImage: `url(${activeSlides[currentIndex].url})` }} 
          className="w-full h-full bg-center bg-cover duration-700 ease-in-out transition-all transform hover:scale-105"
        >
          {/* Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
        </div>

        {/* Text Content */}
        <div className="absolute bottom-0 left-0 p-6 md:p-10 w-full text-white animate-slide-up">
          <div className="bg-white/10 backdrop-blur-md p-4 md:p-6 rounded-2xl border border-white/20 inline-block max-w-2xl">
            <h3 className="text-xl md:text-3xl font-bold mb-2 drop-shadow-md">{activeSlides[currentIndex].title}</h3>
            <p className="text-sm md:text-lg text-slate-200 drop-shadow-sm">{activeSlides[currentIndex].subtitle}</p>
          </div>
        </div>

        {/* Left Arrow */}
        <div className="hidden group-hover:block absolute top-[50%] -translate-x-0 translate-y-[-50%] left-5 text-2xl rounded-full p-2 bg-black/30 text-white cursor-pointer hover:bg-black/50 transition-all backdrop-blur-sm">
          <button onClick={prevSlide}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>
        </div>

        {/* Right Arrow */}
        <div className="hidden group-hover:block absolute top-[50%] -translate-x-0 translate-y-[-50%] right-5 text-2xl rounded-full p-2 bg-black/30 text-white cursor-pointer hover:bg-black/50 transition-all backdrop-blur-sm">
          <button onClick={nextSlide}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>
        </div>

        {/* Dots */}
        <div className="absolute bottom-4 right-0 left-0 flex items-center justify-center gap-2">
          {activeSlides.map((_, slideIndex) => (
            <div
              key={slideIndex}
              onClick={() => goToSlide(slideIndex)}
              className={`transition-all duration-300 cursor-pointer rounded-full ${
                currentIndex === slideIndex 
                  ? 'w-8 h-2 bg-white shadow-lg' 
                  : 'w-2 h-2 bg-white/50 hover:bg-white/80'
              }`}
            ></div>
          ))}
        </div>
      </div>

      <GalleryEditModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        slides={slides}
        onSave={onUpdate}
      />
    </>
  );
};

export default DashboardGallery;
