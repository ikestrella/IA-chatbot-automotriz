import React, { useState, useRef } from 'react';
import { SendIcon, PaperclipIcon, LoadingSpinner } from './Icons';

interface ChatInputProps {
  onSendMessage: (text: string, image?: { data: string; type: string }) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const [imageFile, setImageFile] = useState<{ data: string; type: string; name: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setImageFile({ data: base64String, type: file.type, name: file.name });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((input.trim() || imageFile) && !isLoading) {
      onSendMessage(input.trim(), imageFile ? { data: imageFile.data, type: imageFile.type } : undefined);
      setInput('');
      setImageFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      {imageFile && (
        <div className="bg-base-200/80 p-2 rounded-t-lg flex items-center justify-between animate-fade-in-up">
          <span className="text-sm text-gray-400 truncate px-2">Adjunto: {imageFile.name}</span>
          <button onClick={() => setImageFile(null)} className="text-gray-500 hover:text-white font-bold p-1">✕</button>
        </div>
      )}
      <form onSubmit={handleSubmit} className={`flex items-center gap-3 bg-base-200/80 backdrop-blur-sm p-3 border border-base-300/50 ${imageFile ? 'rounded-b-lg' : 'rounded-lg'}`}>
        <input
          type="file"
          id="imageUploader"
          accept="image/*"
          className="hidden"
          onChange={handleImageChange}
          ref={fileInputRef}
        />
        <label
          htmlFor="imageUploader"
          className="cursor-pointer text-gray-400 hover:text-primary p-2 rounded-full transition-colors"
          aria-label="Adjuntar imagen"
        >
          <PaperclipIcon className="w-6 h-6" />
        </label>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe tu mensaje o adjunta una imagen..."
          disabled={isLoading}
          className="flex-grow bg-transparent text-white focus:outline-none disabled:opacity-50 placeholder-gray-500"
          autoComplete="off"
        />
        <button
          type="submit"
          disabled={isLoading || (!input.trim() && !imageFile)}
          className="bg-accent text-white rounded-lg p-3 hover:bg-teal-500 disabled:bg-base-300 disabled:cursor-not-allowed transform hover:scale-110 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 focus:ring-primary"
          aria-label="Enviar mensaje"
        >
          {isLoading ? <LoadingSpinner className="w-5 h-5"/> : <SendIcon className="w-5 h-5" />}
        </button>
      </form>
    </div>
  );
};

export default ChatInput;