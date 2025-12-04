
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-white dark:bg-slate-900 shadow-lg shadow-slate-200/50 dark:shadow-black/20 rounded-3xl border border-slate-100 dark:border-slate-800 p-6 md:p-8 transition-all duration-300 hover:shadow-xl ${className}`}>
      {children}
    </div>
  );
};

export default Card;
