import React from 'react';
import { Play, Clock, BarChart2, CheckCircle2, Flame } from 'lucide-react';
import { useLang } from '../context/LanguageContext';

export default function MarketCard({ market, onPlay, onViewChart }) {
  const { t } = useLang();
  const isRunning = market.status === 'Running';
  const openPana = market.openPana || '***';
  const jodi = market.closedDigit || market.jodi || '**';
  const closePana = market.closePana || '***';

  return (
    <div className="relative group rounded-3xl bg-gradient-to-b from-white via-amber-50/60 to-purple-50/50 dark:from-[#131B2E] dark:via-[#0E1626] dark:to-[#070B14] border border-amber-300/80 dark:border-amber-500/30 hover:border-amber-500 dark:hover:border-amber-400 shadow-lg hover:shadow-xl shadow-amber-500/10 dark:shadow-black/20 transition-all duration-300 p-4 sm:p-5 flex flex-col justify-between overflow-hidden">
      
      {/* Background Subtle Luxury Glow */}
      <div className="absolute -top-12 -right-12 w-28 h-28 bg-amber-400/20 dark:bg-amber-500/15 rounded-full blur-2xl group-hover:bg-amber-500/30 transition-all" />
      <div className="absolute -bottom-12 -left-12 w-28 h-28 bg-purple-400/15 dark:bg-purple-500/15 rounded-full blur-2xl" />

      <div>
        {/* Top Header: Market Name & Status Badge */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight leading-tight group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors">
              {market.gameName}
            </h3>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 mt-1 font-bold">
              <Clock className="w-3 h-3 text-amber-700 dark:text-amber-400" />
              <span>{market.openTime}</span>
              <span className="text-slate-400 dark:text-slate-600">-</span>
              <span>{market.closeTime}</span>
            </div>
          </div>

          {/* Status Badge */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm ${
              isRunning
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/40'
                : 'bg-rose-100 text-rose-800 border border-rose-300 dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/40'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-emerald-600 dark:bg-emerald-400 animate-pulse' : 'bg-rose-600 dark:bg-rose-400'}`} />
            <span>{isRunning ? t('running') : t('closed')}</span>
          </div>
        </div>

        {/* Center: 3D Result Display Box */}
        <div className="my-3 py-3 px-3 rounded-2xl bg-gradient-to-r from-amber-100/90 via-white to-purple-100/90 dark:bg-[#070B14]/90 dark:from-[#070B14] dark:to-[#070B14] border border-amber-300 dark:border-amber-500/30 flex items-center justify-center gap-2 text-center shadow-inner">
          <span className="font-mono text-base sm:text-lg font-black text-slate-900 dark:text-slate-300 tracking-wider">
            {openPana}
          </span>
          <span className="text-amber-700 dark:text-amber-400 font-black text-lg">-</span>
          <span className="font-mono text-lg sm:text-xl font-black text-amber-950 dark:text-amber-400 tracking-wider bg-amber-300/80 dark:bg-amber-500/20 px-3 py-0.5 rounded-xl border border-amber-400 dark:border-amber-500/40 shadow-sm">
            {jodi}
          </span>
          <span className="text-amber-700 dark:text-amber-400 font-black text-lg">-</span>
          <span className="font-mono text-base sm:text-lg font-black text-slate-900 dark:text-slate-300 tracking-wider">
            {closePana}
          </span>
        </div>
      </div>

      {/* Bottom Actions: Play Game & Chart Button */}
      <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-200 dark:border-slate-800/80">
        <button
          onClick={() => onViewChart && onViewChart(market.gameName)}
          className="p-2.5 rounded-2xl bg-purple-100 hover:bg-purple-200 dark:bg-slate-800/80 dark:hover:bg-slate-700 text-purple-900 dark:text-slate-300 hover:text-amber-800 dark:hover:text-amber-400 border border-purple-300/80 dark:border-slate-700/60 transition shadow-sm"
          title="View Panel Chart"
        >
          <BarChart2 className="w-4 h-4" />
        </button>

        <button
          onClick={() => onPlay(market)}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-black bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black shadow-lg shadow-amber-500/30 active:scale-95 transition-all"
        >
          <Play className="w-3.5 h-3.5 fill-black" />
          <span>{t('play_game')}</span>
        </button>
      </div>
    </div>
  );
}
