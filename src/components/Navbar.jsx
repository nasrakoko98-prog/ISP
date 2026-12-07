import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  ArrowLeftRight,
  ShieldCheck,
  Radio,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const PAGE_TITLES = {
  '/': { title: 'Operations Overview', subtitle: 'Real-time subscriber, billing & backbone summary' },
  '/customers': { title: 'Customers Management', subtitle: 'Manage fiber & wireless subscribers across Somalia' },
  '/packages': { title: 'Internet Packages', subtitle: 'Configure bandwidth tiers, pricing, and durations' },
  '/billing': { title: 'Billing & Invoices', subtitle: 'Issue monthly invoices and track overdue accounts' },
  '/payments': { title: 'Payments & Mobile Money', subtitle: 'EVC Plus, Zaad, eDahab, and bank settlements' },
  '/monitoring': { title: 'Network Monitoring', subtitle: 'Simulated NOC telemetry — CPU, RAM & bandwidth utilization' },
  '/routers': { title: 'Router Management', subtitle: 'POP edge routers, MikroTik/Cisco inventory & status' },
  '/employees': { title: 'Employees & Access', subtitle: 'Staff roles, departments, and module permissions' },
  '/reports': { title: 'Analytics & Reports', subtitle: 'Revenue, subscriber growth, package & NOC performance' },
  '/settings': { title: 'System Settings', subtitle: 'ISP profile, USD/SOS exchange rate & billing defaults' },
};

export default function Navbar({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { settings, toggleCurrency, activities, globalSearch, setGlobalSearch, routers } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);

  const meta = PAGE_TITLES[location.pathname] || PAGE_TITLES['/'];
  const offlineCount = routers.filter((r) => r.status === 'Offline' || r.status === 'Degraded').length;

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && globalSearch.trim() && location.pathname === '/') {
      navigate('/customers');
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-800/80 bg-[#081020]/90 px-4 backdrop-blur-md sm:px-6">
      {/* Left: Hamburger & Page Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-xl border border-slate-800 bg-slate-900/70 p-2 text-slate-300 transition hover:border-cyan-500/40 hover:text-cyan-300 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="font-display truncate text-base font-bold text-white sm:text-lg">
            {meta.title}
          </h1>
          <p className="hidden truncate text-xs text-slate-400 sm:block">
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* Right: Search, Currency Toggle, Alerts, Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Global Search */}
        <div className="relative hidden md:block">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Quick search..."
            className="w-48 rounded-xl border border-slate-800 bg-[#0B162C] py-1.5 pr-3 pl-9 text-sm text-slate-200 placeholder-slate-500 transition outline-none focus:w-64 focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20"
          />
        </div>

        {/* Currency Switcher (USD <-> SOS) */}
        <button
          type="button"
          onClick={toggleCurrency}
          title={`Switch currency display (1 USD = ${settings.exchangeRate.toLocaleString()} SOS)`}
          className="flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          <span className="font-mono-data">{settings.defaultCurrency}</span>
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotifications((prev) => !prev)}
            className="relative rounded-xl border border-slate-800 bg-[#0B162C] p-2 text-slate-300 transition hover:border-cyan-500/40 hover:text-cyan-300"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {offlineCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                {offlineCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setShowNotifications(false)}
              />
              <div className="absolute right-0 z-40 mt-2 w-80 rounded-2xl border border-slate-800 bg-[#0B162C] p-3 shadow-2xl shadow-slate-950/80">
                <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
                    Recent NOC & Billing Alerts
                  </span>
                  <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-medium text-cyan-300">
                    {activities.length} logs
                  </span>
                </div>
                <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                  {activities.slice(0, 5).map((act) => (
                    <div
                      key={act.id}
                      className="rounded-xl border border-slate-800/80 bg-[#071021] p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-200">{act.title}</span>
                        <span className="shrink-0 text-[10px] text-slate-500">{act.time}</span>
                      </div>
                      <p className="mt-1 text-slate-400">{act.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Admin Profile */}
        <div className="hidden items-center gap-2.5 rounded-xl border border-slate-800 bg-[#0B162C] py-1 pr-3 pl-1.5 sm:flex">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-cyan-300 ring-1 ring-cyan-500/30">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <div className="text-xs font-semibold text-slate-200">NOC Admin</div>
            <div className="flex items-center gap-1 text-[10px] text-slate-400">
              <Radio className="h-2.5 w-2.5 text-emerald-400" />
              Mogadishu HQ
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
