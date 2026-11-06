import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, X, Loader2 } from 'lucide-react';
import API from '../api/axios'; // Central Axios instance

const VoiceLogger = ({ onClose, onAddExpense }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [status, setStatus] = useState('Click mic to start listening...');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setStatus('Speech Recognition not supported in this browser. Please use Chrome.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US'; // Pure English ya Hindlish audio ke liye 'en-IN' bhi use kar sakte hain
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      setStatus('Listening... Speak your expense (e.g. "500 rupees for food")');
    };

    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);
      setStatus('Voice captured! Click process to log expense.');
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      if (event.error === 'not-allowed') {
        setStatus('Microphone access blocked. Enable permission in address bar.');
      } else {
        setStatus('Could not hear clearly. Click mic to try again.');
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error("Mic start error:", err);
      }
    }
  };

  const handleProcessExpense = async () => {
    if (!transcript) return;

    try {
      setIsProcessing(true);

      // Backend Voice Parsing API hit
      const response = await API.post('/expenses/parse-voice', { prompt: transcript });

      if (response.data.success || response.data.transaction) {
        alert("Voice expense logged successfully!");
        
        if (onAddExpense) {
          onAddExpense(response.data.transaction);
        }
        onClose();
      }
    } catch (error) {
      console.error("Voice Processing Error:", error);
      alert(error.response?.data?.error || "Failed to process voice entry.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="w-full max-w-md glass-card rounded-2xl p-6 text-center space-y-6 bg-slate-900 border border-slate-800 text-white">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <h3 className="font-bold text-white text-base">Voice AI Logger</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white" disabled={isProcessing}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 flex flex-col items-center gap-4">
          <button
            onClick={toggleListening}
            disabled={isProcessing}
            className={`p-6 rounded-full border transition-all ${
              isListening
                ? 'bg-rose-600/20 text-rose-400 border-rose-500 animate-pulse'
                : 'bg-indigo-600/20 text-indigo-400 border-indigo-500 hover:bg-indigo-600/30'
            }`}
          >
            {isListening ? <Mic className="w-10 h-10 animate-bounce" /> : <MicOff className="w-10 h-10" />}
          </button>

          <p className="text-sm text-slate-300 font-medium px-4">{status}</p>

          {transcript && (
            <div className="w-full p-3 bg-slate-800/80 rounded-xl text-left border border-slate-700">
              <p className="text-xs text-slate-400 mb-1">Heard Text:</p>
              <p className="text-sm text-indigo-300 font-semibold">"{transcript}"</p>
            </div>
          )}

          {isProcessing && (
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-medium">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>AI processing voice prompt...</span>
            </div>
          )}
        </div>

        {transcript && !isProcessing && (
          <button
            onClick={handleProcessExpense}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl text-sm transition"
          >
            Process & Save Expense
          </button>
        )}
      </div>
    </div>
  );
};

export default VoiceLogger;