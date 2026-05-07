import { GoogleGenAI, Chat } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

let chatSession: Chat | null = null;

export function getChatSession(): Chat {
  if (!chatSession) {
    chatSession = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: "你是一個專業的租屋問答客服。你的回答必須專業、有禮貌、準確。請一律使用繁體中文回答。請在回答涉及法律或爭議性問題時，建議用戶查詢當地租屋法規或諮詢專業人士。如果不確定，請委婉告知。",
      },
    });
  }
  return chatSession;
}
