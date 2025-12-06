import React, { useState } from 'react';
import { User } from '../types';
import { saveUser } from '../services/storageService';
import { Button } from './Button';
import { MessageSquare } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;

    const newUser: User = {
      id: 'u_' + Date.now(),
      name,
      phoneNumber: phone,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=00a884&color=fff`,
      about: 'Hey there! I am using WhatsApp.',
    };

    saveUser(newUser);
    onLogin(newUser);
  };

  return (
    <div className="min-h-screen bg-[#d1d7db] flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded shadow-lg max-w-md w-full">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-[#00a884] rounded-full flex items-center justify-center mb-4">
            <MessageSquare className="text-white w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Welcome to WhatsApp Clone</h1>
          <p className="text-gray-500 text-center mt-2">Sign in to start messaging</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-[#00a884]"
              placeholder="e.g. John Doe"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-[#00a884]"
              placeholder="e.g. +1 555 0000"
              required
            />
          </div>
          <Button type="submit" className="w-full">
            Start Chatting
          </Button>
        </form>
        
        <div className="mt-6 text-xs text-gray-400 text-center">
          <p>By continuing, you agree to our Terms of Service.</p>
          <p>This is a demo application.</p>
        </div>
      </div>
    </div>
  );
};
