import React from 'react';
import { Chat, User } from '../types';
import { MOCK_CONTACTS } from '../constants';
import { Search, MoreVertical, MessageSquarePlus } from 'lucide-react';
import { format } from 'date-fns';

interface ChatListProps {
  currentUser: User;
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onLogout: () => void;
}

export const ChatList: React.FC<ChatListProps> = ({ 
  currentUser, 
  chats, 
  activeChatId, 
  onSelectChat,
  onLogout
}) => {
  
  // Combine contacts with chat history
  const displayItems = MOCK_CONTACTS.map(contact => {
    const existingChat = chats.find(c => c.contactId === contact.id);
    return {
      contact,
      lastMessage: existingChat?.lastMessage,
      unreadCount: existingChat?.unreadCount || 0
    };
  }).sort((a, b) => {
    // Sort by last message time, descending
    const timeA = a.lastMessage?.timestamp || 0;
    const timeB = b.lastMessage?.timestamp || 0;
    return timeB - timeA;
  });

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-300">
      {/* Header */}
      <div className="bg-[#f0f2f5] px-4 py-3 flex justify-between items-center border-b border-gray-300">
        <img 
          src={currentUser.avatar} 
          alt="Profile" 
          className="w-10 h-10 rounded-full cursor-pointer"
          title={currentUser.name}
        />
        <div className="flex gap-4 text-gray-600">
          <button title="New Chat"><MessageSquarePlus className="w-6 h-6" /></button>
          <button onClick={onLogout} title="Logout"><MoreVertical className="w-6 h-6" /></button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-2 border-b border-gray-200">
        <div className="bg-[#f0f2f5] rounded-lg flex items-center px-3 py-1.5">
          <Search className="w-5 h-5 text-gray-500 mr-3" />
          <input 
            type="text" 
            placeholder="Search or start new chat" 
            className="bg-transparent w-full text-sm focus:outline-none"
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {displayItems.map(({ contact, lastMessage, unreadCount }) => (
          <div 
            key={contact.id}
            onClick={() => onSelectChat(contact.id)}
            className={`flex items-center px-3 py-3 cursor-pointer hover:bg-[#f5f6f6] border-b border-gray-100 ${activeChatId === contact.id ? 'bg-[#f0f2f5]' : ''}`}
          >
            <img 
              src={contact.avatar} 
              alt={contact.name} 
              className="w-12 h-12 rounded-full mr-3 object-cover"
            />
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="text-gray-900 font-medium truncate">{contact.name}</h3>
                {lastMessage && (
                  <span className="text-xs text-gray-500">
                    {format(lastMessage.timestamp, 'HH:mm')}
                  </span>
                )}
              </div>
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-500 truncate pr-2">
                  {lastMessage ? lastMessage.text : <span className="italic text-gray-400">Tap to start chatting</span>}
                </p>
                {unreadCount > 0 && (
                  <span className="bg-[#25d366] text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {unreadCount}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
