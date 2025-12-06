import { GoogleGenAI } from "@google/genai";
import { Message, User } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateAIResponse = async (
  userMessage: string, 
  history: Message[], 
  contact: User,
  currentUser: User
): Promise<string> => {
  if (!apiKey) {
    console.warn("No API Key found. Returning mock response.");
    return "I can't connect to the server right now (Missing API Key), but I got your message!";
  }

  try {
    const model = 'gemini-2.5-flash';
    
    // Construct a lightweight history context
    // We limit history to last 10 messages to save tokens and keep context fresh
    const recentHistory = history.slice(-10).map(msg => 
      `${msg.senderId === currentUser.id ? 'Me' : contact.name}: ${msg.text}`
    ).join('\n');

    const prompt = `
      Current conversation history:
      ${recentHistory}
      
      Me: ${userMessage}
      
      Instructions:
      Reply to the last message as if you are ${contact.name}.
      Your persona is: ${contact.persona || 'A helpful assistant'}.
      Do NOT include the name prefix (e.g. "${contact.name}:") in your response. Just the message text.
      Keep it brief, like a real WhatsApp text.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        maxOutputTokens: 150, // Keep replies concise like text messages
      }
    });

    return response.text || "👍";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I'm having trouble receiving messages right now.";
  }
};
