import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useLang } from '../context/LanguageContext';
import {
  X,
  History,
  CheckCircle2,
  XCircle,
  Clock,
  Ban,
  RefreshCw,
  Search
} from 'lucide-react';

export default function PassbookModal({ onClose }) {
  const { t } = useLang();
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'pending' | 'declared'
  const [bets, setBets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadBets();
  }, [activeTab]);

  const loadBets = async () => {
    setLoading(true);
    try {
      const res = await api.getMyBets(activeTab);
      if (res.success) {
        setBets(res.bets || []);
      }
    } catch {}
    setLoading(false);
  };

  const filteredBets = bets.filter((b) =>
    (b.gameName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (b.betType || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (b.digit || '').includes(searchQuery)
  );

  const getStatusBadge = (status) => {
    const s = (status || 'Pending').toLowerCase();
    if (s === 'won') {
      return (
        <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 border border-emerald-400 dark:border-emerald-500/40 flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3" /> WON
        </span>
      );
    }
    if (s === 'lost') {
      return (
        <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-400 border border-rose-300 dark:border-rose-500/40 flex items-center gap-1">
          <XCircle className="w-3 h-3" /> LOST
        </span>
      );
    }
    if (s === 'void') {
      return (
        <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-purple-100 dark:bg-purple-500/20 text-purple-900 dark:text-purple-400 border border-purple-300 dark:border-purple-500/40 flex items-center gap-1">
          <Ban className="w-3 h-3" /> VOID
        </span>
      );
    }
    return (
      <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-400 border border-amber-300 dark:border-amber-500/40 flex items-center gap-1">
        <Clock className="w-3 h-3" /> PENDING
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-3xl bg-white dark:bg-[#131B2E] border border-amber-400 dark:border-amber-500/40 shadow-2xl overflow-hidden my-auto animate-in zoom-in-95 flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-100 via-purple-100 to-emerald-100 dark:from-amber-600/30 dark:via-purple-950/40 dark:to-amber-600/30 p-4 sm:p-5 border-b border-amber-300 dark:border-amber-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-200 dark:bg-amber-500/20 border border-amber-400 dark:border-amber-500/40 flex items-center justify-center">
              <History className="w-5 h-5 text-amber-800 dark:text-amber-400" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">FORTUNE PASSBOOK</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Detailed record of all your bids & winnings</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800/80 text-slate-700 dark:text-slate-400 hover:text-black dark:hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector & Search Filter */}
        <div className="p-3 bg-amber-50/70 dark:bg-slate-950/70 border-b border-amber-200 dark:border-slate-800 flex flex-col sm:flex-row items-center gap-2">
          <div className="flex gap-1 w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'all'
                  ? 'bg-amber-500 text-black shadow-md font-extrabold'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-400 border border-slate-300 dark:border-slate-800 hover:text-black'
              }`}
            >
              {t('all_bets')}
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'pending'
                  ? 'bg-amber-500 text-black shadow-md font-extrabold'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-400 border border-slate-300 dark:border-slate-800 hover:text-black'
              }`}
            >
              {t('pending_bets')}
            </button>
            <button
              onClick={() => setActiveTab('declared')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'declared'
                  ? 'bg-amber-500 text-black shadow-md font-extrabold'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-400 border border-slate-300 dark:border-slate-800 hover:text-black'
              }`}
            >
              {t('declared_bets')}
            </button>
          </div>

          <div className="relative w-full sm:flex-1">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search market or number..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-200 outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Bets List */}
        <div className="p-4 overflow-y-auto space-y-2 flex-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-amber-600 dark:text-amber-400 gap-2">
              <RefreshCw className="w-6 h-6 animate-spin" />
              <span className="text-xs font-bold">Loading bets...</span>
            </div>
          ) : filteredBets.length === 0 ? (
            <div className="text-center py-12 text-slate-600 dark:text-slate-400 text-sm font-semibold">
              {t('no_bets_found')}
            </div>
          ) : (
            filteredBets.map((bet) => (
              <div
                key={bet.id || bet._id}
                className="p-3.5 rounded-2xl bg-white dark:bg-gradient-to-r dark:from-slate-900/90 dark:to-slate-950/90 border border-slate-200 dark:border-slate-800 hover:border-amber-400 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-slate-900 dark:text-white">{bet.gameName}</span>
                    <span className="text-xs text-amber-800 dark:text-amber-400 font-bold">• {bet.betType}</span>
                    <span className="text-[10px] text-slate-500">({bet.session})</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-xs text-slate-700 dark:text-slate-300">
                    <span>Number:</span>
                    <span className="font-mono font-black text-amber-950 dark:text-amber-300 bg-amber-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-lg text-sm border border-amber-300 dark:border-slate-700">
                      {bet.digit}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span>Stake: <span className="font-mono font-bold text-slate-900 dark:text-white">₹{bet.amount}</span></span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200 dark:border-slate-800">
                  {bet.status === 'Won' && (
                    <div className="text-right">
                      <div className="text-[10px] text-emerald-800 dark:text-emerald-400 uppercase font-bold">Won Amount</div>
                      <div className="text-sm font-black font-mono text-emerald-700 dark:text-emerald-400">
                        +₹{bet.winAmount}
                      </div>
                    </div>
                  )}
                  <div>{getStatusBadge(bet.status)}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
