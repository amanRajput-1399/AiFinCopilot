import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Bot, Loader2 } from 'lucide-react';
import API from '../api/axios';

const AIChatDrawer = ({ onClose }) => {
  const [userName, setUserName] = useState('User');
  const [inputMessage, setInputMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to latest message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    // Dynamic user name extraction from localStorage
    const savedUser = localStorage.getItem('fin_copilot_user') || localStorage.getItem('user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        if (parsed.name) {
          setUserName(parsed.name);
        }
      } catch (e) {
        console.error("Error reading user data", e);
      }
    }
  }, []);

  useEffect(() => {
    // Dynamic initial greeting
    setMessages([
      {
        id: 1,
        sender: 'bot',
        text: `Hello ${userName}! How can I assist you with your budget, expenses, or debt strategies today?`
      }
    ]);
  }, [userName]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || loading) return;

    const userPrompt = inputMessage.trim();
    const newMsg = { id: Date.now(), sender: 'user', text: userPrompt };
    
    setMessages((prev) => [...prev, newMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      // Fetch JWT Token from LocalStorage
      const token = localStorage.getItem('token') || localStorage.getItem('fin_copilot_token');
      
      const config = {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` })
        }
      };

      // Axios Post Payload matching backend controller inputs
      const payload = {
        message: userPrompt,
        prompt: userPrompt,
        userName: userName
      };

      // Primary AI endpoint hit
      // Direct working endpoint (no 404 fallback)
const res = await API.post('/ai/chat', payload, config);

let aiReply = res.data?.reply || res.data?.message || res.data?.response;

// Agar AI reply stringified JSON ho: '{ "response": "..." }'
if (typeof aiReply === 'string') {
  try {
    const parsed = JSON.parse(aiReply);
    if (parsed?.response) aiReply = parsed.response;
  } catch {
    // Plain text hai, aise hi rehne do
  }
}

setMessages((prev) => [
  ...prev,
  {
    id: Date.now() + 1,
    sender: 'bot',
    text: aiReply || "i don't understand your query please retry."
  }
]);
    } catch (err) {
      console.error("AI Assistant API Error:", err);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: err.response?.data?.error || err.response?.data?.message || "Backend AI Server se connection nahi ho pa raha hai. Please server check karein."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-20 right-6 w-80 md:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col h-[480px]">
      {/* Header */}
      <div className="bg-slate-950 p-4 border-b border-slate-800 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-indigo-400" />
          <h3 className="font-bold text-white text-sm">FinCopilot AI Assistant</h3>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white transition">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages List */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] p-3 rounded-2xl leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-none shadow-md'
                  : 'bg-slate-800 text-slate-200 border border-slate-700/60 rounded-bl-none'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 text-slate-400 p-3 rounded-2xl rounded-bl-none border border-slate-700/60 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
              <span>AI is thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <form onSubmit={handleSend} className="p-3 border-t border-slate-800 bg-slate-950 flex gap-2">
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="Ask AI..."
          className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={loading || !inputMessage.trim()}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white p-2 rounded-xl transition flex items-center justify-center cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

export default AIChatDrawer;