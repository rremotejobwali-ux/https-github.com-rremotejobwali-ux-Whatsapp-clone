export interface User {
  id: string;
  name: string;
  phoneNumber: string;
  avatar: string;
  about: string;
  isAi?: boolean; // Flag to identify if this contact is powered by Gemini
  persona?: string; // System instruction for Gemini
}

export enum MessageStatus {
  SENT = 'SENT',
  DELIVERED = 'DELIVERED',
  READ = 'READ'
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  timestamp: number;
  status: MessageStatus;
}

export interface Chat {
  id: string; // usually the contact's ID for 1-on-1
  contactId: string;
  unreadCount: number;
  lastMessage?: Message;
  draft?: string;
}
