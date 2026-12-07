import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Package,
  FileText,
  CreditCard,
  Activity,
  Router,
  UserCog,
  BarChart3,
  Settings,
  Radio,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Customers', to: '/customers', icon: Users },
  { label: 'Packages', to: '/packages', icon: Package },
  { label: 'Billing', to: '/billing', icon: FileText },
  { label: 'Payments', to: '/payments', icon: CreditCard },
  { label: 'Network Monitoring', to: '/monitoring', icon: Activity },
  { label: 'Routers', to: '/routers', icon: Router },
  { label: 'Employees', to: '/employees', icon: UserCog },
  { label: 'Reports', to: '/reports', icon: BarChart3 },
  { label: 'Settings', to: '/settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }) {
  const { routers, settings } = useApp();
  const onlineRouters = routers.filter((r) => r.status === 'Online').length;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 flex h-screen w-64 flex-col border-r border-slate-800/80 bg-[#081020] transition-transform duration-200 ease-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950 shadow-lg shadow-cyan-500/20">
              <Radio className="h-5 w-5 stroke-[2.4]" />
            </div>
            <div>
              <span className="font-display block text-base font-bold tracking-tight text-white">
                NetManage
              </span>
              <span className="block text-[11px] font-medium tracking-wide text-cyan-400">
                SOMALIA ISP SUITE
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <div className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Core Operations
          </div>
          {NAV_ITEMS.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-cyan-500/12 text-cyan-300 shadow-xs ring-1 ring-cyan-500/25'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute top-2 bottom-2 left-0 w-1 rounded-r-full bg-cyan-400" />
                  )}
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                      isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-cyan-300'
                    }`}
                  />
                  <span className="truncate">{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom NOC Status Card */}
        <div className="border-t border-slate-800/80 p-3.5">
          <div className="rounded-xl border border-slate-800 bg-[#0B162C] p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">NOC Core Link</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400 ring-1 ring-emerald-500/20">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                Live Sim
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              {onlineRouters}/{routers.length} POP routers online
            </p>
            <p className="mt-0.5 truncate text-[11px] text-slate-500">
              {settings.ispName}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
