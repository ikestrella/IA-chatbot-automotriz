import React, { useState, useEffect, useRef } from 'react';
import { Message, Topic, Option } from './types';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import { generateResponse, getInitialResponse } from './services/geminiService';
import { AutobotLogo, LoadingSpinner } from './components/Icons';
import WelcomeScreen from './components/WelcomeScreen';
import { INITIAL_OPTIONS } from './constants';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isChatActive, setIsChatActive] = useState<boolean>(false);
  const [currentTopic, setCurrentTopic] = useState<Topic>(Topic.GREETING);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isChatActive) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isChatActive]);
  
  const handleStartChat = (option: Option) => {
    setCurrentTopic(option.topic);
    setIsChatActive(true);

    const initialBotResponse = getInitialResponse(option.topic);
    if (initialBotResponse) {
      const introMessage: Message = {
        id: 'initial-bot-message',
        sender: 'bot',
        text: initialBotResponse.text,
        options: INITIAL_OPTIONS,
      };
      setMessages([introMessage]);
    }
  };

  const handleCustomQuestion = (question: string, image?: { data: string; type: string }) => {
    setCurrentTopic(Topic.CUSTOM);
    setIsChatActive(true);
    handleSendMessage(question, image);
  };

  const handleSendMessage = async (text: string, image?: { data: string; type: string }) => {
    if (!text && !image) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: text || 'Analiza esta imagen, por favor.',
      ...(image && { image: image.data, mimeType: image.type }),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const botResponse = await generateResponse(messages, userMessage, currentTopic);

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: botResponse.text,
        ...(botResponse.image && { image: botResponse.image, mimeType: botResponse.mimeType }),
        ...(currentTopic === Topic.CUSTOM && { options: INITIAL_OPTIONS }),
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: "Hubo un error al procesar tu solicitud. Por favor, intenta de nuevo.",
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleOptionClick = (option: Option) => {
     handleStartChat(option);
  }

  return (
    <div className="flex flex-col h-screen bg-base-100 text-gray-200 font-sans">
      {!isChatActive ? (
        <WelcomeScreen onStartChat={handleStartChat} onCustomQuestion={handleCustomQuestion} />
      ) : (
        <>
          <header className="sticky top-0 z-10 bg-base-100/80 backdrop-blur-sm p-4 border-b border-base-300/50 flex items-center justify-center gap-3">
            <AutobotLogo className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-xl font-bold text-primary">AUTOBOT</h1>
              <p className="text-sm text-gray-400">Asistente de Mantenimiento Preventivo</p>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-4" aria-live="polite">
            <div className="max-w-4xl mx-auto">
              {messages.map(msg => (
                <ChatMessage key={msg.id} message={msg} onOptionClick={handleOptionClick} />
              ))}
              {isLoading && (
                 <div className="flex items-start gap-3 my-5 animate-fade-in-up justify-start">
                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-base-200 ring-2 ring-primary/30 flex items-center justify-center text-primary shadow-lg">
                        <AutobotLogo className="w-6 h-6" />
                    </div>
                    <div className="bg-base-200 rounded-2xl rounded-bl-none p-4">
                        <div className="flex items-center space-x-2">
                           <LoadingSpinner className="w-5 h-5 border-gray-400 border-t-transparent" />
                           <span className="text-sm text-gray-400">Autobot está pensando...</span>
                        </div>
                    </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          </main>

          <footer className="sticky bottom-0 z-10">
            <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
          </footer>
        </>
      )}
    </div>
  );
};

export default App;