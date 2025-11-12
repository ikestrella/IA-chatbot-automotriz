import React, { useState, useRef } from 'react';
import { Option } from '../types';
import { AutobotLogo, SendIcon, PaperclipIcon } from './Icons';
import { INITIAL_OPTIONS } from '../constants';

interface WelcomeScreenProps {
  onStartChat: (option: Option) => void;
  onCustomQuestion: (question: string, image?: { data: string; type: string }) => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStartChat, onCustomQuestion }) => {
  const [questionInput, setQuestionInput] = useState('');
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

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (questionInput.trim() || imageFile) {
      onCustomQuestion(questionInput.trim(), imageFile ? { data: imageFile.data, type: imageFile.type } : undefined);
      setQuestionInput('');
      setImageFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="relative z-10 flex flex-col items-center justify-center h-full p-4 text-center animate-fade-in-up">
      <AutobotLogo className="w-24 h-24 mb-4 text-primary animate-pulse-subtle" />
      <h1 className="text-4xl font-bold text-primary">AUTOBOT</h1>
      <p className="mt-2 text-lg text-gray-400">Tu Asistente Experto en Motores Vehiculares</p>

      <p className="mt-8 mb-6 max-w-lg text-gray-300">
        Selecciona un tema para empezar o haz tu pregunta directamente. Estoy aquí para ayudarte a entender y cuidar tu vehículo.
      </p>

      <div className="w-full max-w-2xl grid grid-cols-1 gap-3 md:grid-cols-2">
        {INITIAL_OPTIONS.map((option) => (
          <button
            key={option.topic}
            onClick={() => onStartChat(option)}
            className="bg-base-200 text-gray-200 border border-base-300/50 px-5 py-4 rounded-lg text-base text-left hover:bg-primary hover:text-white transition-all duration-200 transform hover:scale-105 flex items-center justify-between group"
          >
            <span>{option.text}</span>
            <span className="text-primary/50 text-xl group-hover:text-white transition-colors">&rarr;</span>
          </button>
        ))}
      </div>

      <div className="w-full max-w-2xl mt-8">
        {imageFile && (
            <div className="bg-base-200/80 p-2 rounded-t-lg flex items-center justify-between animate-fade-in-up">
              <span className="text-sm text-gray-400 truncate px-2">Adjunto: {imageFile.name}</span>
              <button onClick={() => {
                  setImageFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }} className="text-gray-500 hover:text-white font-bold p-1">✕</button>
            </div>
        )}
        <form onSubmit={handleFormSubmit} className={`flex items-center gap-3 bg-base-200/80 backdrop-blur-sm p-3 border border-base-300/50 ${imageFile ? 'rounded-b-lg' : 'rounded-lg'}`}>
            <input
                type="file"
                id="welcomeImageUploader"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
                ref={fileInputRef}
            />
            <label
                htmlFor="welcomeImageUploader"
                className="cursor-pointer text-gray-400 hover:text-primary p-2 rounded-full transition-colors"
                aria-label="Adjuntar imagen"
            >
                <PaperclipIcon className="w-6 h-6" />
            </label>
            <input
                type="text"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                placeholder="O escribe tu pregunta aquí..."
                className="flex-1 bg-transparent text-white focus:outline-none placeholder-gray-500"
            />
            <button
                type="submit"
                disabled={!questionInput.trim() && !imageFile}
                className="bg-accent text-white rounded-lg p-3 hover:bg-teal-500 disabled:bg-base-300 disabled:cursor-not-allowed transform hover:scale-110 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 focus:ring-primary"
                aria-label="Enviar pregunta"
            >
                <SendIcon className="w-6 h-6"/>
            </button>
        </form>
      </div>
    </div>
  );
};

export default WelcomeScreen;