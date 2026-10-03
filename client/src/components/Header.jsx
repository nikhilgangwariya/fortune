import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLang, LANGUAGES } from '../context/LanguageContext';
import {
  Wallet,
  PlusCircle,
  Bell,
  Sun,
  Moon,
  Globe,
  User,
  LogOut,
  ShieldCheck,
  History,
  TrendingUp,
  HelpCircle,
  Menu,
  X,
  Sparkles,
  Crown,
  Gem
} from 'lucide-react';

export default function Header({
  onOpenAuth,
  onOpenWallet,
  onOpenPassbook,
  onOpenCharts,
  onOpenHowToPlay,
  onOpenNotifications,
  onOpenAdmin,
  unreadNotifsCount = 0
}) {
  const { user, logout, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLang();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-2xl bg-white/90 dark:bg-[#070B14]/90 border-b border-amber-300/60 dark:border-amber-500/30 shadow-md dark:shadow-xl dark:shadow-black/15 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Left: Brand Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="relative group cursor-pointer flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 via-yellow-300 to-amber-600 p-0.5 shadow-lg shadow-amber-500/30 flex items-center justify-center animate-pulse-slow">
              <div className="w-full h-full bg-amber-950 dark:bg-[#0F172A] rounded-[14px] flex items-center justify-center">
                <Crown className="w-5 h-5 text-amber-400 animate-bounce" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white font-sans">
                  FORTUNE<span className="text-amber-500">.</span>
                </span>
                <span className="px-1.5 py-0.5 text-[9px] font-black uppercase tracking-widest bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-300 rounded-md border border-amber-400 dark:border-amber-500/40">
                  PREMIER
                </span>
              </div>
              <p className="text-[10px] text-amber-800 dark:text-amber-400/90 font-semibold tracking-wide hidden md:block">
                Royal Gaming & Casino
              </p>
            </div>
          </div>
        </div>

        {/* Center: Quick Links (Desktop) */}
        <nav className="hidden lg:flex items-center gap-1.5 bg-amber-50/80 dark:bg-slate-900/70 p-1.5 rounded-2xl border border-amber-300/70 dark:border-amber-500/30 shadow-sm">
          <button
            onClick={onOpenPassbook}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-amber-800 dark:hover:text-amber-400 hover:bg-amber-100 dark:hover:bg-slate-800/80 transition"
          >
            <History className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            {t('passbook')}
          </button>
          <button
            onClick={onOpenCharts}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-amber-800 dark:hover:text-amber-400 hover:bg-amber-100 dark:hover:bg-slate-800/80 transition"
          >
            <TrendingUp className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            {t('charts')}
          </button>
          <button
            onClick={onOpenHowToPlay}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-amber-800 dark:hover:text-amber-400 hover:bg-amber-100 dark:hover:bg-slate-800/80 transition"
          >
            <HelpCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            {t('how_to_play')}
          </button>
          {isAdmin && (
            <button
              onClick={onOpenAdmin}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black text-amber-900 dark:text-amber-300 bg-amber-100 dark:bg-amber-500/20 border border-amber-400 dark:border-amber-500/40 hover:bg-amber-200 dark:hover:bg-amber-500/30 transition"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              {t('admin_panel')}
            </button>
          )}
        </nav>

        {/* Right: Balance, Language, Theme, Auth */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* User Wallet Balance Chip */}
          {user ? (
            <div
              onClick={() => onOpenWallet('deposit')}
              className="flex items-center gap-2 bg-gradient-to-r from-amber-100 via-yellow-50 to-emerald-100 dark:from-amber-500/20 dark:via-yellow-400/20 dark:to-emerald-500/20 border border-amber-400 dark:border-amber-400/50 hover:border-amber-500 px-3.5 py-1.5 rounded-2xl cursor-pointer shadow-md transition group"
            >
              <div className="w-6 h-6 rounded-full bg-amber-300/60 dark:bg-amber-500/30 flex items-center justify-center">
                <Wallet className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-left">
                <div className="text-[9px] uppercase font-black text-amber-900 dark:text-amber-400 leading-none">
                  Points
                </div>
                <div className="text-sm font-black text-slate-900 dark:text-white tracking-tight leading-none mt-0.5 font-mono">
                  ₹{Number(user.balance || 0).toLocaleString('en-IN')}
                </div>
              </div>
              <PlusCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 ml-0.5 animate-pulse" />
            </div>
          ) : (
            <button
              onClick={() => onOpenAuth('login')}
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-black shadow-lg shadow-amber-500/30 transition active:scale-95"
            >
              <User className="w-3.5 h-3.5" />
              {t('login')} / {t('register')}
            </button>
          )}

          {/* Notifications Bell */}
          <button
            onClick={onOpenNotifications}
            className="relative p-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-amber-100 dark:hover:bg-slate-800/80 transition"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifsCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            )}
            {unreadNotifsCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500" />
            )}
          </button>

          {/* Language Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="p-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-amber-100 dark:hover:bg-slate-800/80 transition flex items-center gap-1 text-xs font-bold"
              title="Change Language"
            >
              <Globe className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span className="hidden md:inline uppercase">{lang}</span>
            </button>

            {showLangMenu && (
              <div className="absolute right-0 mt-2 w-40 rounded-2xl bg-white dark:bg-[#131B2E] border border-amber-300 dark:border-amber-500/40 shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      setLang(l.code);
                      setShowLangMenu(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-left transition ${
                      lang === l.code
                        ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-400 font-bold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span>{l.native}</span>
                    <span className="text-[10px] text-slate-500 uppercase">{l.code}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme Toggle (Colorful Light vs Cyber Gold Dark) */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-amber-100 dark:hover:bg-slate-800/80 transition"
            title="Toggle Theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-purple-700" />}
          </button>

          {/* User Profile Avatar / Dropdown */}
          {user && (
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 via-purple-500 to-yellow-300 p-0.5 flex items-center justify-center font-bold text-black text-xs shadow-md shadow-amber-500/20"
              >
                <div className="w-full h-full bg-amber-50 dark:bg-[#1E293B] rounded-[10px] flex items-center justify-center text-amber-800 dark:text-amber-400 font-extrabold">
                  {user.name ? user.name[0].toUpperCase() : 'U'}
                </div>
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-[#131B2E] border border-amber-300 dark:border-amber-500/30 shadow-2xl p-2 z-50">
                  <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-700/60 mb-1">
                    <div className="text-xs font-black text-slate-900 dark:text-white">{user.name}</div>
                    <div className="text-[11px] text-amber-700 dark:text-amber-400 font-mono">+91 {user.mobile}</div>
                  </div>
                  <button
                    onClick={() => {
                      onOpenWallet('deposit');
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-800 transition"
                  >
                    <Wallet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    {t('deposit')} / {t('withdraw')}
                  </button>
                  <button
                    onClick={() => {
                      onOpenPassbook();
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-800 transition"
                  >
                    <History className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    {t('passbook')}
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => {
                        onOpenAdmin();
                        setShowProfileMenu(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-black text-amber-800 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-500/20 transition"
                    >
                      <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      {t('admin_panel')}
                    </button>
                  )}
                  <div className="border-t border-slate-200 dark:border-slate-700/60 my-1" />
                  <button
                    onClick={() => {
                      logout();
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition"
                  >
                    <LogOut className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    {t('logout')}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-amber-100 dark:hover:bg-slate-800 transition"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-amber-200 dark:border-slate-800 bg-white/95 dark:bg-[#070B14] px-4 py-4 space-y-2 animate-in slide-in-from-top-2">
          {!user && (
            <button
              onClick={() => {
                onOpenAuth('login');
                setMobileMenuOpen(false);
              }}
              className="w-full py-2.5 rounded-xl font-bold text-center bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-black text-sm shadow-md"
            >
              {t('login')} / {t('register')}
            </button>
          )}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              onClick={() => {
                onOpenPassbook();
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 dark:bg-slate-900 border border-amber-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-slate-200"
            >
              <History className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              {t('passbook')}
            </button>
            <button
              onClick={() => {
                onOpenCharts();
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 dark:bg-slate-900 border border-amber-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-slate-200"
            >
              <TrendingUp className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              {t('charts')}
            </button>
            <button
              onClick={() => {
                onOpenHowToPlay();
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 dark:bg-slate-900 border border-amber-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-slate-200"
            >
              <HelpCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              {t('how_to_play')}
            </button>
            {isAdmin && (
              <button
                onClick={() => {
                  onOpenAdmin();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 p-3 rounded-xl bg-amber-100 dark:bg-amber-500/20 border border-amber-400 dark:border-amber-500/40 text-xs font-black text-amber-900 dark:text-amber-300"
              >
                <ShieldCheck className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                {t('admin_panel')}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
