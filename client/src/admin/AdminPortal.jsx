import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Crown,
  LayoutDashboard,
  Users,
  ArrowDownCircle,
  ArrowUpCircle,
  Dice5,
  Trophy,
  Radio,
  Settings,
  Bell,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Search,
  Plus,
  Minus,
  KeyRound,
  Ban,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Lock,
  Wallet,
  Check,
  Sparkles,
  Layers,
  Clock
} from 'lucide-react';

export default function AdminPortal() {
  const { user, login, logout, isAdmin } = useAuth();

  // Authentication form state for Admin Login Screen
  const [adminMobile, setAdminMobile] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState(null);

  // Active Admin Tab
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'users' | 'deposits' | 'withdrawals' | 'bets' | 'markets' | 'broadcast' | 'settings'
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  // Users Management State
  const [usersList, setUsersList] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [balanceAction, setBalanceAction] = useState('add');
  const [balanceAmt, setBalanceAmt] = useState('');
  const [balanceReason, setBalanceReason] = useState('');

  // Transactions State
  const [transactions, setTransactions] = useState([]);
  const [txFilterStatus, setTxFilterStatus] = useState('all'); // 'all' | 'Pending' | 'Approved' | 'Rejected'

  // Bets State
  const [betsList, setBetsList] = useState([]);
  const [betSearch, setBetSearch] = useState('');

  // Markets State
  const [marketsList, setMarketsList] = useState([]);
  const [selectedMarketForDeclare, setSelectedMarketForDeclare] = useState(null);
  const [openPana, setOpenPana] = useState('');
  const [jodi, setJodi] = useState('');
  const [closePana, setClosePana] = useState('');

  // Broadcast & Settings
  const [settings, setSettings] = useState(null);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');

  // Notification Toasts
  const [toastMsg, setToastMsg] = useState(null);
  const [toastErr, setToastErr] = useState(null);

  const showToast = (msg, isErr = false) => {
    if (isErr) setToastErr(msg);
    else setToastMsg(msg);
    setTimeout(() => {
      setToastMsg(null);
      setToastErr(null);
    }, 3000);
  };

  // Load Data on Tab Switch
  useEffect(() => {
    if (isAdmin) {
      loadTabData();
    }
  }, [activeTab, isAdmin]);

  const loadTabData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'overview') {
        const res = await api.getAdminStats();
        if (res.success) setStats(res.stats);
      } else if (activeTab === 'users') {
        const res = await api.getAdminUsers();
        if (res.success) setUsersList(res.users || []);
      } else if (activeTab === 'deposits') {
        const res = await api.getAdminTransactions('deposit', txFilterStatus);
        if (res.success) setTransactions(res.requests || []);
      } else if (activeTab === 'withdrawals') {
        const res = await api.getAdminTransactions('withdraw', txFilterStatus);
        if (res.success) setTransactions(res.requests || []);
      } else if (activeTab === 'bets') {
        const res = await api.getAdminBets();
        if (res.success) setBetsList(res.bets || []);
      } else if (activeTab === 'markets') {
        const res = await api.getAdminMarkets();
        if (res.success) setMarketsList(res.markets || []);
      } else if (activeTab === 'settings') {
        const res = await api.getAdminSettings();
        if (res.success) setSettings(res.settings || {});
      }
    } catch (err) {
      showToast(err.message, true);
    }
    setLoading(false);
  };

  // Handle Dedicated Admin Login
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);
    try {
      const res = await login(adminMobile, adminPassword);
      if (!res.success) {
        setLoginError(res.message || 'Invalid Master Admin Credentials');
      }
    } catch (err) {
      setLoginError(err.message || 'Connection failed');
    } finally {
      setLoginLoading(false);
    }
  };

  // Adjust User Points
  const handleBalanceSubmit = async (mobile) => {
    if (!balanceAmt || Number(balanceAmt) <= 0) {
      showToast('Enter valid positive points amount', true);
      return;
    }
    try {
      const res = await api.adjustUserBalance(mobile, {
        action: balanceAction,
        amount: Number(balanceAmt),
        reason: balanceReason
      });
      if (res.success) {
        showToast(res.message);
        setSelectedUser(null);
        setBalanceAmt('');
        setBalanceReason('');
        loadTabData();
      } else {
        showToast(res.message, true);
      }
    } catch (err) {
      showToast(err.message, true);
    }
  };

  // Process Transaction (Approve / Reject)
  const handleProcessTx = async (id, action) => {
    try {
      const res = await api.processTransaction(id, { action });
      if (res.success) {
        showToast(res.message);
        loadTabData();
      } else {
        showToast(res.message, true);
      }
    } catch (err) {
      showToast(err.message, true);
    }
  };

  // Void Bet
  const handleVoidBet = async (id) => {
    if (!window.confirm('Are you sure you want to VOID this bet and revert winnings?')) return;
    try {
      const res = await api.voidBet(id, { reason: 'Voided by Master Admin' });
      if (res.success) {
        showToast(res.message);
        loadTabData();
      } else {
        showToast(res.message, true);
      }
    } catch (err) {
      showToast(err.message, true);
    }
  };

  // Declare Live Market Result
  const handleDeclareResult = async (e) => {
    e.preventDefault();
    if (!selectedMarketForDeclare) return;
    try {
      const res = await api.declareMarketResult({
        gameName: selectedMarketForDeclare.gameName,
        openPana,
        closedDigit: jodi,
        closePana,
        declared: true
      });
      if (res.success) {
        showToast(res.message);
        setSelectedMarketForDeclare(null);
        setOpenPana('');
        setJodi('');
        setClosePana('');
        loadTabData();
      } else {
        showToast(res.message, true);
      }
    } catch (err) {
      showToast(err.message, true);
    }
  };

  // Save Settings
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await api.saveAdminSettings(settings);
      if (res.success) showToast('System Settings Saved Successfully!');
      else showToast(res.message, true);
    } catch (err) {
      showToast(err.message, true);
    }
  };

  // Broadcast Notification
  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    try {
      const res = await api.broadcastNotification({
        title: broadcastTitle,
        message: broadcastMsg
      });
      if (res.success) {
        showToast('Notification broadcasted to all players!');
        setBroadcastTitle('');
        setBroadcastMsg('');
      } else {
        showToast(res.message, true);
      }
    } catch (err) {
      showToast(err.message, true);
    }
  };

  // ==========================================
  // 1. DEDICATED ADMIN LOGIN SCREEN
  // ==========================================
  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#070B14] flex items-center justify-center p-4 relative overflow-hidden">
        {/* Background Ambient Glows */}
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md bg-[#0F172A] border border-amber-500/30 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 relative z-10">
          
          {/* Brand Header */}
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-amber-500 via-yellow-300 to-amber-600 p-0.5 mx-auto shadow-xl shadow-amber-500/20 flex items-center justify-center">
              <div className="w-full h-full bg-[#070B14] rounded-[22px] flex items-center justify-center">
                <Crown className="w-8 h-8 text-amber-400" />
              </div>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              FORTUNE <span className="text-amber-400">ADMIN</span>
            </h1>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-widest">
              Master Control & Settlements Suite
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-amber-400 uppercase mb-1.5 tracking-wider">
                Admin Mobile / Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={adminMobile}
                  onChange={(e) => setAdminMobile(e.target.value)}
                  placeholder="9672204837"
                  className="w-full px-4 py-3 rounded-2xl bg-[#070B14] border border-slate-700 focus:border-amber-400 text-white font-mono text-sm outline-none shadow-inner"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-amber-400 uppercase mb-1.5 tracking-wider">
                Admin Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-2xl bg-[#070B14] border border-slate-700 focus:border-amber-400 text-white text-sm outline-none shadow-inner"
                />
              </div>
            </div>

            {loginError && (
              <div className="p-3 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3.5 rounded-2xl font-black text-sm bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black shadow-xl shadow-amber-500/30 transition active:scale-95 flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>{loginLoading ? 'Authenticating...' : 'LOG IN TO ADMIN PORTAL'}</span>
            </button>
          </form>

          {/* Quick Player Site Link */}
          <div className="pt-4 border-t border-slate-800 text-center">
            <a
              href="/"
              className="text-xs font-bold text-slate-400 hover:text-amber-400 flex items-center justify-center gap-1.5 transition"
            >
              <span>Go to Public Player Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

        </div>
      </div>
    );
  }

  // ==========================================
  // 2. DEDICATED FULL-PAGE ADMIN DASHBOARD
  // ==========================================
  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col lg:flex-row antialiased font-sans">
      
      {/* Toast Notification Alert */}
      {toastMsg && (
        <div className="fixed top-4 right-4 z-50 p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center gap-2 shadow-2xl backdrop-blur-xl animate-in slide-in-from-top-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}
      {toastErr && (
        <div className="fixed top-4 right-4 z-50 p-4 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold text-xs flex items-center gap-2 shadow-2xl backdrop-blur-xl animate-in slide-in-from-top-2">
          <AlertTriangle className="w-5 h-5 text-rose-400" />
          <span>{toastErr}</span>
        </div>
      )}

      {/* LEFT SIDEBAR */}
      <aside className="w-full lg:w-72 bg-[#0C1222] border-r border-amber-500/20 flex flex-col justify-between flex-shrink-0">
        <div>
          {/* Logo & Brand */}
          <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 via-yellow-300 to-amber-600 p-0.5 shadow-lg shadow-amber-500/20 flex items-center justify-center">
                <div className="w-full h-full bg-[#070B14] rounded-[14px] flex items-center justify-center">
                  <Crown className="w-5 h-5 text-amber-400" />
                </div>
              </div>
              <div>
                <div className="text-lg font-black tracking-tight text-white flex items-center gap-1.5">
                  FORTUNE <span className="text-amber-400">ADMIN</span>
                </div>
                <div className="text-[10px] text-emerald-400 font-bold tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  SERVER LIVE
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            {[
              { id: 'overview', name: 'Dashboard Overview', icon: LayoutDashboard },
              { id: 'users', name: 'Players & Balances', icon: Users },
              { id: 'deposits', name: 'Recharge Approvals', icon: ArrowDownCircle },
              { id: 'withdrawals', name: 'Withdrawal Payouts', icon: ArrowUpCircle },
              { id: 'bets', name: 'Live Betting Ledger', icon: Dice5 },
              { id: 'markets', name: 'Declare Market Results', icon: Trophy },
              { id: 'broadcast', name: 'Broadcast Notification', icon: Radio },
              { id: 'settings', name: 'Merchant & Settings', icon: Settings }
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition ${
                    isActive
                      ? 'bg-gradient-to-r from-amber-500/25 to-yellow-500/10 border border-amber-500/40 text-amber-300 shadow-md shadow-amber-500/10 font-extrabold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                    <span>{item.name}</span>
                  </div>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-amber-400" />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800/80 space-y-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-300 text-xs font-bold transition shadow-sm"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
            <span>Open Player Website</span>
          </a>

          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-400 text-xs font-bold transition shadow-sm"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout Master Admin</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header Bar */}
        <header className="h-16 bg-[#0C1222]/80 backdrop-blur-xl border-b border-amber-500/20 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="text-base font-black text-white capitalize">
              {activeTab === 'overview' ? 'Master Overview' : activeTab.replace(/([A-Z])/g, ' $1')}
            </div>
            <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-[10px] font-black text-amber-400 uppercase tracking-widest">
              Secured Root
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick Live DPBoss Sync */}
            <button
              onClick={async () => {
                showToast('Syncing live results with DPBoss...');
                const res = await api.syncLiveResults();
                if (res.success) showToast(`Synced! Updated ${res.updatedCount} markets`);
                else showToast(res.message, true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-black text-xs shadow-md transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>SYNC DPBOSS LIVE</span>
            </button>

            {/* Admin Profile Chip */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700">
              <div className="w-6 h-6 rounded-full bg-amber-400 text-black font-extrabold text-[10px] flex items-center justify-center">
                A
              </div>
              <span className="text-xs font-bold text-slate-200">Master Admin</span>
            </div>
          </div>
        </header>

        {/* Dynamic Body Content */}
        <main className="p-4 sm:p-8 flex-1 overflow-y-auto space-y-6">
          
          {/* =========================================
              VIEW 1: DASHBOARD OVERVIEW
             ========================================= */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Stat Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-3xl bg-gradient-to-br from-[#131B2E] to-[#0A0E1A] border border-amber-500/30 shadow-xl space-y-1">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
                    <span>Total Players</span>
                    <Users className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-3xl font-black text-white font-mono">
                    {stats?.totalUsers || 0}
                  </div>
                  <div className="text-[11px] text-emerald-400 font-semibold">+ Real-time active ledger</div>
                </div>

                <div className="p-5 rounded-3xl bg-gradient-to-br from-[#131B2E] to-[#0A0E1A] border border-amber-500/30 shadow-xl space-y-1">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
                    <span>Pending Recharges</span>
                    <ArrowDownCircle className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-3xl font-black text-amber-400 font-mono">
                    {stats?.pendingDeposits || 0}
                  </div>
                  <div className="text-[11px] text-amber-300/80 font-semibold">Requires Approval</div>
                </div>

                <div className="p-5 rounded-3xl bg-gradient-to-br from-[#131B2E] to-[#0A0E1A] border border-amber-500/30 shadow-xl space-y-1">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
                    <span>Pending Withdrawals</span>
                    <ArrowUpCircle className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-3xl font-black text-emerald-400 font-mono">
                    {stats?.pendingWithdrawals || 0}
                  </div>
                  <div className="text-[11px] text-emerald-300/80 font-semibold">Ready for payout</div>
                </div>

                <div className="p-5 rounded-3xl bg-gradient-to-br from-[#131B2E] to-[#0A0E1A] border border-amber-500/30 shadow-xl space-y-1">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
                    <span>Total Bets Placed</span>
                    <Dice5 className="w-4 h-4 text-purple-400" />
                  </div>
                  <div className="text-3xl font-black text-amber-300 font-mono">
                    {stats?.totalBets || 0}
                  </div>
                  <div className="text-[11px] text-purple-300/80 font-semibold">Across all 41 markets</div>
                </div>
              </div>

              {/* Quick Action Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-6 rounded-3xl bg-[#0F172A] border border-slate-800 space-y-4">
                  <h3 className="text-base font-black text-white flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-amber-400" />
                    <span>Quick Result Declaration</span>
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">
                    Declare Kalyan, Milan Day, Rajdhani or any other market instantly with automated winner wallet payouts.
                  </p>
                  <button
                    onClick={() => setActiveTab('markets')}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs transition"
                  >
                    Open Market Declare Center ➔
                  </button>
                </div>

                <div className="p-6 rounded-3xl bg-[#0F172A] border border-slate-800 space-y-4">
                  <h3 className="text-base font-black text-white flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-emerald-400" />
                    <span>Cashier Approval Station</span>
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">
                    Check submitted UTRs from players and approve instant wallet points with 1-click.
                  </p>
                  <button
                    onClick={() => setActiveTab('deposits')}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs transition"
                  >
                    Review Recharge Requests ➔
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* =========================================
              VIEW 2: USERS & BALANCES
             ========================================= */}
          {activeTab === 'users' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search by name or mobile..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#0F172A] border border-slate-700 text-xs text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div className="text-xs text-slate-400 font-bold">
                  Total Players Found: {usersList.length}
                </div>
              </div>

              {/* Users Table */}
              <div className="rounded-3xl border border-slate-800 bg-[#0F172A] overflow-hidden shadow-2xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-950 text-amber-400 uppercase font-black text-[10px] tracking-wider border-b border-slate-800">
                      <th className="p-4">Player Name</th>
                      <th className="p-4">Mobile Number</th>
                      <th className="p-4">Wallet Balance</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {usersList
                      .filter((u) => u.mobile.includes(userSearch) || u.name.toLowerCase().includes(userSearch.toLowerCase()))
                      .map((u) => (
                        <tr key={u._id} className="hover:bg-slate-800/40 transition">
                          <td className="p-4 font-bold text-white">{u.name}</td>
                          <td className="p-4 font-mono text-slate-300">+91 {u.mobile}</td>
                          <td className="p-4 font-mono font-black text-emerald-400 text-sm">
                            ₹{Number(u.balance || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="p-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                                u.status === 'blocked' ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                              }`}
                            >
                              {u.status || 'active'}
                            </span>
                          </td>
                          <td className="p-4 text-right space-x-2">
                            <button
                              onClick={() => setSelectedUser(u)}
                              className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-black text-xs transition"
                            >
                              Adjust Points
                            </button>
                            <button
                              onClick={async () => {
                                await api.toggleUserStatus(u.mobile);
                                loadTabData();
                              }}
                              className={`px-3 py-1.5 rounded-xl text-xs font-black transition ${
                                u.status === 'blocked'
                                  ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                                  : 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30'
                              }`}
                            >
                              {u.status === 'blocked' ? 'Unblock' : 'Block'}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              {/* Adjust Balance Modal */}
              {selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                  <div className="w-full max-w-md bg-[#0F172A] border border-amber-500/40 rounded-3xl p-6 space-y-4 shadow-2xl animate-in zoom-in-95">
                    <h3 className="text-base font-black text-white">
                      Adjust Wallet Points for {selectedUser.name}
                    </h3>
                    <p className="text-xs text-slate-400 font-mono">+91 {selectedUser.mobile} (Current: ₹{selectedUser.balance})</p>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setBalanceAction('add')}
                        className={`py-2.5 rounded-xl text-xs font-black transition ${
                          balanceAction === 'add' ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/30' : 'bg-slate-900 text-slate-400'
                        }`}
                      >
                        + Add Cash Points
                      </button>
                      <button
                        type="button"
                        onClick={() => setBalanceAction('deduct')}
                        className={`py-2.5 rounded-xl text-xs font-black transition ${
                          balanceAction === 'deduct' ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30' : 'bg-slate-900 text-slate-400'
                        }`}
                      >
                        - Deduct Cash Points
                      </button>
                    </div>

                    <input
                      type="number"
                      value={balanceAmt}
                      onChange={(e) => setBalanceAmt(e.target.value)}
                      placeholder="Enter Points Amount (₹)"
                      className="w-full px-4 py-3 rounded-2xl bg-[#070B14] border border-slate-700 text-white font-mono text-sm outline-none focus:border-amber-400"
                    />

                    <input
                      type="text"
                      value={balanceReason}
                      onChange={(e) => setBalanceReason(e.target.value)}
                      placeholder="Reason for adjustment (optional)"
                      className="w-full px-4 py-3 rounded-2xl bg-[#070B14] border border-slate-700 text-white text-xs outline-none focus:border-amber-400"
                    />

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => handleBalanceSubmit(selectedUser.mobile)}
                        className="flex-1 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs transition shadow-md"
                      >
                        CONFIRM ADJUSTMENT
                      </button>
                      <button
                        onClick={() => setSelectedUser(null)}
                        className="px-5 py-3 rounded-2xl bg-slate-800 text-slate-300 font-bold text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* =========================================
              VIEW 3 & 4: RECHARGES & WITHDRAWALS
             ========================================= */}
          {(activeTab === 'deposits' || activeTab === 'withdrawals') && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  {activeTab === 'deposits' ? 'Recharge / Deposit Queue' : 'Withdrawal Payout Queue'}
                </h3>
                <button
                  onClick={loadTabData}
                  className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {transactions.length === 0 ? (
                <div className="text-center py-16 text-slate-500 text-sm font-medium">
                  No requests found in this queue.
                </div>
              ) : (
                <div className="space-y-3">
                  {transactions.map((tx) => (
                    <div
                      key={tx.id || tx._id}
                      className="p-5 rounded-3xl bg-[#0F172A] border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-base font-black text-white capitalize">{tx.type} Request</span>
                          <span className="font-mono text-base font-black text-emerald-400">₹{tx.amount}</span>
                          <span className="font-mono text-xs text-amber-400 font-bold">• +91 {tx.mobile}</span>
                        </div>
                        {tx.utr && (
                          <div className="text-xs text-amber-300 font-mono font-bold bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/30 inline-block">
                            UTR: {tx.utr}
                          </div>
                        )}
                        {tx.bankDetails && tx.bankDetails.upiId && (
                          <div className="text-xs text-emerald-400 font-mono font-bold">
                            Destination UPI: {tx.bankDetails.upiId}
                          </div>
                        )}
                        <div className="text-[10px] text-slate-500">
                          Submitted: {new Date(tx.createdAt).toLocaleString()}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {tx.status === 'Pending' ? (
                          <>
                            <button
                              onClick={() => handleProcessTx(tx.id, 'approve')}
                              className="px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs shadow-lg shadow-emerald-500/20 transition active:scale-95"
                            >
                              ✓ Approve
                            </button>
                            <button
                              onClick={() => handleProcessTx(tx.id, 'reject')}
                              className="px-5 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-black text-xs shadow-lg shadow-rose-500/20 transition active:scale-95"
                            >
                              ✕ Reject
                            </button>
                          </>
                        ) : (
                          <span
                            className={`px-3 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider ${
                              tx.status === 'Approved'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                            }`}
                          >
                            {tx.status}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* =========================================
              VIEW 5: BETS LEDGER
             ========================================= */}
          {activeTab === 'bets' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  Live Placed Bets ({betsList.length})
                </h3>
                <button
                  onClick={loadTabData}
                  className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>

              <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1">
                {betsList.map((bet) => (
                  <div
                    key={bet.id || bet._id}
                    className="p-4 rounded-2xl bg-[#0F172A] border border-slate-800 flex items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-white text-sm">{bet.gameName}</span>
                        <span className="text-amber-400 font-bold">• {bet.betType}</span>
                        <span className="text-slate-400">({bet.session})</span>
                        <span className="font-mono text-slate-400">+91 {bet.mobile}</span>
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        <span>Number: <span className="font-mono font-black text-amber-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">{bet.digit}</span></span>
                        <span>Stake: <span className="font-mono font-bold text-white">₹{bet.amount}</span></span>
                        {bet.winAmount > 0 && (
                          <span className="font-mono font-bold text-emerald-400">Won: +₹{bet.winAmount}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                          bet.status === 'Won'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : bet.status === 'Lost'
                            ? 'bg-rose-500/20 text-rose-400'
                            : bet.status === 'void'
                            ? 'bg-purple-500/20 text-purple-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {bet.status}
                      </span>
                      {bet.status !== 'void' && (
                        <button
                          onClick={() => handleVoidBet(bet.id || bet._id)}
                          className="px-2.5 py-1 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 font-bold text-[10px]"
                        >
                          Void Bet
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =========================================
              VIEW 6: DECLARE RESULTS
             ========================================= */}
          {activeTab === 'markets' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  All 41 Fortune Markets & Live Results
                </h3>
              </div>

              {/* Form Modal for Result Declaration */}
              {selectedMarketForDeclare && (
                <form
                  onSubmit={handleDeclareResult}
                  className="p-6 rounded-3xl bg-gradient-to-r from-[#131B2E] via-[#0E1626] to-[#131B2E] border border-amber-500/40 space-y-4 shadow-2xl animate-in zoom-in-95"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-base font-black text-white">
                        Declare Results for {selectedMarketForDeclare.gameName}
                      </h4>
                      <p className="text-xs text-amber-400 font-medium">
                        Instant auto-settlement will credit winners automatically!
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedMarketForDeclare(null)}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold uppercase mb-1 block">Open Pana (3-Digit)</label>
                      <input
                        type="text"
                        maxLength={3}
                        value={openPana}
                        onChange={(e) => setOpenPana(e.target.value)}
                        placeholder="123"
                        className="w-full p-3 rounded-2xl bg-[#070B14] border border-slate-700 text-white font-mono text-center text-lg font-bold outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold uppercase mb-1 block">Jodi (2-Digit)</label>
                      <input
                        type="text"
                        maxLength={2}
                        value={jodi}
                        onChange={(e) => setJodi(e.target.value)}
                        placeholder="45"
                        className="w-full p-3 rounded-2xl bg-[#070B14] border border-slate-700 text-amber-400 font-mono text-center text-xl font-black outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold uppercase mb-1 block">Close Pana (3-Digit)</label>
                      <input
                        type="text"
                        maxLength={3}
                        value={closePana}
                        onChange={(e) => setClosePana(e.target.value)}
                        placeholder="678"
                        className="w-full p-3 rounded-2xl bg-[#070B14] border border-slate-700 text-white font-mono text-center text-lg font-bold outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-black text-xs shadow-lg shadow-amber-500/30 transition active:scale-95"
                    >
                      ⚡ SETTLE BETS & DECLARE RESULT
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedMarketForDeclare(null)}
                      className="px-6 py-3.5 rounded-2xl bg-slate-800 text-slate-300 font-bold text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Markets Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {marketsList.map((m) => (
                  <div
                    key={m._id}
                    className="p-4 rounded-3xl bg-[#0F172A] border border-slate-800 space-y-3 shadow-lg flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-black text-white text-sm">{m.gameName}</span>
                        <span className="text-[10px] text-slate-400">{m.openTime} - {m.closeTime}</span>
                      </div>
                      <div className="my-2 p-2 rounded-xl bg-[#070B14] font-mono text-center text-amber-400 font-bold border border-slate-800">
                        {m.openPana || '***'} - {m.closedDigit || m.jodi || '**'} - {m.closePana || '***'}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedMarketForDeclare(m);
                        setOpenPana(m.openPana === '***' ? '' : m.openPana);
                        setJodi(m.closedDigit === '**' ? '' : m.closedDigit || '');
                        setClosePana(m.closePana === '***' ? '' : m.closePana);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-xs transition"
                    >
                      Declare / Edit Result
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =========================================
              VIEW 7: BROADCAST NOTIFICATIONS
             ========================================= */}
          {activeTab === 'broadcast' && (
            <div className="max-w-2xl bg-[#0F172A] border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Radio className="w-5 h-5 text-amber-400" />
                <span>Broadcast In-App Announcement to All Players</span>
              </h3>

              <form onSubmit={handleSendBroadcast} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-400 font-bold uppercase mb-1">Announcement Title</label>
                  <input
                    type="text"
                    required
                    value={broadcastTitle}
                    onChange={(e) => setBroadcastTitle(e.target.value)}
                    placeholder="e.g. Special Weekend 10% Deposit Bonus Active!"
                    className="w-full p-3 rounded-2xl bg-[#070B14] border border-slate-700 text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-bold uppercase mb-1">Message Body</label>
                  <textarea
                    required
                    rows={4}
                    value={broadcastMsg}
                    onChange={(e) => setBroadcastMsg(e.target.value)}
                    placeholder="Type announcement message details here..."
                    className="w-full p-3 rounded-2xl bg-[#070B14] border border-slate-700 text-white outline-none focus:border-amber-400"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs transition shadow-lg shadow-emerald-500/20"
                >
                  SEND BROADCAST TO ALL PLAYERS
                </button>
              </form>
            </div>
          )}

          {/* =========================================
              VIEW 8: SETTINGS
             ========================================= */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl bg-[#0F172A] border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-amber-400" />
                <span>Merchant UPI & System Settings</span>
              </h3>

              {settings && (
                <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-400 font-bold uppercase mb-1">Merchant UPI ID (For Player Deposits)</label>
                    <input
                      type="text"
                      value={settings.merchantUpi || ''}
                      onChange={(e) => setSettings({ ...settings, merchantUpi: e.target.value })}
                      placeholder="nikhilgangwar@slc"
                      className="w-full p-3 rounded-2xl bg-[#070B14] border border-slate-700 text-white font-mono outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-bold uppercase mb-1">WhatsApp 24x7 Support Number</label>
                    <input
                      type="text"
                      value={settings.whatsappNumber || ''}
                      onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                      placeholder="919672204837"
                      className="w-full p-3 rounded-2xl bg-[#070B14] border border-slate-700 text-white font-mono outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 font-bold uppercase mb-1">Min Deposit (₹)</label>
                      <input
                        type="number"
                        value={settings.minDeposit || 50}
                        onChange={(e) => setSettings({ ...settings, minDeposit: Number(e.target.value) })}
                        className="w-full p-3 rounded-2xl bg-[#070B14] border border-slate-700 text-white font-mono outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 font-bold uppercase mb-1">Min Withdrawal (₹)</label>
                      <input
                        type="number"
                        value={settings.minWithdraw || 100}
                        onChange={(e) => setSettings({ ...settings, minWithdraw: Number(e.target.value) })}
                        className="w-full p-3 rounded-2xl bg-[#070B14] border border-slate-700 text-white font-mono outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs transition shadow-lg shadow-amber-500/20"
                  >
                    SAVE MERCHANT SETTINGS
                  </button>
                </form>
              )}
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
