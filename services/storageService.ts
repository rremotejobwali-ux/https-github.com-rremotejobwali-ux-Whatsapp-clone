import { Chat, Message, User } from "../types";

const KEYS = {
  USER: 'whatsapp_clone_user',
  MESSAGES: 'whatsapp_clone_messages',
};

export const saveUser = (user: User) => {
  localStorage.setItem(KEYS.USER, JSON.stringify(user));
};

export const getUser = (): User | null => {
  const data = localStorage.getItem(KEYS.USER);
  return data ? JSON.parse(data) : null;
};

export const logoutUser = () => {
  localStorage.removeItem(KEYS.USER);
};

export const getMessages = (): Message[] => {
  const data = localStorage.getItem(KEYS.MESSAGES);
  return data ? JSON.parse(data) : [];
};

export const saveMessage = (msg: Message) => {
  const messages = getMessages();
  messages.push(msg);
  localStorage.setItem(KEYS.MESSAGES, JSON.stringify(messages));
};

export const updateMessageStatus = (msgId: string, status: any) => {
  const messages = getMessages();
  const index = messages.findIndex(m => m.id === msgId);
  if (index !== -1) {
    messages[index].status = status;
    localStorage.setItem(KEYS.MESSAGES, JSON.stringify(messages));
  }
};
