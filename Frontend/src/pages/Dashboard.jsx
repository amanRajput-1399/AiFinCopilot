import React, { useState, useEffect } from 'react';
import { Wallet, CreditCard, Plus, FileText, Sparkles, Bot, Calendar, Layers, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import QuickAddModal from '../components/QuickAddModal';
import VoiceLogger from '../components/VoiceLogger';
import ReceiptLogger from '../components/ReceiptLogger';
import ExpenseTable from '../components/ExpenseTable';
import AIChatDrawer from '../components/AIChatDrawer';

const Dashboard = () => {
  const navigate = useNavigate();

  // Dynamic logged-in User State & Pro Check
  const [userName, setUserName] = useState("User");
  const [isPro, setIsPro] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem("fin_copilot_user") || localStorage.getItem("user");
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        if (parsed?.name) {
          setUserName(parsed.name);
          setIsPro(!!parsed.isPro);
        } else if (parsed?.user?.name) {
          setUserName(parsed.user.name);
          setIsPro(!!parsed.user.isPro);
        } else if (typeof parsed === 'string') {
          setUserName(parsed);
        }
      } catch (e) {
        console.error("Error reading user data from localStorage:", e);
      }
    }
  }, []);

  // Real Dynamic Expenses State
  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem('fin_copilot_expenses');
    return saved ? JSON.parse(saved) : [
      { id: '1', title: 'Swiggy Food Order', category: 'Food & Dining', amount: 450, date: '2026-10-04', mode: 'Voice AI' },
      { id: '2', title: 'IRCTC Train Ticket', category: 'Travel & Train', amount: 2200, date: '2026-10-03', mode: 'Manual' },
      { id: '3', title: 'Flipkart Shopping', category: 'Shopping', amount: 2400, date: '2026-10-02', mode: 'OCR Receipt' },
    ];
  });

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Sync to localStorage whenever expenses change
  useEffect(() => {
    localStorage.setItem('fin_copilot_expenses', JSON.stringify(expenses));
  }, [expenses]);

  // Handle Pro Feature Clicks
  const handleProFeatureClick = (type) => {
    if (!isPro) {
      navigate('/upgrade');
      return;
    }

    if (type === 'voice') setIsVoiceOpen(true);
    if (type === 'receipt') setIsReceiptOpen(true);
    if (type === 'chat') setIsChatOpen(true);
  };

  // Handle new expense addition (Voice / Receipt / Manual)
  const handleAddExpense = (newExp) => {
    if (!newExp) return;

    const formattedExpense = {
      id: newExp._id || newExp.id || Date.now().toString(),
      title: newExp.title || "Expense Item",
      category: newExp.category || "General",
      amount: parseFloat(newExp.amount) || 0,
      date: newExp.date || new Date().toISOString().split('T')[0],
      mode: newExp.mode || "Voice AI",
    };

    setExpenses((prevExpenses) => [formattedExpense, ...prevExpenses]);
  };

  // Delete transaction with hybrid ID support (_id or id)
  const handleDeleteExpense = (id) => {
    setExpenses((prev) => prev.filter((item) => (item._id || item.id) !== id));
  };

  // Real-time calculations directly from user logs
  const totalSpent = expenses.reduce((acc, curr) => acc + (parseFloat(curr.amount) || 0), 0);

  // Auto-detect highest spending category dynamically
  const categoryTotals = expenses.reduce((acc, curr) => {
    const cat = curr.category || 'General';
    acc[cat] = (acc[cat] || 0) + (parseFloat(curr.amount) || 0);
    return acc;
  }, {});

  const topCategory = Object.keys(categoryTotals).length > 0
    ? Object.keys(categoryTotals).reduce((a, b) => categoryTotals[a] > categoryTotals[b] ? a : b)
    : "None";

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 text-slate-300">
      {/* Top Header with Dynamic User Greeting */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Welcome <span className="text-indigo-400 capitalize">{userName}</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">Real-time ledger and automated transaction logging.</p>
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-2.5 rounded-xl transition shadow-lg shadow-indigo-600/30 text-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Expense
        </button>
      </div>

      {/* Metrics Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Spent Card */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden bg-slate-900/60 border border-slate-800">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Spent (Actual Logged)</p>
              <h2 className="text-3xl font-black text-white mt-2">₹{totalSpent.toLocaleString('en-IN')}</h2>
            </div>
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
              <Wallet className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <Calendar className="w-3.5 h-3.5 text-indigo-400" /> Current Month Real-time Total
          </div>
        </div>

        {/* Top Expense Category Card */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden bg-slate-900/60 border border-slate-800">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Top Spending Category</p>
              <h2 className="text-xl font-bold text-white mt-2 truncate max-w-[180px]">{topCategory}</h2>
            </div>
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
              <Layers className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1 text-xs text-slate-400 font-medium">
            ₹{(categoryTotals[topCategory] || 0).toLocaleString('en-IN')} spent in this category
          </div>
        </div>

        {/* Total Transactions Logged */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden bg-slate-900/60 border border-slate-800">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Logged Transactions</p>
              <h2 className="text-3xl font-black text-white mt-2">{expenses.length}</h2>
            </div>
            <div className="p-3 bg-violet-500/10 border border-violet-500/20 rounded-xl text-violet-400">
              <CreditCard className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <FileText className="w-3.5 h-3.5 text-indigo-400" /> Voice, OCR & Manual Inputs
          </div>
        </div>
      </div>

      {/* AI Automated Logging Tools */}
      <div className="glass-card rounded-2xl p-6 bg-slate-900/60 border border-slate-800">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" /> AI Automated Input
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Voice Expense Logger */}
          <button
            type="button"
            onClick={() => handleProFeatureClick('voice')}
            className="relative flex items-center gap-4 p-4 rounded-xl bg-slate-800/40 hover:bg-indigo-950/30 border border-slate-700/50 hover:border-indigo-500/50 transition text-left group cursor-pointer"
          >
            {!isPro && (
              <span className="absolute top-3 right-3 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <Lock className="w-3 h-3" /> PRO
              </span>
            )}
            <div className="p-3 bg-indigo-500/20 text-indigo-400 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Voice Expense Logger</h4>
              <p className="text-xs text-slate-400 mt-0.5">Speak naturally (e.g., "Spent 500 on dinner")</p>
            </div>
          </button>

          {/* OCR Receipt Scanner */}
          <button
            type="button"
            onClick={() => handleProFeatureClick('receipt')}
            className="relative flex items-center gap-4 p-4 rounded-xl bg-slate-800/40 hover:bg-emerald-950/30 border border-slate-700/50 hover:border-emerald-500/50 transition text-left group cursor-pointer"
          >
            {!isPro && (
              <span className="absolute top-3 right-3 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <Lock className="w-3 h-3" /> PRO
              </span>
            )}
            <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl group-hover:bg-emerald-600 group-hover:text-white transition">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">OCR Receipt Scanner</h4>
              <p className="text-xs text-slate-400 mt-0.5">Upload receipt image to auto-detect amounts</p>
            </div>
          </button>
        </div>
      </div>

      {/* Real Expense Table */}
      <ExpenseTable expenses={expenses} onDelete={handleDeleteExpense} />

      {/* Floating AI Assistant Drawer Button */}
      <button
        type="button"
        onClick={() => handleProFeatureClick('chat')}
        className={`fixed bottom-6 right-6 font-bold px-5 py-3 rounded-full shadow-2xl flex items-center gap-2 hover:scale-105 transition duration-200 cursor-pointer border z-40 ${
          isPro
            ? 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white border-indigo-400/30'
            : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-amber-500/40 hover:border-amber-500'
        }`}
      >
        <Sparkles className="w-4 h-4 text-amber-300 fill-amber-300" /> 
        <span>Ask FinAI</span>
        {!isPro && (
          <span className="bg-amber-500/20 text-amber-400 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-amber-500/40 flex items-center gap-1 ml-1">
            <Lock className="w-3 h-3" /> PRO
          </span>
        )}
      </button>

      {/* Modals & Drawers */}
      {isAddOpen && <QuickAddModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} onAdd={handleAddExpense} />}
      {isVoiceOpen && isPro && <VoiceLogger onClose={() => setIsVoiceOpen(false)} onAddExpense={handleAddExpense} />}
      {isReceiptOpen && isPro && <ReceiptLogger isOpen={isReceiptOpen} onClose={() => setIsReceiptOpen(false)} onAddExpense={handleAddExpense} />}
      {isChatOpen && isPro && <AIChatDrawer isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />}
    </div>
  );
};

export default Dashboard;