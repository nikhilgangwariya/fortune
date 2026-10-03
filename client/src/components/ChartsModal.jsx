import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useLang } from '../context/LanguageContext';
import { X, TrendingUp, Calendar, RefreshCw } from 'lucide-react';

const FEATURED_MARKETS = [
  'KALYAN',
  'MILAN DAY',
  'RAJDHANI DAY',
  'SRIDEVI',
  'TIME BAZAR',
  'MAIN BAZAR',
  'KALYAN NIGHT',
  'MILAN NIGHT'
];

export default function ChartsModal({ defaultMarket = 'KALYAN', onClose }) {
  const { t } = useLang();
  const [selectedMarket, setSelectedMarket] = useState(defaultMarket);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadChart(selectedMarket);
  }, [selectedMarket]);

  const loadChart = async (marketName) => {
    setLoading(true);
    try {
      const res = await api.getCharts(marketName);
      if (res.success) {
        setChartData(res);
      }
    } catch {}
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-3xl bg-white dark:bg-[#131B2E] border border-amber-400 dark:border-amber-500/40 shadow-2xl overflow-hidden my-auto animate-in zoom-in-95 flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-100 via-purple-100 to-emerald-100 dark:from-amber-600/30 dark:via-purple-950/40 dark:to-amber-600/30 p-4 sm:p-5 border-b border-amber-300 dark:border-amber-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-200 dark:bg-amber-500/20 border border-amber-400 dark:border-amber-500/40 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-amber-800 dark:text-amber-400" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">FORTUNE CHARTS & PANELS</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Historical result analysis & weekly charts</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800/80 text-slate-700 dark:text-slate-400 hover:text-black dark:hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Market Selector Chips */}
        <div className="p-3 bg-amber-50/70 dark:bg-slate-950/70 border-b border-amber-200 dark:border-slate-800 flex gap-2 overflow-x-auto">
          {FEATURED_MARKETS.map((m) => (
            <button
              key={m}
              onClick={() => setSelectedMarket(m)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                selectedMarket === m
                  ? 'bg-amber-500 text-black shadow-md font-extrabold'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-400 hover:text-black border border-slate-300 dark:border-slate-800'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Chart History Table */}
        <div className="p-4 overflow-y-auto flex-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-amber-600 dark:text-amber-400 gap-2">
              <RefreshCw className="w-6 h-6 animate-spin" />
              <span className="text-xs font-bold">Loading chart record...</span>
            </div>
          ) : (
            <div className="rounded-2xl border border-amber-300 dark:border-amber-500/30 overflow-hidden shadow-md">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-amber-100 dark:bg-slate-950 text-amber-950 dark:text-amber-400 uppercase font-black tracking-wider text-[10px] border-b border-amber-300 dark:border-amber-500/30">
                    <th className="p-3">Date / Day</th>
                    <th className="p-3 text-center">Open Pana</th>
                    <th className="p-3 text-center">Jodi</th>
                    <th className="p-3 text-center">Close Pana</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 bg-white dark:bg-slate-900/60">
                  {chartData?.history?.map((row, idx) => (
                    <tr key={idx} className="hover:bg-amber-50/60 dark:hover:bg-slate-800/40 transition">
                      <td className="p-3 font-semibold text-slate-900 dark:text-slate-300">
                        <div>{row.date}</div>
                        <div className="text-[10px] text-slate-500">{row.day}</div>
                      </td>
                      <td className="p-3 text-center font-mono font-bold text-slate-900 dark:text-slate-200">
                        {row.openPana}
                      </td>
                      <td className="p-3 text-center font-mono font-black text-amber-950 dark:text-amber-400 text-sm">
                        <span className="bg-amber-100 dark:bg-amber-500/10 px-2.5 py-0.5 rounded-lg border border-amber-300 dark:border-amber-500/30">
                          {row.jodi}
                        </span>
                      </td>
                      <td className="p-3 text-center font-mono font-bold text-slate-900 dark:text-slate-200">
                        {row.closePana}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
