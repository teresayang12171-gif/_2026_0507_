import { useState, useRef, useEffect } from "react";
import { Send, User, Bot, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getChatSession } from "../services/geminiService";
import { Chat } from "@google/genai";

interface Message {
  id: string;
  role: "user" | "bot";
  text: string;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", role: "bot", text: "您好！我是您的租屋小管家。請問有什麼租屋相關的問題需要我協助嗎？" },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatRef = useRef<Chat | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatRef.current = getChatSession();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !chatRef.current) return;

    const userMessage: Message = { id: Date.now().toString(), role: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await chatRef.current.sendMessage({ message: input });
      if (response.text) {
        const botMessage: Message = { id: (Date.now() + 1).toString(), role: "bot", text: response.text };
        setMessages((prev) => [...prev, botMessage]);
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [...prev, { id: Date.now().toString(), role: "bot", text: "抱歉，目前無法處理您的請求，請稍後再試。" }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="chat-container" className="flex flex-col h-screen max-w-4xl mx-auto border border-[#E6E2D3] bg-[#F7F5F0] font-sans text-[#4A443F]">
      <div id="chat-header" className="p-6 border-b border-[#E6E2D3] bg-white flex items-center justify-between">
        <h1 className="text-xl font-semibold text-[#4A443F] tracking-tight">安居 · 租屋智能助手</h1>
      </div>
      
      <div id="chat-messages" ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`flex gap-4 max-w-[80%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${msg.role === "user" ? "bg-[#A6998A]" : "bg-[#8BA888]"}`}>
                  {msg.role === "user" ? <User size={20} className="text-white" /> : <span className="text-white text-xs">安居</span>}
                </div>
                <div className={`p-4 rounded-2xl ${msg.role === "user" ? "bg-[#D98C68] text-white rounded-tr-none" : "bg-[#F7F5F0] text-[#4A443F] rounded-tl-none border border-[#E6E2D3]"}`}>
                  {msg.text}
                </div>
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
              <div className="flex gap-3 items-center p-4 bg-[#F7F5F0] rounded-2xl text-[#9E988F] border border-[#E6E2D3]">
                <Loader2 size={16} className="animate-spin" /> 正在輸入中...
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div id="chat-input" className="p-6 border-t border-[#F0EDE6] bg-white">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSend()}
            placeholder="在此輸入您的租屋疑問..."
            className="w-full pl-6 pr-24 py-4 bg-[#F7F5F0] border-none rounded-2xl text-sm focus:ring-2 focus:ring-[#8BA888] outline-none text-[#4A443F]"
          />
          <button
            onClick={handleSend}
            disabled={isLoading}
            className="absolute right-4 px-6 py-2 bg-[#8BA888] text-white rounded-xl text-sm font-medium hover:bg-[#7A9877] disabled:opacity-50 transition-colors"
          >
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : "傳送"}
          </button>
        </div>
        <p className="text-[10px] text-center text-[#B0AAA0] mt-3 uppercase tracking-widest">
          AI 助手提供之資訊僅供參考，具體法律訴訟請諮詢專業律師
        </p>
      </div>
    </div>
  );
}
