import React, { useState, useEffect } from 'react';
import { Sparkles, Calculator, Plus, Trash2, Cpu, Layers, Lightbulb, Loader2, Lock, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Analytics = () => {
  const navigate = useNavigate();

  // Dynamic User & Pro State
  const [isPro, setIsPro] = useState(false);
  const [expenses, setExpenses] = useState([]);
  const [aiSuggestions, setAiSuggestions] = useState({});
  const [aiLoading, setAiLoading] = useState(false);

  // Real loans state
  const [loans, setLoans] = useState([]);

  // Form states for adding new loan
  const [newLoanName, setNewLoanName] = useState('');
  const [newPrincipal, setNewPrincipal] = useState('');
  const [newEMI, setNewEMI] = useState('');
  const [newMonths, setNewMonths] = useState('');

  // AI Debt Strategy states
  const [aiDebtStrategy, setAiDebtStrategy] = useState(null);
  const [debtAILoading, setDebtAILoading] = useState(false);

  // Check Pro Status & Load Data from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem("fin_copilot_user") || localStorage.getItem("user");
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        if (parsed?.isPro || parsed?.user?.isPro) {
          setIsPro(true);
        }
      } catch (e) {
        console.error("Error reading user status:", e);
      }
    }

    const savedExpenses = localStorage.getItem('fin_copilot_expenses');
    if (savedExpenses) {
      setExpenses(JSON.parse(savedExpenses));
    }

    const savedLoans = localStorage.getItem('fin_copilot_loans');
    if (savedLoans) {
      setLoans(JSON.parse(savedLoans));
    }
  }, []);

  // Save loans to localStorage and trigger AI strategy fetch whenever loans change
  useEffect(() => {
    localStorage.setItem('fin_copilot_loans', JSON.stringify(loans));
    if (isPro && loans.length > 0) {
      fetchAIDebtStrategy(loans);
    } else {
      setAiDebtStrategy(null);
    }
  }, [loans, isPro]);

  // Fetch AI Expense Recommendations (Pro Protected)
  const fetchAIOptimizations = async (currentExpenses = expenses) => {
    if (!isPro) {
      navigate('/upgrade');
      return;
    }

    if (!currentExpenses || currentExpenses.length === 0) return;
    setAiLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        'http://localhost:5000/api/expenses/ai-suggestions',
        { expenses: currentExpenses },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data?.success) {
        setAiSuggestions(res.data.suggestions || {});
      }
    } catch (err) {
      console.error('Error fetching live AI suggestions:', err);
    } finally {
      setAiLoading(false);
    }
  };

  // Fetch AI Debt Strategy from backend API (Pro Protected)
  const fetchAIDebtStrategy = async (currentLoans) => {
    if (!isPro || !currentLoans || currentLoans.length === 0) return;
    setDebtAILoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        'http://localhost:5000/api/ai/debt-strategy',
        { debts: currentLoans },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data?.strategy) {
        setAiDebtStrategy(res.data.strategy);
      }
    } catch (err) {
      console.error('Error fetching AI debt strategy:', err);
    } finally {
      setDebtAILoading(false);
    }
  };

  // Expense Calculations
  const categoryTotals = expenses.reduce((acc, curr) => {
    if (curr.category && curr.amount) {
      acc[curr.category] = (acc[curr.category] || 0) + Number(curr.amount);
    }
    return acc;
  }, {});

  const totalSpent = Object.values(categoryTotals).reduce((a, b) => a + b, 0);

  const CATEGORY_COLORS = {
    'Food & Dining': 'from-indigo-500 to-blue-500',
    'Shopping & Clothes': 'from-violet-500 to-purple-500',
    'Travel & Trains': 'from-cyan-500 to-teal-500',
    'Bills & Subscriptions': 'from-emerald-500 to-green-500',
    'Shopping': 'from-pink-500 to-rose-500',
    'General': 'from-amber-500 to-orange-500',
  };

  const categories = Object.keys(categoryTotals).map((cat) => {
    const amount = categoryTotals[cat];
    const percentage = totalSpent > 0 ? ((amount / totalSpent) * 100).toFixed(1) : 0;
    const aiData = aiSuggestions[cat];

    return {
      name: cat,
      amount,
      percentage,
      color: CATEGORY_COLORS[cat] || 'from-indigo-500 to-blue-500',
      aiInsight: aiData?.tip || aiData?.suggestion || null,
      potentialSavings: aiData?.savings || null,
    };
  }).sort((a, b) => b.amount - a.amount);

  // Add new loan handler
  const handleAddLoan = (e) => {
    e.preventDefault();
    if (!newLoanName || !newPrincipal || !newEMI || !newMonths) return;

    const newLoan = {
      id: Date.now().toString(),
      name: newLoanName,
      principal: Number(newPrincipal),
      emi: Number(newEMI),
      months: Number(newMonths),
    };

    setLoans((prev) => [...prev, newLoan]);
    setNewLoanName('');
    setNewPrincipal('');
    setNewEMI('');
    setNewMonths('');
  };

  // Delete loan handler
  const handleDeleteLoan = (id) => {
    setLoans((prev) => prev.filter((l) => l.id !== id));
  };

  return (
    <div className="space-y-8 p-4 max-w-7xl mx-auto text-slate-100 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Cpu className="w-8 h-8 text-indigo-400" /> Real-Time Financial Engine
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Live spending analytics & AI-automated debt priority modeling.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {!isPro && (
            <button
              onClick={() => navigate('/upgrade')}
              className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs shadow-lg transition cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" /> Upgrade to PRO <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
          <span className="flex items-center gap-2 text-xs font-semibold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-3 py-2 rounded-xl">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Live Analytics ({expenses.length} Logged)
          </span>
        </div>
      </div>

      {/* SECTION 1: LIVE EXPENSE TRACKER & CATEGORY BREAKDOWN */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" /> Expense Breakdown & AI Optimization
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Total Spent: <span className="font-bold text-indigo-400 text-base">₹{totalSpent.toLocaleString()}</span>
            </p>
          </div>
        </div>

        {/* Dynamic Stacked Bar */}
        <div className="h-4 bg-slate-950 rounded-full overflow-hidden flex gap-1 p-0.5 border border-slate-800">
          {categories.map((cat, idx) => (
            <div
              key={idx}
              className={`h-full bg-gradient-to-r ${cat.color} rounded-sm transition-all duration-500`}
              style={{ width: `${cat.percentage}%` }}
              title={`${cat.name}: ₹${cat.amount} (${cat.percentage}%)`}
            />
          ))}
        </div>

        {/* Category Cards Grid */}
        {categories.length === 0 ? (
          <div className="text-center text-slate-400 text-sm py-8">
            No active expense records found. Add expenses from your Dashboard to see real analytics and AI recommendations.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat, idx) => (
              <div key={idx} className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-4 space-y-3 hover:border-indigo-500/50 transition-all shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${cat.color}`} />
                    {cat.name}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-400">{cat.percentage}%</span>
                </div>

                <div className="text-lg font-bold text-slate-200">
                  ₹{cat.amount.toLocaleString()}
                </div>

                {cat.potentialSavings && (
                  <div className="bg-emerald-950/30 border border-emerald-500/20 rounded-lg p-2 text-xs">
                    <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Pot. Savings: ₹{cat.potentialSavings}
                    </div>
                  </div>
                )}

                {/* Gemini AI Suggestion Component */}
                <div className="bg-indigo-950/30 border border-indigo-500/20 rounded-lg p-2.5 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5 font-bold text-indigo-300 uppercase tracking-wide text-[10px]">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-400" /> AI Optimization Suggestion
                    </div>

                    {/* Trigger Button with Pro check */}
                    <button
                      onClick={() => fetchAIOptimizations(expenses)}
                      disabled={aiLoading}
                      className="bg-indigo-600/80 hover:bg-indigo-500 disabled:opacity-50 text-[10px] px-2 py-0.5 rounded font-medium text-white transition-all flex items-center gap-1 cursor-pointer"
                    >
                      {aiLoading ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : !isPro ? (
                        <Lock className="w-3 h-3 text-amber-400" />
                      ) : (
                        <Sparkles className="w-3 h-3 text-amber-300" />
                      )}
                      <span>{aiLoading ? 'Analyzing...' : !isPro ? 'PRO' : 'Generate'}</span>
                    </button>
                  </div>

                  {aiLoading ? (
                    <div className="text-slate-400 text-[11px] flex items-center gap-2">
                      <Loader2 className="w-3 h-3 animate-spin text-indigo-400" />
                      <span>Generating insights via Gemini AI...</span>
                    </div>
                  ) : (
                    <p className="text-slate-300 text-[11px]">
                      {cat.aiInsight || (isPro 
                        ? 'Click "Generate" to fetch real-time AI savings tips.' 
                        : 'Upgrade to PRO to generate personalized spending optimization tips.')}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: AI-POWERED DEBT STRATEGY & LOAN OPTIMIZER */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" /> AI Automated Debt Priority Engine
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Gemini AI models optimal repayment strategy directly from live loan entries.
            </p>
          </div>
          {!isPro && (
            <span className="bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 self-start md:self-auto">
              <Lock className="w-3.5 h-3.5" /> PRO Feature
            </span>
          )}
        </div>

        {/* AI Summary Card (Pro Protected View) */}
        {!isPro ? (
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-amber-500/20 rounded-xl p-6 text-center space-y-3">
            <div className="inline-flex p-3 bg-amber-500/10 rounded-full text-amber-400 border border-amber-500/20">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Unlock AI Debt Priority Engine</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Get custom Avalanche/Snowball repayment plans, interest savings projections, and optimal monthly payment allocations generated by AI.
            </p>
            <button
              onClick={() => navigate('/upgrade')}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition shadow-lg inline-flex items-center gap-2 cursor-pointer mt-2"
            >
              Upgrade to Unlock <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        ) : debtAILoading ? (
          <div className="bg-indigo-950/20 border border-indigo-500/20 rounded-xl p-6 text-center text-slate-300 text-xs flex flex-col items-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
            Analyzing debt structures & calculating AI-recommended priority sequence...
          </div>
        ) : aiDebtStrategy ? (
          <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-indigo-500/20 pb-2">
              <span className="text-xs font-bold text-indigo-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" /> AI Payoff Recommendation
              </span>
              <span className="bg-indigo-500/20 text-indigo-300 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-indigo-500/30 uppercase">
                {aiDebtStrategy.recommendedStrategy || 'Avalanche'} Method
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {aiDebtStrategy.summary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 text-xs">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Est. Time To Payoff</span>
                <span className="text-sm font-bold text-white">{aiDebtStrategy.totalMonthsToPayoff} Months</span>
              </div>
              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 text-xs">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Estimated Interest Savings</span>
                <span className="text-sm font-bold text-emerald-400 font-mono">
                  {aiDebtStrategy.estimatedInterestSaved ? `₹${aiDebtStrategy.estimatedInterestSaved}` : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        ) : null}

        {/* LOAN FORM & LIST GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ADD LOAN FORM */}
          <div className="lg:col-span-1 bg-slate-950/80 p-5 rounded-xl border border-slate-800/80 shadow-lg space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <Plus className="w-4 h-4 text-indigo-400" /> Add Active Loan
            </h3>

            <form onSubmit={handleAddLoan} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Loan Name / Description</label>
                <input
                  type="text"
                  placeholder="e.g. Personal Loan"
                  value={newLoanName}
                  onChange={(e) => setNewLoanName(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1">Principal Amount (₹)</label>
                <input
                  type="number"
                  placeholder="e.g. 50000"
                  value={newPrincipal}
                  onChange={(e) => setNewPrincipal(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Monthly EMI (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g. 5000"
                    value={newEMI}
                    onChange={(e) => setNewEMI(e.target.value)}
                    required
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-medium mb-1">Tenure (Months)</label>
                  <input
                    type="number"
                    placeholder="e.g. 12"
                    value={newMonths}
                    onChange={(e) => setNewMonths(e.target.value)}
                    required
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl py-2.5 transition-all shadow-lg flex items-center justify-center gap-2 mt-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Loan
              </button>
            </form>
          </div>

          {/* LOAN LIST */}
          <div className="lg:col-span-2 bg-slate-950/80 p-5 rounded-xl border border-slate-800/80 shadow-lg space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-indigo-400" /> Liabilities Breakdown ({loans.length})
              </span>
            </h3>

            <div className="space-y-3">
              {loans.length === 0 ? (
                <div className="text-slate-400 text-xs text-center py-12">
                  No active loans recorded. Add your debt liabilities on the left to track them.
                </div>
              ) : (
                loans.map((loan, index) => {
                  const aiPriorityData = aiDebtStrategy?.payoffPriority?.find(
                    (p) => p.loanName?.toLowerCase() === loan.name.toLowerCase()
                  );

                  return (
                    <div
                      key={loan.id || index}
                      className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 hover:border-indigo-500/50 transition-all shadow-md space-y-3"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-sm">{loan.name}</span>
                          {isPro && aiPriorityData && (
                            <span className="text-[10px] font-extrabold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-md uppercase">
                              AI Rank #{aiPriorityData.priorityRank}
                            </span>
                          )}
                        </div>
                        <div className="text-slate-400 text-xs md:mt-0.5">
                          Principal: ₹{Number(loan.principal).toLocaleString()} | Tenure: {loan.months} Months
                        </div>
                        <button
                          onClick={() => handleDeleteLoan(loan.id)}
                          className="text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                          title="Delete Liability"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2 bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80 text-xs">
                        <div>
                          <span className="text-slate-400 uppercase text-[10px] font-bold block">Monthly EMI</span>
                          <span className="font-bold text-white">₹{Number(loan.emi).toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 uppercase text-[10px] font-bold block">AI Rec. Payment</span>
                          <span className="font-bold text-emerald-400 font-mono">
                            {isPro && aiPriorityData?.recommendedMonthlyPayment
                              ? `₹${Number(aiPriorityData.recommendedMonthlyPayment).toLocaleString()}`
                              : `₹${Number(loan.emi).toLocaleString()}`}
                          </span>
                        </div>
                      </div>

                      {isPro && aiPriorityData?.reasoning && (
                        <div className="text-[11px] text-indigo-300 italic bg-indigo-950/20 px-2.5 py-1.5 rounded-md border border-indigo-500/10">
                          <strong>AI Reason: </strong> {aiPriorityData.reasoning}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;