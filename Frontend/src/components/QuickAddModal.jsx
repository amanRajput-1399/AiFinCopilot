import React, { useState } from 'react';
import { X } from 'lucide-react';

const QuickAddModal = ({ onClose, onAdd }) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food & Dining');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !amount) return;

    onAdd({
      title,
      amount: parseFloat(amount),
      category,
      date: new Date().toISOString().split('T')[0],
      mode: 'Manual'
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="w-full max-w-md glass-card rounded-2xl p-6 space-y-5 bg-slate-900 border border-slate-800 text-white">
        <div className="flex justify-between items-center border-b border-slate-800 pb-4">
          <h3 className="font-bold text-lg text-white">Add Expense Manually</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Expense Title</label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Grocery / Electricity Bill" 
              required
              className="w-full p-3 bg-slate-950 rounded-xl border border-slate-800 text-white focus:outline-none focus:border-indigo-500" 
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Amount (₹)</label>
            <input 
              type="number" 
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="500" 
              required
              className="w-full p-3 bg-slate-950 rounded-xl border border-slate-800 text-white focus:outline-none focus:border-indigo-500" 
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Category</label>
            <select 
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-3 bg-slate-950 rounded-xl border border-slate-800 text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="Food & Dining">Food & Dining</option>
              <option value="Shopping & Clothes">Shopping & Clothes</option>
              <option value="Travel & Trains">Travel & Trains</option>
              <option value="Bills & Subscriptions">Bills & Subscriptions</option>
            </select>
          </div>

          <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm transition cursor-pointer mt-2">
            Save Expense
          </button>
        </form>
      </div>
    </div>
  );
};

export default QuickAddModal;