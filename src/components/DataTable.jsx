import React, { useMemo, useState } from 'react';
import { Search, ArrowUpDown, Inbox } from 'lucide-react';

export default function DataTable({
  title,
  subtitle,
  columns,
  data,
  rowKey = 'id',
  searchTerm = '',
  onSearchChange,
  searchPlaceholder = 'Search records...',
  filters = [],
  headerActions = null,
  emptyMessage = 'No matching records found.',
}) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data;
    const copy = [...data];
    copy.sort((a, b) => {
      const av = a[sortConfig.key];
      const bv = b[sortConfig.key];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortConfig.direction === 'asc' ? av - bv : bv - av;
      }
      return sortConfig.direction === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
    return copy;
  }, [data, sortConfig]);

  const handleSort = (key) => {
    if (!key) return;
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0B1528] shadow-xl shadow-slate-950/30">
      {/* Toolbar */}
      {(title || onSearchChange || filters.length > 0 || headerActions) && (
        <div className="flex flex-col gap-3 border-b border-slate-800/80 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            {title && <h2 className="font-display text-base font-bold text-white">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onSearchChange && (
              <div className="relative flex-1 sm:flex-initial">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full rounded-xl border border-slate-700/80 bg-[#071021] py-2 pr-3 pl-9 text-sm text-slate-200 placeholder-slate-500 transition outline-none focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20 sm:w-56"
                />
              </div>
            )}

            {filters.map((f, idx) => (
              <select
                key={idx}
                value={f.value}
                onChange={(e) => f.onChange(e.target.value)}
                aria-label={f.label}
                className="rounded-xl border border-slate-700/80 bg-[#071021] px-3 py-2 text-sm text-slate-200 transition outline-none focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20"
              >
                {f.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            ))}

            {headerActions}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800/80 bg-[#081123] text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              {columns.map((col) => (
                <th
                  key={col.key || col.header}
                  className={`px-4 py-3.5 whitespace-nowrap ${
                    col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''
                  }`}
                >
                  {col.sortKey ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col.sortKey)}
                      className="inline-flex items-center gap-1.5 transition hover:text-cyan-300"
                    >
                      <span>{col.header}</span>
                      <ArrowUpDown className="h-3 w-3 opacity-60" />
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {sortedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center">
                  <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                    <Inbox className="h-8 w-8 text-slate-600" />
                    <p className="text-sm font-medium">{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              sortedData.map((row, rowIndex) => (
                <tr
                  key={row[rowKey] ?? rowIndex}
                  className="transition-colors hover:bg-slate-800/35"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key || col.header}
                      className={`px-4 py-3.5 text-slate-200 ${
                        col.align === 'right'
                          ? 'text-right'
                          : col.align === 'center'
                            ? 'text-center'
                            : ''
                      } ${col.className || ''}`}
                    >
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
