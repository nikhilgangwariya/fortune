import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  ShieldCheck,
  Users,
  ArrowDownCircle,
  ArrowUpCircle,
  Dice5,
  Settings,
  Bell,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Search,
  Plus,
  Minus,
  KeyRound,
  Ban,
  Radio,
  X,
  Crown
} from 'lucide-react';

export default function AdminDashboardView({ onClose }) {
  const [adminTab, setAdminTab] = useState('overview'); // 'overview' | 'users' | 'deposits' | 'withdrawals' | 'bets' | 'markets' | 'settings'
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Users State
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [balanceAction, setBalanceAction] = useState('add');
  const [balanceAmt, setBalanceAmt] = useState('');
  const [balanceReason, setBalanceReason] = useState('');

  // Transactions State
  const [transactions, setTransactions] = useState([]);
  const [txType, setTxType] = useState('deposit');

  // Bets State
  const [bets, setBets] = useState([]);

  // Markets State
  const [markets, setMarkets] = useState([]);
  const [declareMarket, setDeclareMarket] = useState(null);
  const [openPana, setOpenPana] = useState('');
  const [jodi, setJodi] = useState('');
  const [closePana, setClosePana] = useState('');

  // Settings State
  const [settings, setSettings] = useState(null);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');

  // Toast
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

  useEffect(() => {
    loadData();
  }, [adminTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (adminTab === 'overview') {
        const res = await api.getAdminStats();
        if (res.success) setStats(res.stats);
      } else if (adminTab === 'users') {
        const res = await api.getAdminUsers();
        if (res.success) setUsers(res.users || []);
      } else if (adminTab === 'deposits' || adminTab === 'withdrawals') {
        const type = adminTab === 'deposits' ? 'deposit' : 'withdraw';
        const res = await api.getAdminTransactions(type, 'all');
        if (res.success) setTransactions(res.requests || []);
      } else if (adminTab === 'bets') {
        const res = await api.getAdminBets();
        if (res.success) setBets(res.bets || []);
      } else if (adminTab === 'markets') {
        const res = await api.getAdminMarkets();
        if (res.success) setMarkets(res.markets || []);
      } else if (adminTab === 'settings') {
        const res = await api.getAdminSettings();
        if (res.success) setSettings(res.settings || {});
      }
    } catch (err) {
      showToast(err.message, true);
    }
    setLoading(false);
  };

  // Adjust User Balance
  const handleBalanceSubmit = async (mobile) => {
    if (!balanceAmt || Number(balanceAmt) <= 0) {
      showToast('Enter valid positive amount', true);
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
        loadData();
      } else {
        showToast(res.message, true);
      }
    } catch (err) {
      showToast(err.message, true);
    }
  };

  // Process Transaction (Approve/Reject)
  const handleProcessTx = async (id, action) => {
    try {
      const res = await api.processTransaction(id, { action });
      if (res.success) {
        showToast(res.message);
        loadData();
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
      const res = await api.voidBet(id, { reason: 'Voided by Admin' });
      if (res.success) {
        showToast(res.message);
        loadData();
      } else {
        showToast(res.message, true);
      }
    } catch (err) {
      showToast(err.message, true);
    }
  };

  // Declare Result
  const handleDeclareResult = async (e) => {
    e.preventDefault();
    if (!declareMarket) return;
    try {
      const res = await api.declareMarketResult({
        gameName: declareMarket.gameName,
        openPana,
        closedDigit: jodi,
        closePana,
        declared: true
      });
      if (res.success) {
        showToast(res.message);
        setDeclareMarket(null);
        setOpenPana('');
        setJodi('');
        setClosePana('');
        loadData();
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
      if (res.success) {
        showToast('Settings saved successfully!');
      } else {
        showToast(res.message, true);
      }
    } catch (err) {
      showToast(err.message, true);
    }
  };

  // Send Broadcast
  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    try {
      const res = await api.broadcastNotification({
        title: broadcastTitle,
        message: broadcastMsg
      });
      if (res.success) {
        showToast('Broadcast sent successfully!');
        setBroadcastTitle('');
        setBroadcastMsg('');
      } else {
        showToast(res.message, true);
      }
    } catch (err) {
      showToast(err.message, true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-3xl bg-white dark:bg-[#10172A] border border-amber-400 dark:border-amber-500/40 shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]">
        
        {/* Top Header */}
        <div className="bg-gradient-to-r from-amber-100 via-purple-100 to-emerald-100 dark:from-amber-600/40 dark:via-purple-950/50 dark:to-amber-600/40 p-4 border-b border-amber-300 dark:border-amber-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-200 dark:bg-amber-500/20 border border-amber-400 dark:border-amber-500/40 flex items-center justify-center">
              <Crown className="w-6 h-6 text-amber-800 dark:text-amber-400" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                FORTUNE MASTER ADMIN SUITE
              </h2>
              <p className="text-xs text-amber-800 dark:text-amber-400/90 font-bold">Real-time Management & Automated Settlements</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:text-black dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Admin Navigation Bar */}
        <div className="p-2 bg-amber-50/80 dark:bg-slate-950/80 border-b border-amber-200 dark:border-slate-800 flex gap-1 overflow-x-auto text-xs font-bold">
          {[
            { id: 'overview', name: 'Overview' },
            { id: 'users', name: 'Users' },
            { id: 'deposits', name: 'Recharges' },
            { id: 'withdrawals', name: 'Withdrawals' },
            { id: 'bets', name: 'Bets & Ledger' },
            { id: 'markets', name: 'Declare Results' },
            { id: 'settings', name: 'Settings' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setAdminTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl whitespace-nowrap transition ${
                adminTab === tab.id
                  ? 'bg-amber-500 text-black shadow-md font-extrabold'
                  : 'text-slate-700 dark:text-slate-400 hover:text-black dark:hover:text-white'
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>

        {/* Main Content Area */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
          
          {/* Toast Notification */}
          {toastMsg && (
            <div className="p-3 rounded-2xl bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-400 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-400 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> {toastMsg}
            </div>
          )}
          {toastErr && (
            <div className="p-3 rounded-2xl bg-rose-100 dark:bg-rose-500/20 border border-rose-400 dark:border-rose-500/40 text-rose-800 dark:text-rose-400 text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> {toastErr}
            </div>
          )}

          {/* 1. OVERVIEW */}
          {adminTab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-600 dark:text-slate-400 text-xs font-bold">Total Players</div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{stats?.totalUsers || 0}</div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-600 dark:text-slate-400 text-xs font-bold">Pending Recharges</div>
                  <div className="text-2xl font-black text-amber-800 dark:text-amber-400 mt-1">{stats?.pendingDeposits || 0}</div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-600 dark:text-slate-400 text-xs font-bold">Pending Withdrawals</div>
                  <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1">{stats?.pendingWithdrawals || 0}</div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-600 dark:text-slate-400 text-xs font-bold">Total Bets Placed</div>
                  <div className="text-2xl font-black text-amber-900 dark:text-amber-300 mt-1">{stats?.totalBets || 0}</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-slate-950 border border-amber-300 dark:border-amber-500/20 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">Manual DPBoss Scraper Sync</div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">Trigger immediate live results sync from DPBoss / Sara777</div>
                </div>
                <button
                  onClick={async () => {
                    showToast('Syncing live results...');
                    const res = await api.syncLiveResults();
                    if (res.success) showToast(`Synced! Updated ${res.updatedCount} markets`);
                    else showToast(res.message, true);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> SYNC NOW
                </button>
              </div>
            </div>
          )}

          {/* 2. USERS */}
          {adminTab === 'users' && (
            <div className="space-y-3">
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search user by name or mobile..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none focus:border-amber-500"
              />

              <div className="divide-y divide-slate-200 dark:divide-slate-800/80 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 overflow-hidden">
                {users
                  .filter((u) => u.mobile.includes(userSearch) || u.name.toLowerCase().includes(userSearch.toLowerCase()))
                  .map((u) => (
                    <div key={u._id} className="p-3 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{u.name} • <span className="font-mono text-amber-800 dark:text-amber-400">+91 {u.mobile}</span></div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400">
                          Balance: <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">₹{u.balance}</span> | Status: <span className={u.status === 'blocked' ? 'text-rose-600 font-bold' : 'text-emerald-600 font-bold'}>{u.status}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedUser(u)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 dark:bg-amber-500/20 text-amber-950 dark:text-amber-300 font-bold text-[11px]"
                        >
                          Adjust Balance
                        </button>
                        <button
                          onClick={async () => {
                            await api.toggleUserStatus(u.mobile);
                            loadData();
                          }}
                          className={`p-1.5 rounded-lg text-[11px] font-bold ${u.status === 'blocked' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}
                        >
                          {u.status === 'blocked' ? 'Unblock' : 'Block'}
                        </button>
                      </div>
                    </div>
                  ))}
              </div>

              {/* Adjust Balance Dialog */}
              {selectedUser && (
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-slate-950 border border-amber-300 dark:border-amber-500/30 space-y-3">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Adjust Balance for {selectedUser.name} (+91 {selectedUser.mobile})</div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setBalanceAction('add')}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold ${balanceAction === 'add' ? 'bg-emerald-500 text-black font-extrabold' : 'bg-slate-200 dark:bg-slate-900 text-slate-700 dark:text-slate-400'}`}
                    >
                      + Add Cash
                    </button>
                    <button
                      onClick={() => setBalanceAction('deduct')}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold ${balanceAction === 'deduct' ? 'bg-rose-500 text-white font-extrabold' : 'bg-slate-200 dark:bg-slate-900 text-slate-700 dark:text-slate-400'}`}
                    >
                      - Deduct Cash
                    </button>
                  </div>
                  <input
                    type="number"
                    value={balanceAmt}
                    onChange={(e) => setBalanceAmt(e.target.value)}
                    placeholder="Enter amount (₹)"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white font-mono outline-none"
                  />
                  <input
                    type="text"
                    value={balanceReason}
                    onChange={(e) => setBalanceReason(e.target.value)}
                    placeholder="Reason (optional)"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleBalanceSubmit(selectedUser.mobile)}
                      className="flex-1 py-2 rounded-xl bg-amber-500 text-black font-bold text-xs"
                    >
                      Submit Adjustment
                    </button>
                    <button
                      onClick={() => setSelectedUser(null)}
                      className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400 text-xs font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. TRANSACTIONS */}
          {(adminTab === 'deposits' || adminTab === 'withdrawals') && (
            <div className="space-y-2">
              {transactions.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-500">No requests found</div>
              ) : (
                transactions.map((tx) => (
                  <div key={tx.id || tx._id} className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white capitalize">
                        {tx.type} • ₹{tx.amount} • <span className="font-mono text-amber-800 dark:text-amber-400">+91 {tx.mobile}</span>
                      </div>
                      {tx.utr && <div className="text-[11px] text-amber-900 dark:text-amber-300 font-mono">UTR: {tx.utr}</div>}
                      {tx.bankDetails && tx.bankDetails.upiId && (
                        <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono">UPI: {tx.bankDetails.upiId}</div>
                      )}
                      <div className="text-[10px] text-slate-500">{new Date(tx.createdAt).toLocaleString()}</div>
                    </div>

                    <div className="flex items-center gap-2">
                      {tx.status === 'Pending' ? (
                        <>
                          <button
                            onClick={() => handleProcessTx(tx.id, 'approve')}
                            className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleProcessTx(tx.id, 'reject')}
                            className="px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-black text-xs"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${tx.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                          {tx.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 4. MARKETS & DECLARE RESULT */}
          {adminTab === 'markets' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {markets.map((m) => (
                  <div key={m._id} className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-slate-900 dark:text-white">{m.gameName}</span>
                      <span className="text-[10px] text-slate-500">{m.openTime} - {m.closeTime}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-amber-50 dark:bg-slate-950 font-mono text-center text-amber-950 dark:text-amber-400 font-bold border border-amber-200 dark:border-slate-800">
                      {m.openPana || '***'} - {m.closedDigit || '**'} - {m.closePana || '***'}
                    </div>
                    <button
                      onClick={() => {
                        setDeclareMarket(m);
                        setOpenPana(m.openPana === '***' ? '' : m.openPana);
                        setJodi(m.closedDigit === '**' ? '' : m.closedDigit);
                        setClosePana(m.closePana === '***' ? '' : m.closePana);
                      }}
                      className="w-full py-2 rounded-xl bg-amber-100 hover:bg-amber-200 dark:bg-amber-500/20 text-amber-950 dark:text-amber-300 font-bold"
                    >
                      Declare / Edit Result
                    </button>
                  </div>
                ))}
              </div>

              {/* Declare Modal Form */}
              {declareMarket && (
                <form onSubmit={handleDeclareResult} className="p-4 rounded-2xl bg-amber-50 dark:bg-slate-950 border border-amber-300 dark:border-amber-500/40 space-y-3">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">Declare Result for {declareMarket.gameName}</div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase">Open Pana (3D)</label>
                      <input
                        type="text"
                        maxLength={3}
                        value={openPana}
                        onChange={(e) => setOpenPana(e.target.value)}
                        placeholder="123"
                        className="w-full p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-center outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase">Jodi (2D)</label>
                      <input
                        type="text"
                        maxLength={2}
                        value={jodi}
                        onChange={(e) => setJodi(e.target.value)}
                        placeholder="45"
                        className="w-full p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-amber-800 dark:text-amber-400 font-mono text-center font-bold outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase">Close Pana (3D)</label>
                      <input
                        type="text"
                        maxLength={3}
                        value={closePana}
                        onChange={(e) => setClosePana(e.target.value)}
                        placeholder="678"
                        className="w-full p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-center outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="flex-1 py-2.5 rounded-xl bg-amber-500 text-black font-black text-xs">
                      SETTLE BETS & DECLARE RESULT
                    </button>
                    <button type="button" onClick={() => setDeclareMarket(null)} className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400 text-xs">
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* 5. SETTINGS & BROADCAST */}
          {adminTab === 'settings' && (
            <div className="space-y-4">
              {settings && (
                <form onSubmit={handleSaveSettings} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">Payment & System Configuration</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Merchant UPI ID</label>
                      <input
                        type="text"
                        value={settings.merchantUpi || ''}
                        onChange={(e) => setSettings({ ...settings, merchantUpi: e.target.value })}
                        className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">WhatsApp Support Number</label>
                      <input
                        type="text"
                        value={settings.whatsappNumber || ''}
                        onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                        className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
                      />
                    </div>
                  </div>
                  <button type="submit" className="py-2.5 px-6 rounded-xl bg-amber-500 text-black font-bold text-xs">
                    Save System Settings
                  </button>
                </form>
              )}

              {/* Broadcast Notification Form */}
              <form onSubmit={handleSendBroadcast} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
                <div className="text-sm font-bold text-slate-900 dark:text-white">Broadcast In-App Announcement</div>
                <input
                  type="text"
                  required
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  placeholder="Notification Title (e.g. Special Festival Bonus!)"
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
                <textarea
                  required
                  value={broadcastMsg}
                  onChange={(e) => setBroadcastMsg(e.target.value)}
                  placeholder="Notification Message body..."
                  rows={3}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
                <button type="submit" className="py-2.5 px-6 rounded-xl bg-emerald-500 text-black font-bold text-xs">
                  Send Broadcast to All Players
                </button>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
