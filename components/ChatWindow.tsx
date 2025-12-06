import React, { useState, useRef, useEffect } from 'react';
import { Message, User, MessageStatus } from '../types';
import { ArrowLeft, Send, Paperclip, Mic, Smile, Check, CheckCheck } from 'lucide-react';
import { format } from 'date-fns';

interface ChatWindowProps {
  currentUser: User;
  contact: User;
  messages: Message[];
  onSendMessage: (text: string) => void;
  onBack: () => void; // For mobile
  isTyping?: boolean;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ 
  currentUser, 
  contact, 
  messages, 
  onSendMessage,
  onBack,
  isTyping
}) => {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (inputText.trim()) {
      onSendMessage(inputText);
      setInputText('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#efeae2]">
      {/* Header */}
      <div className="bg-[#f0f2f5] px-4 py-2.5 flex items-center justify-between border-b border-gray-300 z-10">
        <div className="flex items-center">
          <button onClick={onBack} className="md:hidden mr-2 text-gray-600">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <img 
            src={contact.avatar} 
            alt={contact.name} 
            className="w-10 h-10 rounded-full mr-3 object-cover"
          />
          <div className="flex flex-col justify-center">
            <h2 className="text-gray-800 font-medium leading-tight">{contact.name}</h2>
            <span className="text-xs text-gray-500">
              {isTyping ? 'typing...' : contact.about}
            </span>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 whatsapp-bg relative">
        <div className="space-y-2 flex flex-col">
          {messages.map((msg) => {
            const isMe = msg.senderId === currentUser.id;
            return (
              <div 
                key={msg.id} 
                className={`max-w-[85%] md:max-w-[65%] rounded-lg px-2 py-1 shadow-sm relative text-sm ${
                  isMe 
                    ? 'bg-[#d9fdd3] self-end rounded-tr-none' 
                    : 'bg-white self-start rounded-tl-none'
                }`}
              >
                <div className="px-1 pb-4 pt-1 text-gray-800 whitespace-pre-wrap leading-relaxed">
                  {msg.text}
                </div>
                <div className="absolute right-2 bottom-1 flex items-center space-x-1">
                  <span className="text-[10px] text-gray-500">
                    {format(msg.timestamp, 'HH:mm')}
                  </span>
                  {isMe && (
                    <span>
                      {msg.status === MessageStatus.READ ? (
                        <CheckCheck className="w-3.5 h-3.5 text-blue-500" />
                      ) : msg.status === MessageStatus.DELIVERED ? (
                        <CheckCheck className="w-3.5 h-3.5 text-gray-400" />
                      ) : (
                        <Check className="w-3.5 h-3.5 text-gray-400" />
                      )}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
          {isTyping && (
             <div className="bg-white self-start rounded-lg rounded-tl-none px-4 py-2 shadow-sm">
               <div className="flex space-x-1 h-4 items-center">
                 <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                 <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                 <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-[#f0f2f5] px-4 py-2 flex items-center space-x-2 z-10">
        <button className="text-gray-500 hover:text-gray-600">
          <Smile className="w-6 h-6" />
        </button>
        <button className="text-gray-500 hover:text-gray-600">
          <Paperclip className="w-6 h-6" />
        </button>
        
        <div className="flex-1 bg-white rounded-lg flex items-center px-4 py-2">
          <input
            type="text"
            className="w-full bg-transparent focus:outline-none text-sm text-gray-800 placeholder-gray-500"
            placeholder="Type a message"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>

        {inputText.trim() ? (
          <button onClick={() => handleSend()} className="text-[#00a884] hover:text-[#008f6f]">
            <Send className="w-6 h-6" />
          </button>
        ) : (
          <button className="text-gray-500 hover:text-gray-600">
            <Mic className="w-6 h-6" />
          </button>
        )}
      </div>
    </div>
  );
};
