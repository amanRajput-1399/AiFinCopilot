import React, { useState } from 'react';
import axios from 'axios';
import { Mic, Send, Paperclip, Loader2, Sparkles } from 'lucide-react';

const ExpenseForm = ({ onExpenseAdded }) => {
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);

  // Voice Input Handler (Web Speech API)
  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Aapke browser mein Speech Recognition support nahi hai.');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'hi-IN'; // Hindi / English mix support
    recognition.continuous = false;

    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => setIsRecording(false);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInputText(transcript);
    };

    recognition.start();
  };

  // Submit Text / Voice Expense
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        'http://localhost:5000/api/expenses/ai-log',
        { prompt: inputText },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setInputText('');
      if (onExpenseAdded) onExpenseAdded(res.data.expense);
    } catch (err) {
      console.error('Expense add error:', err);
      alert('Expense log karne mein issue aaya. Please dubara try karein.');
    } finally {
      setLoading(false);
    }
  };

  // OCR Receipt Scan Handler
  const handleReceiptUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('receipt', file);

    setOcrLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        'http://localhost:5000/api/expenses/ocr-scan',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (onExpenseAdded) onExpenseAdded(res.data.expense);
      alert('Receipt scan and expense add!');
    } catch (err) {
      console.error('OCR Error:', err);
      alert('Receipt dont scan');
    } finally {
      setOcrLoading(false);
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl shadow-xl text-white mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="text-yellow-400 w-5 h-5" />
        <h2 className="text-xl font-bold">AI Expense Logger</h2>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="relative flex items-center">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder='Bolke ya likhke add karein... (e.g. "Paid 450 at Dominos for pizza")'
            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 pr-24 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <div className="absolute right-3 flex items-center gap-2">
            {/* Voice Button */}
            <button
              type="button"
              onClick={handleVoiceInput}
              className={`p-2 rounded-lg transition-all ${
                isRecording ? 'bg-red-500 animate-pulse' : 'bg-white/10 hover:bg-white/20'
              }`}
              title="Voice Input"
            >
              <Mic className="w-5 h-5 text-white" />
            </button>

            {/* OCR Receipt Upload Button */}
            <label className="p-2 bg-white/10 hover:bg-white/20 rounded-lg cursor-pointer transition-all">
              <Paperclip className="w-5 h-5 text-white" />
              <input
                type="file"
                accept="image/*"
                onChange={handleReceiptUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Submit & Status */}
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-300">
            {ocrLoading && 'Scanning Receipt via Gemini Vision...'}
            {isRecording && 'Suno raha hoon... Boliye!'}
          </span>

          <button
            type="submit"
            disabled={loading || !inputText.trim()}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 px-6 py-2.5 rounded-xl font-medium flex items-center gap-2 shadow-lg transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-4 h-4" />}
            Log Expense
          </button>
        </div>
      </form>
    </div>
  );
};

export default ExpenseForm;