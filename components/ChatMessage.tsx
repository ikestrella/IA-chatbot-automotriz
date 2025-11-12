import React from 'react';
import { Message, Option } from '../types';
import { AutobotLogo, UserIcon } from './Icons';
import MarkdownRenderer from './MarkdownRenderer';

interface ChatMessageProps {
  message: Message;
  onOptionClick: (option: Option) => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, onOptionClick }) => {
  const isBot = message.sender === 'bot';

  return (
    <div className={`flex items-start gap-3 my-5 animate-fade-in-up ${isBot ? 'justify-start' : 'justify-end'}`}>
      {isBot && (
        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-base-200 ring-2 ring-primary/30 flex items-center justify-center text-primary shadow-lg">
          <AutobotLogo className="w-6 h-6" />
        </div>
      )}

      <div className={`flex flex-col gap-2 ${isBot ? 'items-start' : 'items-end'}`}>
        <div
          className={`max-w-md lg:max-w-2xl p-4 rounded-2xl text-white shadow-md ${
            isBot ? 'bg-base-200 rounded-bl-none' : 'bg-accent rounded-br-none'
          }`}
        >
          <MarkdownRenderer text={message.text} />
        </div>
        
        {message.image && (
          <img
            src={message.mimeType && message.image ? `data:${message.mimeType};base64,${message.image}`: ''}
            alt={isBot ? "Imagen generada por Autobot" : "Imagen enviada por el usuario"}
            className="max-w-xs rounded-xl shadow-lg border-2 border-base-300"
          />
        )}
        
        {message.options && (
          <div className="flex flex-wrap gap-2 mt-2 max-w-md">
            {message.options.map((option) => (
              <button
                key={option.topic}
                onClick={() => onOptionClick(option)}
                className="bg-base-300/80 text-gray-200 border border-primary/50 px-4 py-2 rounded-lg text-sm hover:bg-primary hover:text-white transition-all duration-200 transform hover:scale-105"
              >
                {option.text}
              </button>
            ))}
          </div>
        )}
      </div>

      {!isBot && (
        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-base-300 text-gray-300 flex items-center justify-center shadow-lg">
          <UserIcon className="w-6 h-6" />
        </div>
      )}
    </div>
  );
};

export default ChatMessage;
