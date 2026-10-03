import React from 'react';
import { X, Award, Zap, ShieldCheck } from 'lucide-react';
import { useLang } from '../context/LanguageContext';

export default function HowToPlayModal({ onClose }) {
  const { t } = useLang();

  const rates = [
    { game: 'Single Digit', rate: '₹10 ➔ ₹95', mult: '9.5x', desc: 'Pick any single number between 0 and 9' },
    { game: 'Jodi Digit', rate: '₹10 ➔ ₹950', mult: '95x', desc: 'Pick a 2-digit number from 00 to 99' },
    { game: 'Single Pana', rate: '₹10 ➔ ₹1,400', mult: '140x', desc: '3 unique ascending digits (e.g. 123, 248)' },
    { game: 'Double Pana', rate: '₹10 ➔ ₹2,800', mult: '280x', desc: '2 same digits + 1 unique (e.g. 112, 688)' },
    { game: 'Triple Pana', rate: '₹10 ➔ ₹7,000', mult: '700x', desc: '3 same digits (e.g. 111, 777, 999)' },
    { game: 'Half Sangam', rate: '₹10 ➔ ₹10,000', mult: '1000x', desc: 'Open Pana + Close Digit or Open Digit + Close Pana' },
    { game: 'Full Sangam', rate: '₹10 ➔ ₹100,000', mult: '10000x', desc: 'Both Open Pana + Close Pana combination' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-xl rounded-3xl bg-white dark:bg-[#131B2E] border border-amber-400 dark:border-amber-500/40 shadow-2xl overflow-hidden my-auto animate-in zoom-in-95 flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-100 via-purple-100 to-emerald-100 dark:from-amber-600/30 dark:via-purple-950/40 dark:to-amber-600/30 p-4 sm:p-5 border-b border-amber-300 dark:border-amber-500/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-200 dark:bg-amber-500/20 border border-amber-400 dark:border-amber-500/40 flex items-center justify-center">
              <Award className="w-5 h-5 text-amber-800 dark:text-amber-400" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">FORTUNE RATES & RULES</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Official Payout Multipliers & Guaranteed Rates</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800/80 text-slate-700 dark:text-slate-400 hover:text-black dark:hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Rates Table */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-3 flex-1">
          <div className="rounded-2xl border border-amber-300 dark:border-amber-500/30 overflow-hidden shadow-md">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-amber-100 dark:bg-slate-950 text-amber-950 dark:text-amber-400 uppercase font-black text-[10px] border-b border-amber-300 dark:border-amber-500/30">
                  <th className="p-3">Game Type</th>
                  <th className="p-3">Payout Rate</th>
                  <th className="p-3 text-right">Multiplier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 bg-white dark:bg-slate-900/60">
                {rates.map((r, i) => (
                  <tr key={i} className="hover:bg-amber-50/60 dark:hover:bg-slate-800/40 transition">
                    <td className="p-3 font-bold text-slate-900 dark:text-white">
                      <div>{r.game}</div>
                      <div className="text-[10px] text-slate-500 font-normal">{r.desc}</div>
                    </td>
                    <td className="p-3 font-mono font-bold text-emerald-700 dark:text-emerald-400">{r.rate}</td>
                    <td className="p-3 text-right font-black text-amber-800 dark:text-amber-400">{r.mult}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 text-slate-800 dark:text-slate-300 text-xs space-y-1">
            <div className="font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400" /> Guaranteed 100% Genuine Payouts
            </div>
            <p>
              All bets are settled automatically with live DPBoss declarations. Winnings are instantly credited to your wallet.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
