import React, { useState, useEffect, useCallback } from 'react';
import { Auth } from './components/Auth';
import { ChatList } from './components/ChatList';
import { ChatWindow } from './components/ChatWindow';
import { User, Message, Chat, MessageStatus } from './types';
import { getUser, logoutUser, getMessages, saveMessage, updateMessageStatus } from './services/storageService';
import { MOCK_CONTACTS } from './constants';
import { generateAIResponse } from './services/geminiService';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [allMessages, setAllMessages] = useState<Message[]>([]);
  const [typingStatus, setTypingStatus] = useState<{[key: string]: boolean}>({});

  // Initialize app state
  useEffect(() => {
    const storedUser = getUser();
    if (storedUser) {
      setCurrentUser(storedUser);
    }
    const storedMessages = getMessages();
    setAllMessages(storedMessages);
  }, []);

  // Update read receipts when opening a chat
  useEffect(() => {
    if (activeChatId && currentUser) {
      const unreadMessages = allMessages.filter(
        m => m.senderId === activeChatId && m.status !== MessageStatus.READ
      );
      
      if (unreadMessages.length > 0) {
        unreadMessages.forEach(m => updateMessageStatus(m.id, MessageStatus.READ));
        // Refresh state
        setAllMessages(getMessages());
      }
    }
  }, [activeChatId, allMessages, currentUser]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setActiveChatId(null);
  };

  const handleSendMessage = async (text: string) => {
    if (!currentUser || !activeChatId) return;

    const newMessage: Message = {
      id: `msg_${Date.now()}`,
      chatId: activeChatId,
      senderId: currentUser.id,
      text,
      timestamp: Date.now(),
      status: MessageStatus.SENT
    };

    // Optimistic Update
    saveMessage(newMessage);
    setAllMessages(prev => [...prev, newMessage]);

    // Update status to Delivered after short delay (simulated network)
    setTimeout(() => {
      updateMessageStatus(newMessage.id, MessageStatus.DELIVERED);
      setAllMessages(getMessages());
    }, 1000);

    // AI Response Logic
    const contact = MOCK_CONTACTS.find(c => c.id === activeChatId);
    if (contact && contact.isAi) {
      handleAIResponse(activeChatId, contact, text);
    }
  };

  const handleAIResponse = useCallback(async (contactId: string, contact: User, userMessage: string) => {
    // 1. Set typing indicator
    setTimeout(() => {
      setTypingStatus(prev => ({ ...prev, [contactId]: true }));
    }, 1500);

    // 2. Generate content (fetch time)
    // Filter history for this chat
    const chatHistory = getMessages().filter(
      m => m.senderId === contactId || (m.senderId === currentUser?.id && m.chatId === contactId)
    );

    const replyText = await generateAIResponse(userMessage, chatHistory, contact, currentUser!);

    // 3. Stop typing and send message
    setTimeout(() => {
      setTypingStatus(prev => ({ ...prev, [contactId]: false }));
      
      const aiMessage: Message = {
        id: `msg_${Date.now()}_ai`,
        chatId: contactId, // For group logic, this might differ, but for 1:1 using contactId is fine as "Room ID" logic
        senderId: contactId,
        text: replyText,
        timestamp: Date.now(),
        status: MessageStatus.DELIVERED // Incoming messages are delivered
      };

      saveMessage(aiMessage);
      setAllMessages(prev => [...prev, aiMessage]);

      // If user is currently looking at this chat, mark as read immediately?
      // For now, let the useEffect handle Read status if active
    }, 3000 + Math.random() * 2000); // Random delay 3-5s for realism
  }, [currentUser]);


  // Computed Chats for Sidebar
  const chats: Chat[] = MOCK_CONTACTS.map(contact => {
    // Find messages exchanged with this contact
    // Logic: Message where (sender is Me AND chat is Contact) OR (sender is Contact)
    const msgs = allMessages.filter(m => 
      (m.senderId === currentUser?.id && m.chatId === contact.id) || 
      (m.senderId === contact.id)
    );
    
    const lastMessage = msgs.length > 0 ? msgs[msgs.length - 1] : undefined;
    const unreadCount = msgs.filter(m => m.senderId === contact.id && m.status !== MessageStatus.READ).length;

    return {
      id: contact.id,
      contactId: contact.id,
      unreadCount,
      lastMessage
    };
  });

  const activeContact = activeChatId ? MOCK_CONTACTS.find(c => c.id === activeChatId) : null;
  const activeMessages = activeChatId ? allMessages.filter(m => 
    (m.senderId === currentUser?.id && m.chatId === activeChatId) || 
    (m.senderId === activeChatId)
  ) : [];

  if (!currentUser) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#d1d7db] xl:px-8 xl:py-4">
      <div className="flex w-full h-full bg-white xl:shadow-lg xl:rounded-lg overflow-hidden">
        
        {/* Sidebar: Hidden on mobile if chat is active */}
        <div className={`w-full md:w-[30%] lg:w-[30%] border-r border-gray-300 flex flex-col ${activeChatId ? 'hidden md:flex' : 'flex'}`}>
          <ChatList 
            currentUser={currentUser}
            chats={chats}
            activeChatId={activeChatId}
            onSelectChat={setActiveChatId}
            onLogout={handleLogout}
          />
        </div>

        {/* Chat Window: Hidden on mobile if no chat active */}
        <div className={`w-full md:w-[70%] lg:w-[70%] bg-[#efeae2] relative ${!activeChatId ? 'hidden md:block' : 'block'}`}>
          {activeChatId && activeContact ? (
            <ChatWindow 
              currentUser={currentUser}
              contact={activeContact}
              messages={activeMessages}
              onSendMessage={handleSendMessage}
              onBack={() => setActiveChatId(null)}
              isTyping={typingStatus[activeChatId]}
            />
          ) : (
            <div className="hidden md:flex flex-col items-center justify-center h-full text-center p-10 border-b-[6px] border-[#25d366]">
              <img src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" alt="WhatsApp" className="w-24 h-24 mb-6 opacity-30" />
              <h1 className="text-3xl font-light text-gray-600 mb-4">WhatsApp Web</h1>
              <p className="text-gray-500">Send and receive messages without keeping your phone online.<br/>Use WhatsApp on up to 4 linked devices and 1 phone.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
