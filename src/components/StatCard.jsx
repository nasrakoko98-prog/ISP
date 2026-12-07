import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const ACCENT_MAP = {
  cyan: 'bg-cyan-500/12 text-cyan-400 ring-cyan-500/25',
  emerald: 'bg-emerald-500/12 text-emerald-400 ring-emerald-500/25',
  rose: 'bg-rose-500/12 text-rose-400 ring-rose-500/25',
  amber: 'bg-amber-500/12 text-amber-400 ring-amber-500/25',
  blue: 'bg-sky-500/12 text-sky-400 ring-sky-500/25',
  indigo: 'bg-indigo-500/12 text-indigo-400 ring-indigo-500/25',
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendDirection = 'up',
  accent = 'cyan',
}) {
  const iconStyle = ACCENT_MAP[accent] || ACCENT_MAP.cyan;

  return (
    <div className="group rounded-2xl border border-slate-800/90 bg-[#0B1528] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-500/35 hover:shadow-lg hover:shadow-cyan-950/40">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-slate-400 uppercase">{title}</p>
          <p className="font-display font-mono-data mt-2 truncate text-2xl font-bold text-white">
            {value}
          </p>
        </div>

        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${iconStyle}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-800/70 pt-3">
          <span className="truncate text-xs text-slate-400">{subtitle}</span>

          {trend && (
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                trendDirection === 'up'
                  ? 'bg-emerald-500/10 text-emerald-400'
                  : trendDirection === 'down'
                    ? 'bg-rose-500/10 text-rose-400'
                    : 'bg-slate-700/40 text-slate-300'
              }`}
            >
              {trendDirection === 'up' && <TrendingUp className="h-3 w-3" />}
              {trendDirection === 'down' && <TrendingDown className="h-3 w-3" />}
              {trend}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
