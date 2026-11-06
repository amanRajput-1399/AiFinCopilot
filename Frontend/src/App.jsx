import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import UpgradePlan from './pages/UpgradePlan';
import Login from './pages/Login';
import Register from './pages/Register';

function AppLayout() {
  const location = useLocation();

  // Check if current route is Login or Register
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex font-sans">
      {/* Show Sidebar only when NOT on Login or Register page */}
      {!isAuthPage && <Navbar />}

      {/* Main Content Area without double margins */}
      <main className="flex-1 p-8 min-h-screen overflow-y-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/upgrade" element={<UpgradePlan />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;