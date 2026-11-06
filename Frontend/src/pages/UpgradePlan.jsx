import React, { useState } from 'react';
import { Check, Zap, Sparkles, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const UpgradePlan = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleCashfreeCheckout = async () => {
    setLoading(true);

    let currentUser = { name: "Aman", email: "user@example.com", phone: "9876543210" };
    let token = localStorage.getItem("token") || localStorage.getItem("fin_copilot_token");

    try {
      const savedUser = localStorage.getItem("fin_copilot_user") || localStorage.getItem("user");
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        currentUser.name = parsed.name || currentUser.name;
        currentUser.email = parsed.email || currentUser.email;
        currentUser.phone = parsed.phone || currentUser.phone;
        if (!token && parsed.token) token = parsed.token;
      }
    } catch (e) {
      console.error("User storage parse error:", e);
    }

    if (!token) {
      alert("Authentication token nahi mila. Kripya login dobara karein!");
      setLoading(false);
      return;
    }

    try {
      // 1. Backend Order Session Creation
      const response = await axios.post(
        'http://localhost:5000/api/payment/create-order',
        { amount: 299 },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const sessionId = response.data?.payment_session_id;
      const orderId = response.data?.order_id;

      if (!sessionId || !orderId) {
        alert("Payment Session Key ya Order ID nahi mili! Backend check karein.");
        setLoading(false);
        return;
      }

      if (!window.Cashfree) {
        alert("Cashfree SDK load nahi hua hai. Index.html verify karein!");
        setLoading(false);
        return;
      }

      const cashfree = window.Cashfree({
        mode: "sandbox" // Production pe switch karne ke liye "production" karein
      });

      // 2. Verification Function (Post Payment)
      const verifyPaymentStatus = async () => {
        try {
          const verifyRes = await axios.post(
            'http://localhost:5000/api/payment/verify-payment',
            { orderId },
            { headers: { Authorization: `Bearer ${token}` } }
          );

          if (verifyRes.data?.success || verifyRes.data?.status === "SUCCESS") {
            const updatedUserFromServer = verifyRes.data.user || {};

            const savedUserKey = localStorage.getItem("fin_copilot_user") ? "fin_copilot_user" : "user";
            const existingUser = JSON.parse(localStorage.getItem(savedUserKey) || "{}");

            const updatedUserData = {
              ...existingUser,
              ...updatedUserFromServer,
              isPro: true,
              daysRemaining: 30
            };

            localStorage.setItem("user", JSON.stringify(updatedUserData));
            localStorage.setItem("fin_copilot_user", JSON.stringify(updatedUserData));

            alert("🎉 Payment Successful! Welcome to Pro.");
            navigate('/dashboard');
            window.location.reload();
          } else {
            alert("Payment verify nahi ho paya. Please try again.");
          }
        } catch (vErr) {
          console.error("Payment Verification Error:", vErr);
          alert(vErr.response?.data?.message || "Payment verify karne me error aaya. Server check karein!");
        } finally {
          setLoading(false);
        }
      };

      // 3. Cashfree Checkout Trigger with Modal Execution
      let checkoutOptions = {
        paymentSessionId: sessionId,
        redirectTarget: "_modal"
      };

      cashfree.checkout(checkoutOptions).then((result) => {
        if (result.error) {
          // User closed modal or payment failed inside cashfree
          alert("Payment Cancelled or Failed: " + result.error.message);
          setLoading(false);
        }
        if (result.redirect) {
          // Redirection mode handled by Cashfree
          console.log("Redirecting...");
        }
        if (result.paymentDetails) {
          // Modal Success - Trigger Backend Verification
          verifyPaymentStatus();
        }
      });

    } catch (err) {
      console.error("Cashfree Checkout Error:", err);
      alert(
        err.response?.data?.details || 
        err.response?.data?.message || 
        "Payment Session create karne me error aaya. Backend server check karein!"
      );
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 text-slate-100">
      <div className="text-center max-w-xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-widest text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
          Upgrade Pro
        </span>
        <h1 className="text-3xl font-extrabold text-white tracking-tight mt-3">Unlock Supercharged AI Features</h1>
        <p className="text-slate-400 text-sm mt-2">Get unlimited voice logging, deep receipt OCR scans, and instant debt strategy analysis.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {/* Starter Plan */}
        <div className="glass-card rounded-2xl p-8 flex flex-col justify-between border border-slate-800 bg-slate-900/60">
          <div>
            <h3 className="text-lg font-bold text-white">Starter Plan</h3>
            <p className="text-slate-400 text-xs mt-1">For casual personal tracking</p>
            <div className="mt-6 mb-6">
              <span className="text-4xl font-black text-white">₹0</span>
              <span className="text-slate-400 text-sm"> / month</span>
            </div>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-emerald-400" /> 20 Manual Expenses / mo</li>
              <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-emerald-400" /> Basic Analytics</li>
              <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-emerald-400" /> Standard Support</li>
            </ul>
          </div>
          <button disabled className="w-full mt-8 py-3 bg-slate-800 text-slate-500 font-semibold rounded-xl text-sm">
            Current Active Plan
          </button>
        </div>

        {/* Pro Plan */}
        <div className="glass-card rounded-2xl p-8 flex flex-col justify-between border border-indigo-500/50 bg-gradient-to-b from-indigo-950/40 via-slate-900 to-slate-900 relative">
          <div className="absolute -top-3 right-6 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-md">
            Most Popular
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-indigo-400" /> Pro AI Plan
            </h3>
            <p className="text-slate-400 text-xs mt-1">For automated, effortless finances</p>
            <div className="mt-6 mb-6">
              <span className="text-4xl font-black text-white">₹299</span>
              <span className="text-slate-400 text-sm"> / month</span>
            </div>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-indigo-400" /> Unlimited AI Voice Logging</li>
              <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-indigo-400" /> Smart Receipt OCR Reader</li>
              <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-indigo-400" /> AI Debt Strategy Optimizer</li>
              <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-indigo-400" /> 24/7 AI Chat Assistant</li>
            </ul>
          </div>

          <button 
            onClick={handleCashfreeCheckout} 
            disabled={loading}
            className="w-full mt-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/30 transition text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{loading ? "Opening Checkout..." : "Pay ₹299 with Cashfree"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpgradePlan;