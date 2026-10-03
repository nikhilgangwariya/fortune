import React from 'react';
import { Radio, Crown } from 'lucide-react';
import { useLang } from '../context/LanguageContext';

export default function LiveMarquee({ markets = [] }) {
  const { t } = useLang();
  const declaredMarkets = markets.filter(m => m.declared || (m.openPana && !m.openPana.includes('*'))).slice(0, 10);

  return (
    <div className="w-full bg-gradient-to-r from-amber-100 via-purple-100 to-rose-100 dark:from-amber-950/70 dark:via-purple-950/60 dark:to-slate-900 border-b border-amber-300 dark:border-amber-500/30 py-2 px-4 overflow-hidden shadow-inner">
      <div className="max-w-7xl mx-auto flex items-center gap-3">
        {/* Live Indicator Chip */}
        <div className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-500/15 dark:bg-rose-500/20 border border-rose-400 dark:border-rose-500/40 text-[10px] font-black tracking-widest text-rose-700 dark:text-rose-400 uppercase shadow-sm">
          <Radio className="w-3 h-3 animate-pulse text-rose-600 dark:text-rose-400" />
          <span>FORTUNE LIVE</span>
        </div>

        {/* Marquee Content */}
        <div className="relative flex-1 overflow-hidden whitespace-nowrap">
          <div className="inline-flex gap-8 animate-marquee items-center text-xs font-bold text-slate-800 dark:text-slate-300">
            {declaredMarkets.length > 0 ? (
              declaredMarkets.map((m, idx) => (
                <div key={idx} className="inline-flex items-center gap-2">
                  <span className="text-amber-900 dark:text-amber-400 font-extrabold">{m.gameName}</span>:
                  <span className="font-mono bg-white dark:bg-slate-900/90 px-2.5 py-0.5 rounded-lg text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40 shadow-sm font-bold">
                    {m.openPana || '***'} - {m.closedDigit || m.jodi || '**'} - {m.closePana || '***'}
                  </span>
                  <span className="text-slate-400 dark:text-slate-600">•</span>
                </div>
              ))
            ) : (
              <span className="text-amber-950 dark:text-amber-300/90 font-bold">
                👑 FORTUNE PREMIER MATKA • 100% Fastest DPBoss Live Results • 24x7 Automated Instant UPI Settlements • Minimum Points ₹50
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
