import React from 'react';
import { Sparkles, ShieldAlert } from 'lucide-react';

const DebtOptimizer = () => {
  return (
    <div className="glass-card rounded-2xl p-6 space-y-4 border-indigo-500/30 bg-gradient-to-br from-indigo-950/20 to-slate-900">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-indigo-500/20 text-indigo-400 rounded-xl">
          <Sparkles className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-bold text-white">AI Debt & Savings Optimizer</h2>
      </div>

      <p className="text-slate-300 text-sm leading-relaxed">
        Based on your spending data, you can optimize cash flow and save <span className="text-emerald-400 font-bold">₹3,200</span> monthly.
      </p>

      <div className="p-4 bg-slate-800/60 rounded-xl border border-slate-700/50 space-y-2">
        <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
          <ShieldAlert className="w-4 h-4" /> Optimization Tip
        </div>
        <p className="text-xs text-slate-300">
          Consolidate minor high-interest credit balance to reduce interest payout by 12%.
        </p>
      </div>
    </div>
  );
};

export default DebtOptimizer;