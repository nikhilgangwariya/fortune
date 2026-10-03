import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { api } from '../services/api';
import confetti from 'canvas-confetti';
import {
  X,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Coins,
  ArrowRight,
  Sparkles,
  Dice5,
  Crown
} from 'lucide-react';

const GAME_TYPES = [
  { id: 'Single', name: 'Single Digit', rate: '9.5x', hint: '0 to 9' },
  { id: 'Jodi', name: 'Jodi Digit', rate: '95x', hint: '00 to 99' },
  { id: 'SinglePana', name: 'Single Pana', rate: '140x', hint: '3 unique digits (e.g. 123)' },
  { id: 'DoublePana', name: 'Double Pana', rate: '280x', hint: '2 same digits (e.g. 112)' },
  { id: 'TriplePana', name: 'Triple Pana', rate: '700x', hint: '3 same digits (e.g. 777)' },
  { id: 'HalfSangamA', name: 'Half Sangam', rate: '1000x', hint: 'Open Digit + Close Pana' },
  { id: 'FullSangam', name: 'Full Sangam', rate: '10000x', hint: 'Open Pana + Close Pana' }
];

const QUICK_AMOUNTS = [10, 20, 50, 100, 200, 500, 1000];

export default function GamePlayModal({ market, onClose, onOpenWallet, onOpenAuth }) {
  const { user, refreshBalance } = useAuth();
  const { t } = useLang();

  const [selectedType, setSelectedType] = useState('Single');
  const [session, setSession] = useState('Open'); // 'Open' | 'Close'
  const [digitInput, setDigitInput] = useState('');
  const [amountInput, setAmountInput] = useState('10');
  const [cart, setCart] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  if (!market) return null;

  const currentTypeObj = GAME_TYPES.find((g) => g.id === selectedType) || GAME_TYPES[0];
  const isJodiOrSangam = selectedType === 'Jodi' || selectedType.includes('Sangam');

  const handleAddToCart = () => {
    setError(null);
    const d = digitInput.trim();
    const amt = parseInt(amountInput, 10);

    if (!d) {
      setError('Please enter a valid number/digit');
      return;
    }
    if (isNaN(amt) || amt < 10) {
      setError('Minimum bet amount is ₹10');
      return;
    }

    // Basic format validation
    if (selectedType === 'Single' && !/^\d{1}$/.test(d)) {
      setError('Single Digit must be exactly 1 digit (0-9)');
      return;
    }
    if (selectedType === 'Jodi' && !/^\d{2}$/.test(d)) {
      setError('Jodi Digit must be exactly 2 digits (00-99)');
      return;
    }
    if ((selectedType === 'SinglePana' || selectedType === 'DoublePana' || selectedType === 'TriplePana') && !/^\d{3}$/.test(d)) {
      setError('Pana must be exactly 3 digits');
      return;
    }

    // Add to cart
    setCart((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        gameName: market.gameName,
        betType: selectedType,
        digit: d,
        amount: amt,
        session: isJodiOrSangam ? 'Open' : session
      }
    ]);

    setDigitInput('');
  };

  const handleRemoveFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const totalCartStake = cart.reduce((acc, curr) => acc + curr.amount, 0);

  const handlePlaceBets = async () => {
    if (!user) {
      onOpenAuth('login');
      return;
    }

    if (cart.length === 0) {
      setError('Please add at least one bet to the cart');
      return;
    }

    if (user.balance < totalCartStake) {
      setError(`Insufficient balance! You need ₹${totalCartStake}, but have ₹${user.balance}. Please recharge.`);
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await api.placeBet({
        bets: cart
      });

      if (res.success) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
        setSuccessMsg(res.message || 'Bets placed successfully!');
        setCart([]);
        await refreshBalance();
        setTimeout(() => {
          setSuccessMsg(null);
        }, 3500);
      } else {
        setError(res.message || 'Failed to place bet');
      }
    } catch (err) {
      setError(err.message || 'Network connection error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-3xl bg-white dark:bg-[#131B2E] border border-amber-400 dark:border-amber-500/40 shadow-2xl overflow-hidden my-auto animate-in zoom-in-95">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-100 via-purple-100 to-emerald-100 dark:from-amber-600/30 dark:via-purple-950/40 dark:to-amber-600/30 p-4 sm:p-5 border-b border-amber-300 dark:border-amber-500/30 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{market.gameName}</span>
              <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-widest bg-amber-200 dark:bg-amber-500/20 text-amber-900 dark:text-amber-400 rounded-md border border-amber-400 dark:border-amber-500/40">
                FORTUNE BETTING
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-semibold">
              Open: <span className="text-amber-800 dark:text-amber-300 font-bold">{market.openTime}</span> | Close: <span className="text-amber-800 dark:text-amber-300 font-bold">{market.closeTime}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800/80 text-slate-700 dark:text-slate-400 hover:text-black dark:hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          
          {/* Game Type Horizontal Selector */}
          <div>
            <label className="block text-xs font-bold text-amber-900 dark:text-amber-400 uppercase tracking-wider mb-2">
              Select Game Type & Payout
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {GAME_TYPES.map((g) => (
                <button
                  key={g.id}
                  onClick={() => {
                    setSelectedType(g.id);
                    setDigitInput('');
                    setError(null);
                  }}
                  className={`p-2.5 rounded-2xl border text-left transition ${
                    selectedType === g.id
                      ? 'bg-gradient-to-br from-amber-100 to-purple-100 dark:from-amber-500/30 dark:to-purple-600/30 border-amber-400 shadow-md shadow-amber-500/20'
                      : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-amber-300'
                  }`}
                >
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">{g.name}</div>
                  <div className="text-[11px] font-black text-amber-800 dark:text-amber-400 mt-0.5">{g.rate}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Session Switcher (if applicable) */}
          {!isJodiOrSangam && (
            <div>
              <label className="block text-xs font-bold text-amber-900 dark:text-amber-400 uppercase tracking-wider mb-2">
                Select Session
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setSession('Open')}
                  className={`flex-1 py-2 rounded-xl font-black text-xs uppercase tracking-wider transition ${
                    session === 'Open'
                      ? 'bg-amber-500 text-black shadow-md shadow-amber-500/30'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {t('session_open')} ({market.openTime})
                </button>
                <button
                  onClick={() => setSession('Close')}
                  className={`flex-1 py-2 rounded-xl font-black text-xs uppercase tracking-wider transition ${
                    session === 'Close'
                      ? 'bg-amber-500 text-black shadow-md shadow-amber-500/30'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {t('session_close')} ({market.closeTime})
                </button>
              </div>
            </div>
          )}

          {/* Input Row (Number & Points) */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-6">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('enter_digit')} ({currentTypeObj.hint})
              </label>
              <input
                type="text"
                value={digitInput}
                onChange={(e) => setDigitInput(e.target.value)}
                placeholder={currentTypeObj.hint}
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 focus:border-amber-500 text-slate-900 dark:text-amber-300 font-mono text-base font-bold outline-none tracking-widest"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {t('enter_amount')} (Min ₹10)
              </label>
              <input
                type="number"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="10"
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 focus:border-amber-500 text-emerald-800 dark:text-emerald-400 font-mono text-base font-bold outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                onClick={handleAddToCart}
                className="w-full py-3 rounded-2xl font-black text-xs bg-amber-500 hover:bg-amber-400 text-black flex items-center justify-center gap-1 shadow-lg shadow-amber-500/20 active:scale-95 transition"
              >
                <Plus className="w-4 h-4" />
                <span>ADD</span>
              </button>
            </div>
          </div>

          {/* Quick Points Buttons */}
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase mr-1">Quick:</span>
            {QUICK_AMOUNTS.map((amt) => (
              <button
                key={amt}
                onClick={() => setAmountInput(amt.toString())}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition ${
                  amountInput === amt.toString()
                    ? 'bg-amber-400 text-black'
                    : 'bg-amber-100 dark:bg-slate-800 text-slate-900 dark:text-slate-300 hover:bg-amber-200'
                }`}
              >
                ₹{amt}
              </button>
            ))}
          </div>

          {/* Cart Section */}
          {cart.length > 0 && (
            <div className="rounded-2xl bg-amber-50/80 dark:bg-slate-950/60 border border-amber-300 dark:border-amber-500/30 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-amber-900 dark:text-amber-400 border-b border-amber-200 dark:border-slate-800 pb-2">
                <span>Selected Bets ({cart.length})</span>
                <span>Total Stake: ₹{totalCartStake}</span>
              </div>

              <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-900/90 text-xs text-slate-900 dark:text-slate-200 font-medium shadow-sm border border-slate-200 dark:border-slate-800"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-amber-800 dark:text-amber-300">{item.betType}</span>
                      <span className="bg-amber-100 dark:bg-slate-800 px-2 py-0.5 rounded font-mono font-bold text-slate-900 dark:text-white">
                        {item.digit}
                      </span>
                      <span className="text-[10px] text-slate-500">({item.session})</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">₹{item.amount}</span>
                      <button
                        onClick={() => handleRemoveFromCart(item.id)}
                        className="text-rose-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Feedback Messages */}
          {error && (
            <div className="p-3 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Action Bar */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400 font-bold uppercase">Points Available</div>
              <div className="text-sm font-black text-amber-900 dark:text-amber-400 font-mono">
                ₹{Number(user?.balance || 0).toLocaleString('en-IN')}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {user && user.balance < totalCartStake && (
                <button
                  onClick={() => onOpenWallet('deposit')}
                  className="px-3 py-2.5 rounded-xl font-bold text-xs bg-amber-100 hover:bg-amber-200 dark:bg-slate-800 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30"
                >
                  Recharge
                </button>
              )}
              <button
                onClick={handlePlaceBets}
                disabled={submitting || cart.length === 0}
                className="px-6 py-3 rounded-2xl font-black text-xs sm:text-sm bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black shadow-lg shadow-amber-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition active:scale-95 flex items-center gap-2"
              >
                {submitting ? (
                  <span>Placing Bets...</span>
                ) : (
                  <>
                    <span>CONFIRM & PLACE BETS</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
