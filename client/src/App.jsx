import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { useTheme } from './context/ThemeContext';
import { useLang } from './context/LanguageContext';
import { api } from './services/api';

import Header from './components/Header';
import LiveMarquee from './components/LiveMarquee';
import MarketCard from './components/MarketCard';
import GamePlayModal from './components/GamePlayModal';
import WalletModal from './components/WalletModal';
import PassbookModal from './components/PassbookModal';
import ChartsModal from './components/ChartsModal';
import AuthModal from './components/AuthModal';
import NotificationsModal from './components/NotificationsModal';
import HowToPlayModal from './components/HowToPlayModal';

import {
  Sparkles,
  Zap,
  ShieldCheck,
  Smartphone,
  PhoneCall,
  MessageCircle,
  TrendingUp,
  History,
  Wallet,
  Home,
  Award,
  RefreshCw,
  Clock,
  Play,
  Crown,
  Flame,
  Gem
} from 'lucide-react';

export default function App() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const { t } = useLang();

  const [markets, setMarkets] = useState([]);
  const [loadingMarkets, setLoadingMarkets] = useState(true);
  const [selectedGame, setSelectedGame] = useState(null);
  const [selectedChart, setSelectedChart] = useState(null);

  // Active Modals
  const [activeModal, setActiveModal] = useState(null); // 'wallet' | 'passbook' | 'charts' | 'auth' | 'notifs' | 'rules' | 'admin'
  const [walletInitialTab, setWalletInitialTab] = useState('deposit');
  const [authInitialMode, setAuthInitialMode] = useState('login');

  const [unreadNotifs, setUnreadNotifs] = useState(0);

  // Load Markets on mount and auto-refresh every 10 seconds
  useEffect(() => {
    loadMarkets();
    const interval = setInterval(loadMarkets, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadMarkets = async () => {
    try {
      const res = await api.getGames();
      if (res.success && res.games) {
        setMarkets(res.games);
      }
    } catch {}
    setLoadingMarkets(false);
  };

  const handleOpenWallet = (tab = 'deposit') => {
    if (!user) {
      setAuthInitialMode('login');
      setActiveModal('auth');
      return;
    }
    setWalletInitialTab(tab);
    setActiveModal('wallet');
  };

  const handleOpenPassbook = () => {
    if (!user) {
      setAuthInitialMode('login');
      setActiveModal('auth');
      return;
    }
    setActiveModal('passbook');
  };

  const handleOpenPlay = (market) => {
    if (!user) {
      setAuthInitialMode('login');
      setActiveModal('auth');
      return;
    }
    setSelectedGame(market);
  };

  const handleOpenChart = (marketName) => {
    setSelectedChart(marketName);
    setActiveModal('charts');
  };

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      
      {/* 1. TOP HEADER */}
      <Header
        onOpenAuth={(mode) => {
          setAuthInitialMode(mode);
          setActiveModal('auth');
        }}
        onOpenWallet={handleOpenWallet}
        onOpenPassbook={handleOpenPassbook}
        onOpenCharts={() => handleOpenChart('KALYAN')}
        onOpenHowToPlay={() => setActiveModal('rules')}
        onOpenNotifications={() => setActiveModal('notifs')}
        onOpenAdmin={() => {
          window.history.pushState({}, '', '/admin');
          window.dispatchEvent(new Event('popstate'));
        }}
        unreadNotifsCount={unreadNotifs}
      />

      {/* 2. LIVE RESULTS MARQUEE */}
      <LiveMarquee markets={markets} />

      {/* 3. COLORFUL HERO SECTION */}
      <section className="relative overflow-hidden pt-8 pb-10 px-4 sm:px-6 lg:px-8 border-b border-amber-400/40 dark:border-amber-500/20 bg-gradient-to-b from-amber-50/60 via-purple-50/40 to-transparent dark:from-transparent dark:to-transparent">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-200/90 via-purple-200/90 to-emerald-200/90 dark:from-amber-500/20 dark:via-purple-500/20 dark:to-emerald-500/20 border border-amber-400 dark:border-amber-500/40 text-amber-950 dark:text-amber-400 text-xs font-black uppercase tracking-wider shadow-sm">
              <Crown className="w-4 h-4 text-amber-700 dark:text-amber-400 animate-bounce" />
              <span>India's #1 Certified Royal Gaming Platform</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              Play Live Matka with <br className="hidden sm:inline" />
              <span className="fortune-text-gradient">Instant Guaranteed Payouts</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 max-w-2xl font-medium leading-relaxed">
              Experience the power of <span className="font-extrabold text-amber-800 dark:text-amber-400">FORTUNE</span> — featuring highest genuine rates (Single 9.5x, Jodi 95x, Pana 140x/280x/700x, Sangam 1000x/10000x) with direct DPBoss live declarations and 60-second UPI payouts.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {!user ? (
                <button
                  onClick={() => {
                    setAuthInitialMode('register');
                    setActiveModal('auth');
                  }}
                  className="px-6 sm:px-8 py-3.5 rounded-2xl font-black text-sm bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black shadow-xl shadow-amber-500/30 active:scale-95 transition flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>CLAIM ₹30 WELCOME BONUS</span>
                </button>
              ) : (
                <button
                  onClick={() => handleOpenWallet('deposit')}
                  className="px-6 sm:px-8 py-3.5 rounded-2xl font-black text-sm bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black shadow-xl shadow-amber-500/30 active:scale-95 transition flex items-center gap-2"
                >
                  <Wallet className="w-4 h-4" />
                  <span>+ ADD POINTS TO WALLET</span>
                </button>
              )}

              <button
                onClick={() => setActiveModal('rules')}
                className="px-5 py-3.5 rounded-2xl font-bold text-xs sm:text-sm bg-white dark:bg-slate-900/90 hover:bg-amber-50 dark:hover:bg-slate-800 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40 flex items-center gap-2 transition shadow-md"
              >
                <Award className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                <span>View Payout Rates & Rules</span>
              </button>
            </div>
          </div>

          {/* Quick Colorful Feature Highlights */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-3 sm:gap-4">
            <div className="p-4 rounded-3xl bg-gradient-to-br from-amber-100/90 via-white to-amber-50/90 dark:from-amber-500/10 dark:via-slate-900/90 dark:to-amber-500/5 border border-amber-300 dark:border-amber-500/30 text-center space-y-1 shadow-lg">
              <Zap className="w-6 h-6 text-amber-700 dark:text-amber-400 mx-auto animate-pulse" />
              <div className="text-sm font-black text-slate-900 dark:text-white">Instant UPI</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 font-semibold">Withdrawals in 60s</div>
            </div>
            <div className="p-4 rounded-3xl bg-gradient-to-br from-emerald-100/90 via-white to-emerald-50/90 dark:from-emerald-500/10 dark:via-slate-900/90 dark:to-emerald-500/5 border border-emerald-300 dark:border-emerald-500/30 text-center space-y-1 shadow-lg">
              <ShieldCheck className="w-6 h-6 text-emerald-700 dark:text-emerald-400 mx-auto" />
              <div className="text-sm font-black text-slate-900 dark:text-white">100% Safe</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 font-semibold">Verified Ledger</div>
            </div>
            <div className="p-4 rounded-3xl bg-gradient-to-br from-purple-100/90 via-white to-purple-50/90 dark:from-purple-500/10 dark:via-slate-900/90 dark:to-purple-500/5 border border-purple-300 dark:border-purple-500/30 text-center space-y-1 shadow-lg">
              <Award className="w-6 h-6 text-purple-700 dark:text-purple-400 mx-auto" />
              <div className="text-sm font-black text-slate-900 dark:text-white">Highest Rates</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 font-semibold">Single 9.5 • Jodi 95</div>
            </div>
            <div className="p-4 rounded-3xl bg-gradient-to-br from-rose-100/90 via-white to-rose-50/90 dark:from-rose-500/10 dark:via-slate-900/90 dark:to-rose-500/5 border border-rose-300 dark:border-rose-500/30 text-center space-y-1 shadow-lg">
              <Clock className="w-6 h-6 text-rose-700 dark:text-rose-400 mx-auto" />
              <div className="text-sm font-black text-slate-900 dark:text-white">24x7 Live</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 font-semibold">All 41 Markets</div>
            </div>
          </div>

        </div>
      </section>

      {/* 4. MARKETS SECTION */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <span>FORTUNE LIVE MARKETS</span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium">
              Select any market below to check live DPBoss results or place bids
            </p>
          </div>

          <button
            onClick={loadMarkets}
            className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-slate-800 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 transition shadow-sm"
            title="Refresh Markets"
          >
            <RefreshCw className={`w-4 h-4 ${loadingMarkets ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Markets Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {markets.map((market) => (
            <MarketCard
              key={market._id || market.gameName}
              market={market}
              onPlay={handleOpenPlay}
              onViewChart={handleOpenChart}
            />
          ))}
        </div>
      </main>

      {/* 5. FOOTER */}
      <footer className="border-t border-amber-300/60 dark:border-slate-800/80 bg-white/90 dark:bg-[#070B14] py-8 px-4 sm:px-6 lg:px-8 text-slate-600 dark:text-slate-400 text-xs mt-12 pb-24 lg:pb-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <div className="font-black text-slate-900 dark:text-white text-base">FORTUNE Premier Gaming Network</div>
            <div>© 2026 FORTUNE Gaming. 100% Certified & Fair Play. 18+ Only.</div>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="https://wa.me/919672204837"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 text-emerald-800 dark:text-emerald-400 border border-emerald-400 dark:border-emerald-500/30 hover:bg-emerald-500/25 font-bold shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp 24x7</span>
            </a>
            <button
              onClick={() => setActiveModal('rules')}
              className="text-slate-700 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 font-bold"
            >
              Rates & Rules
            </button>
            <a
              href="/admin"
              className="text-slate-700 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 font-bold flex items-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
              <span>Admin Portal</span>
            </a>
          </div>
        </div>
      </footer>

      {/* 6. MOBILE FIXED BOTTOM NAVIGATION BAR */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#070B14]/95 backdrop-blur-xl border-t border-amber-400/50 dark:border-amber-500/30 px-3 py-2 flex items-center justify-around shadow-2xl">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex flex-col items-center text-amber-700 dark:text-amber-400"
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-bold mt-0.5">{t('home')}</span>
        </button>
        <button
          onClick={handleOpenPassbook}
          className="flex flex-col items-center text-slate-600 dark:text-slate-400 hover:text-amber-700 dark:hover:text-amber-400"
        >
          <History className="w-5 h-5" />
          <span className="text-[10px] font-bold mt-0.5">{t('passbook')}</span>
        </button>
        <button
          onClick={() => handleOpenWallet('deposit')}
          className="flex flex-col items-center text-slate-600 dark:text-slate-400 hover:text-amber-700 dark:hover:text-amber-400"
        >
          <Wallet className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <span className="text-[10px] font-bold mt-0.5">{t('wallet')}</span>
        </button>
        <button
          onClick={() => handleOpenChart('KALYAN')}
          className="flex flex-col items-center text-slate-600 dark:text-slate-400 hover:text-amber-700 dark:hover:text-amber-400"
        >
          <TrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          <span className="text-[10px] font-bold mt-0.5">{t('charts')}</span>
        </button>
      </nav>

      {/* 7. MODALS */}
      {selectedGame && (
        <GamePlayModal
          market={selectedGame}
          onClose={() => setSelectedGame(null)}
          onOpenWallet={handleOpenWallet}
          onOpenAuth={(mode) => {
            setAuthInitialMode(mode);
            setActiveModal('auth');
          }}
        />
      )}

      {activeModal === 'wallet' && (
        <WalletModal
          initialTab={walletInitialTab}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'passbook' && (
        <PassbookModal onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'charts' && (
        <ChartsModal
          defaultMarket={selectedChart || 'KALYAN'}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'auth' && (
        <AuthModal
          initialMode={authInitialMode}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'notifs' && (
        <NotificationsModal onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'rules' && (
        <HowToPlayModal onClose={() => setActiveModal(null)} />
      )}

    </div>
  );
}
