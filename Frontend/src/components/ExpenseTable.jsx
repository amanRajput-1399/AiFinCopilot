import React from 'react';
import { Trash2 } from 'lucide-react';

const ExpenseTable = ({ expenses = [], onDelete }) => {
  // Helper function to format date cleanly
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString; // Fallback if invalid date

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="glass-card rounded-2xl p-6 bg-slate-900/60 border border-slate-800">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-base font-bold text-white">Recent Transactions ({expenses.length})</h3>
      </div>
      
      {expenses.length === 0 ? (
        <p className="text-slate-400 text-sm py-6 text-center">No transactions recorded yet. Use Voice, OCR, or Manual Add.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-slate-400 bg-slate-800/40 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Logged Via</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {expenses.map((exp) => (
                <tr key={exp._id || exp.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-3.5 px-4 font-semibold text-white">{exp.title}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 bg-slate-800 rounded-full text-xs text-slate-300">
                      {exp.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-indigo-400">{exp.mode}</td>
                  
                  {/* Clean Formatted Date */}
                  <td className="py-3.5 px-4 text-xs text-slate-400">
                    {formatDate(exp.date)}
                  </td>
                  
                  <td className="py-3.5 px-4 text-right font-bold text-rose-400">
                    ₹{Number(exp.amount).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button 
                      onClick={() => onDelete(exp._id || exp.id)}
                      className="text-slate-500 hover:text-rose-400 transition p-1"
                      title="Delete entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ExpenseTable;