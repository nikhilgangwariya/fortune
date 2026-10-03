import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { api } from '../services/api';
import confetti from 'canvas-confetti';
import {
  X,
  User,
  Phone,
  Lock,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Gift,
  KeyRound,
  ShieldCheck,
  Crown
} from 'lucide-react';

export default function AuthModal({ initialMode = 'login', onClose }) {
  const { login, register } = useAuth();
  const { t } = useLang();

  const [mode, setMode] = useState(initialMode); // 'login' | 'register' | 'forgot'
  
  // Login & Register Form State
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');

  // Forgot Password State
  const [forgotStep, setForgotStep] = useState(1); // 1: Send OTP, 2: Reset Password
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // UI States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await login(mobile, password);
        if (res.success) {
          onClose();
        } else {
          setError(res.message || 'Login failed. Please check credentials.');
        }
      } else if (mode === 'register') {
        const res = await register(name, mobile, password, referralCode);
        if (res.success) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
          setSuccess('Account created! ₹30 welcome bonus added to your wallet.');
          setTimeout(() => {
            onClose();
          }, 2000);
        } else {
          setError(res.message || 'Registration failed');
        }
      } else if (mode === 'forgot') {
        if (forgotStep === 1) {
          const res = await api.sendOtp(mobile);
          if (res.success) {
            setSuccess('A 6-digit OTP has been sent via SMS.');
            setForgotStep(2);
          } else {
            setError(res.message || 'Failed to send OTP');
          }
        } else {
          const res = await api.forgotPassword({ mobile, otp, newPassword });
          if (res.success) {
            setSuccess('Password reset successfully! You can now login.');
            setTimeout(() => {
              setMode('login');
              setForgotStep(1);
              setSuccess(null);
            }, 2000);
          } else {
            setError(res.message || 'Failed to reset password');
          }
        }
      }
    } catch (err) {
      setError(err.message || 'Network connection error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-[#131B2E] border border-amber-400 dark:border-amber-500/40 shadow-2xl overflow-hidden my-auto animate-in zoom-in-95">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-100 via-purple-100 to-emerald-100 dark:from-amber-600/30 dark:via-purple-950/40 dark:to-amber-600/30 p-5 border-b border-amber-300 dark:border-amber-500/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-200 dark:bg-amber-500/20 border border-amber-400 dark:border-amber-500/40 flex items-center justify-center">
              <Crown className="w-5 h-5 text-amber-800 dark:text-amber-400" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                {mode === 'login' ? 'Welcome to FORTUNE' : mode === 'register' ? 'Join FORTUNE' : 'Reset Password'}
              </h2>
              <p className="text-[11px] text-amber-800 dark:text-amber-400 font-semibold">Premier Gaming Network</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800/80 text-slate-700 dark:text-slate-400 hover:text-black dark:hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Welcome Bonus Banner */}
        {mode === 'register' && (
          <div className="mx-5 mt-4 p-3 rounded-2xl bg-gradient-to-r from-amber-100 via-yellow-100 to-purple-100 dark:from-amber-500/20 dark:via-yellow-500/30 dark:to-purple-500/20 border border-amber-300 dark:border-amber-500/40 flex items-center gap-3 shadow-inner">
            <div className="w-8 h-8 rounded-full bg-amber-300 dark:bg-amber-500/30 flex items-center justify-center flex-shrink-0">
              <Gift className="w-4 h-4 text-amber-900 dark:text-amber-300 animate-bounce" />
            </div>
            <div>
              <div className="text-xs font-black text-amber-950 dark:text-amber-300">₹30 FREE WELCOME BONUS</div>
              <div className="text-[11px] text-slate-700 dark:text-slate-300 font-medium">Instant credit directly to your wallet on sign up!</div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          {/* Mode Switcher Tabs */}
          {mode !== 'forgot' && (
            <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-amber-50 dark:bg-slate-950 border border-amber-200 dark:border-slate-800 text-xs font-bold">
              <button
                type="button"
                onClick={() => { setMode('login'); setError(null); }}
                className={`py-2 rounded-xl transition ${
                  mode === 'login'
                    ? 'bg-amber-500 text-black shadow-md shadow-amber-500/30 font-extrabold'
                    : 'text-slate-700 dark:text-slate-400 hover:text-black'
                }`}
              >
                {t('login')}
              </button>
              <button
                type="button"
                onClick={() => { setMode('register'); setError(null); }}
                className={`py-2 rounded-xl transition ${
                  mode === 'register'
                    ? 'bg-amber-500 text-black shadow-md shadow-amber-500/30 font-extrabold'
                    : 'text-slate-700 dark:text-slate-400 hover:text-black'
                }`}
              >
                {t('register')}
              </button>
            </div>
          )}

          {/* Name Field (Register only) */}
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-300 uppercase mb-1">Your Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-amber-500 text-slate-900 dark:text-white text-sm outline-none"
                />
              </div>
            </div>
          )}

          {/* Mobile Number Field */}
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-300 uppercase mb-1">Mobile Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="tel"
                required
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                placeholder="10-digit mobile number"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-amber-500 text-slate-900 dark:text-white font-mono text-sm outline-none"
              />
            </div>
          </div>

          {/* Password Field */}
          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-300 uppercase">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => { setMode('forgot'); setError(null); }}
                    className="text-[11px] text-amber-800 dark:text-amber-400 hover:underline font-bold"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-amber-500 text-slate-900 dark:text-white text-sm outline-none"
                />
              </div>
            </div>
          )}

          {/* Referral Code */}
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase mb-1">Referral Code (Optional)</label>
              <input
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                placeholder="Friend's Mobile / Referral Code"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-amber-500 text-slate-900 dark:text-amber-300 font-mono text-sm outline-none"
              />
            </div>
          )}

          {/* Forgot Password OTP */}
          {mode === 'forgot' && forgotStep === 2 && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-300 uppercase mb-1">Enter 6-Digit OTP</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-amber-500 text-slate-900 dark:text-amber-400 font-mono text-lg font-bold tracking-widest outline-none text-center"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-300 uppercase mb-1">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 6 chars)"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-amber-500 text-slate-900 dark:text-white text-sm outline-none"
                />
              </div>
            </>
          )}

          {error && (
            <div className="p-3 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl font-black text-sm bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black shadow-lg shadow-amber-500/30 disabled:opacity-50 transition active:scale-95 flex items-center justify-center gap-2"
          >
            {loading ? (
              <span>Please wait...</span>
            ) : mode === 'login' ? (
              <>
                <span>LOG IN TO ACCOUNT</span>
                <ArrowRight className="w-4 h-4" />
              </>
            ) : mode === 'register' ? (
              <>
                <span>CREATE ACCOUNT & CLAIM ₹30</span>
                <Sparkles className="w-4 h-4" />
              </>
            ) : forgotStep === 1 ? (
              <span>SEND OTP</span>
            ) : (
              <span>RESET PASSWORD</span>
            )}
          </button>

          {mode === 'forgot' && (
            <button
              type="button"
              onClick={() => { setMode('login'); setForgotStep(1); setError(null); }}
              className="w-full text-center text-xs text-slate-600 dark:text-slate-400 hover:text-black dark:hover:text-white font-bold"
            >
              Back to Login
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
