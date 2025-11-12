import React from 'react';

// A more stylized logo for Autobot
export const AutobotLogo: React.FC<{ className?: string }> = ({ className }) => (
    <svg 
        className={className}
        viewBox="0 0 24 24" 
        fill="currentColor" 
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M19.5 12.5C19.5 11.12 20.62 10 22 10V9C22 7.5 21 6 20 6H4C3 6 2 7.5 2 9V10C3.38 10 4.5 11.12 4.5 12.5C4.5 13.88 3.38 15 2 15V16C2 17.5 3 19 4 19H20C21 19 22 17.5 22 16V15C20.62 15 19.5 13.88 19.5 12.5ZM17 16H7V14H17V16ZM17 11H7V9H17V11Z"/>
        <path d="M12 4C13.66 4 15 2.66 15 1C15 0.45 14.55 0 14 0H10C9.45 0 9 0.45 9 1C9 2.66 10.34 4 12 4Z" />
    </svg>
);


export const SendIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
  </svg>
);

export const UserIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    className={className}
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

export const PaperclipIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
  </svg>
);

export const LoadingSpinner: React.FC<{ className?: string }> = ({ className }) => (
    <div className={`w-6 h-6 border-2 border-t-transparent border-white rounded-full animate-spin ${className}`}></div>
);
