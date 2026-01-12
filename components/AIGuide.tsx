import React, { useState, useRef, useEffect } from 'react';
import { generateHikingAdvice } from '../services/geminiService';
import { ChatMessage } from '../types';

export const AIGuide: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
        id: 'welcome',
        role: 'model',
        text: '안녕하세요! 그린로드 AI 가이드입니다. 산행 코스, 날씨별 준비물, 안전 수칙 등 궁금한 점을 물어보세요!',
        timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const responseText = await generateHikingAdvice(userMsg.text);

    const modelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: Date.now()
    };

    setMessages(prev => [...prev, modelMsg]);
    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
      if(e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          handleSend();
      }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] bg-gray-50">
       <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
             <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl p-3 px-4 shadow-sm text-sm ${
                    msg.role === 'user' 
                    ? 'bg-green-600 text-white rounded-br-none' 
                    : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
                }`}>
                    {msg.text}
                </div>
             </div>
          ))}
          {isLoading && (
              <div className="flex justify-start">
                  <div className="bg-white p-3 rounded-2xl rounded-bl-none border border-gray-200 shadow-sm flex items-center space-x-2">
                       <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce"></div>
                       <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce delay-75"></div>
                       <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce delay-150"></div>
                  </div>
              </div>
          )}
          <div ref={messagesEndRef} />
       </div>

       <div className="p-3 bg-white border-t border-gray-200">
           <div className="flex items-center gap-2">
               <input
                 type="text"
                 value={input}
                 onChange={(e) => setInput(e.target.value)}
                 onKeyDown={handleKeyDown}
                 placeholder="예: 겨울 청계산 산행 준비물 알려줘"
                 className="flex-1 bg-gray-100 border-0 rounded-full px-4 py-3 text-sm focus:ring-2 focus:ring-green-500 focus:outline-none"
               />
               <button 
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="bg-green-600 text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
               >
                   <i className="fa-solid fa-paper-plane text-sm"></i>
               </button>
           </div>
       </div>
    </div>
  );
};