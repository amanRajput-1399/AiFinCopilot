import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart2,
  Zap,
  LogOut,
  Sparkles,
  Crown
} from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // 1. LocalStorage se Pro Status & Remaining Days Fetch karein
  const savedUser = localStorage.getItem('fin_copilot_user') || localStorage.getItem('user');
  let isProUser = false;
  let daysRemaining = null;

  try {
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      // Check Pro status
      isProUser = Boolean(parsedUser?.isPro || parsedUser?.role === 'pro' || parsedUser?.subscriptionPlan === 'PRO');
      
      // Calculate or get remaining days
      if (parsedUser?.daysRemaining !== undefined) {
        daysRemaining = parsedUser.daysRemaining;
      } else if (parsedUser?.subscription?.endDate) {
        const diff = new Date(parsedUser.subscription.endDate) - new Date();
        daysRemaining = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
      }
    }
  } catch (err) {
    console.error("Error parsing user data in Navbar:", err);
  }

  // 2. Base Navigation Items
  const baseNavItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Analytics', path: '/analytics', icon: BarChart2 },
  ];

  const handleLogout = () => {
    localStorage.removeItem('fin_copilot_user');
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('fin_copilot_token');
    navigate('/login');
  };

  return (
    <aside className="w-64 shrink-0 bg-slate-900/80 backdrop-blur-xl border-r border-slate-800 p-6 flex flex-col justify-between h-screen sticky top-0">
      <div>
        {/* App Logo */}
        <div className="flex items-center gap-2.5 px-2 py-1 mb-8">
          <div className="p-2 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-xl text-white shadow-lg shadow-indigo-500/30">
            <LayoutDashboard className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white leading-none flex items-center gap-1.5">
              FinCopilot
            </h2>
            <div className="flex items-center gap-1 mt-1">
              <div className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold inline-flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" /> AI Engine
              </div>
              {/* Logo Badge for Pro User */}
              {isProUser && (
                <div className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  PRO
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Nav Items */}
        <nav className="space-y-1">
          {baseNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}

          {/* 3. Conditional Rendering: Pro Badge with Days Remaining vs Upgrade Link */}
          {isProUser ? (
            <div className="flex flex-col gap-1 px-4 py-3 mt-2 rounded-xl bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-amber-500/15 text-amber-400 border border-amber-500/30 shadow-md">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Crown className="w-5 h-5 text-amber-400 animate-pulse" />
                <span>Pro User</span>
              </div>
              {daysRemaining !== null && (
                <span className="text-[11px] text-amber-300/80 font-medium pl-7">
                  {daysRemaining} {daysRemaining === 1 ? 'day' : 'days'} remaining
                </span>
              )}
            </div>
          ) : (
            <Link
              to="/upgrade"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                location.pathname === '/upgrade'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Zap className="w-5 h-5" />
              Upgrade Pro
            </Link>
          )}
        </nav>
      </div>

      {/* Logout */}
      <div className="pt-6 border-t border-slate-800">
        <button
          onClick={handleLogout}
          type="button"
          className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl text-sm font-medium transition w-full text-left cursor-pointer"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Navbar;