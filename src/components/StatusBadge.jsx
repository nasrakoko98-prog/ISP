import React from 'react';

const STATUS_STYLES = {
  Active: 'bg-emerald-500/12 text-emerald-400 ring-emerald-500/25',
  Online: 'bg-emerald-500/12 text-emerald-400 ring-emerald-500/25',
  Paid: 'bg-emerald-500/12 text-emerald-400 ring-emerald-500/25',
  Completed: 'bg-emerald-500/12 text-emerald-400 ring-emerald-500/25',
  Offline: 'bg-rose-500/12 text-rose-400 ring-rose-500/25',
  Overdue: 'bg-rose-500/12 text-rose-400 ring-rose-500/25',
  Inactive: 'bg-slate-600/20 text-slate-400 ring-slate-500/25',
  Suspended: 'bg-amber-500/12 text-amber-400 ring-amber-500/25',
  Unpaid: 'bg-amber-500/12 text-amber-400 ring-amber-500/25',
  Pending: 'bg-amber-500/12 text-amber-400 ring-amber-500/25',
  Degraded: 'bg-amber-500/12 text-amber-400 ring-amber-500/25',
  Residential: 'bg-cyan-500/12 text-cyan-300 ring-cyan-500/25',
  Business: 'bg-sky-500/12 text-sky-300 ring-sky-500/25',
  Enterprise: 'bg-indigo-500/12 text-indigo-300 ring-indigo-500/25',
};

const DOT_COLORS = {
  Active: 'bg-emerald-400',
  Online: 'bg-emerald-400',
  Paid: 'bg-emerald-400',
  Completed: 'bg-emerald-400',
  Offline: 'bg-rose-400',
  Overdue: 'bg-rose-400',
  Suspended: 'bg-amber-400',
  Unpaid: 'bg-amber-400',
  Pending: 'bg-amber-400',
  Degraded: 'bg-amber-400',
};

export default function StatusBadge({ status, showDot = true }) {
  const style = STATUS_STYLES[status] || 'bg-slate-700/40 text-slate-300 ring-slate-600/30';
  const dot = DOT_COLORS[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${style}`}
    >
      {showDot && dot && <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />}
      {status}
    </span>
  );
}
