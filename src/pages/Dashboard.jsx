import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  WifiOff,
  DollarSign,
  Package,
  Activity,
  Gauge,
  ArrowUpRight,
  CreditCard,
  Clock,
  Server,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { MONTHLY_REVENUE_SERIES } from '../data/mockData';
import { formatCurrency } from '../utils/formatters';

export default function Dashboard() {
  const { customers, packages, invoices, payments, routers, activities, settings } = useApp();

  const stats = useMemo(() => {
    const totalCustomers = customers.length;
    const activeSubscribers = customers.filter((c) => c.status === 'Active').length;
    const offlineCustomers = customers.filter((c) => c.status === 'Offline').length;
    const suspendedCustomers = customers.filter((c) => c.status === 'Suspended').length;

    const paidRevenueUsd = invoices
      .filter((inv) => inv.status === 'Paid')
      .reduce((sum, inv) => sum + Number(inv.amountUsd || 0), 0);

    const unpaidTotalUsd = invoices
      .filter((inv) => inv.status !== 'Paid')
      .reduce((sum, inv) => sum + Number(inv.amountUsd || 0), 0);

    const totalPackages = packages.length;

    const avgUptime =
      routers.length > 0
        ? (
            routers.reduce((sum, r) => sum + parseFloat(String(r.uptime).replace('%', '') || 0), 0) /
            routers.length
          ).toFixed(2)
        : '100.00';

    const totalBandwidthMbps = routers.reduce((sum, r) => sum + Number(r.bandwidthMbps || 0), 0);
    const totalCapacityMbps = routers.reduce((sum, r) => sum + Number(r.capacityMbps || 0), 0);
    const bandwidthGbps = (totalBandwidthMbps / 1000).toFixed(2);
    const capacityGbps = (totalCapacityMbps / 1000).toFixed(1);

    return {
      totalCustomers,
      activeSubscribers,
      offlineCustomers,
      suspendedCustomers,
      paidRevenueUsd,
      unpaidTotalUsd,
      totalPackages,
      avgUptime,
      bandwidthGbps,
      capacityGbps,
    };
  }, [customers, packages, invoices, routers]);

  const revenueChartData = useMemo(() => {
    const isSos = settings.defaultCurrency === 'SOS';
    const rate = settings.exchangeRate || 27500;
    return MONTHLY_REVENUE_SERIES.map((item, idx) => {
      const baseRevenue =
        idx === MONTHLY_REVENUE_SERIES.length - 1
          ? Math.max(item.revenueUsd, stats.paidRevenueUsd * 20)
          : item.revenueUsd;
      return {
        month: item.month,
        revenue: isSos ? Math.round(baseRevenue * rate) : baseRevenue,
        target: isSos ? Math.round(item.targetUsd * rate) : item.targetUsd,
        subscribers:
          idx === MONTHLY_REVENUE_SERIES.length - 1
            ? item.subscribers + stats.totalCustomers
            : item.subscribers,
      };
    });
  }, [settings.defaultCurrency, settings.exchangeRate, stats.paidRevenueUsd, stats.totalCustomers]);

  const customerLookup = useMemo(() => {
    const map = {};
    customers.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [customers]);

  const formatChartAxis = (val) => {
    if (settings.defaultCurrency === 'SOS') {
      return `${Math.round(val / 1000000)}M`;
    }
    return `$${Math.round(val / 1000)}k`;
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Customers"
          value={stats.totalCustomers}
          subtitle={`${stats.suspendedCustomers} suspended accounts`}
          icon={Users}
          trend="+8.4%"
          accent="cyan"
        />
        <StatCard
          title="Active Subscribers"
          value={stats.activeSubscribers}
          subtitle={`${
            stats.totalCustomers
              ? Math.round((stats.activeSubscribers / stats.totalCustomers) * 100)
              : 0
          }% online rate`}
          icon={UserCheck}
          trend="Healthy"
          accent="emerald"
        />
        <StatCard
          title="Offline Customers"
          value={stats.offlineCustomers}
          subtitle="Requires link or CPE check"
          icon={WifiOff}
          trend={stats.offlineCustomers > 0 ? 'Attention' : 'Clear'}
          trendDirection={stats.offlineCustomers > 0 ? 'down' : 'up'}
          accent="rose"
        />
        <StatCard
          title="Monthly Revenue"
          value={formatCurrency(stats.paidRevenueUsd, settings.defaultCurrency, settings.exchangeRate)}
          subtitle={`Pending: ${formatCurrency(
            stats.unpaidTotalUsd,
            settings.defaultCurrency,
            settings.exchangeRate
          )}`}
          icon={DollarSign}
          trend="+11.2%"
          accent="blue"
        />
      </div>

      {/* Secondary KPI Strip (3 cards) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          title="Total Internet Packages"
          value={stats.totalPackages}
          subtitle="Residential, Business & DIA tiers"
          icon={Package}
          accent="indigo"
        />
        <StatCard
          title="Network Uptime"
          value={`${stats.avgUptime}%`}
          subtitle={`${routers.filter((r) => r.status === 'Online').length} of ${routers.length} POP routers online`}
          icon={Activity}
          trend="SLA 99.5%"
          accent="emerald"
        />
        <StatCard
          title="Bandwidth Usage"
          value={`${stats.bandwidthGbps} Gbps`}
          subtitle={`Out of ${stats.capacityGbps} Gbps core capacity`}
          icon={Gauge}
          trend="Simulated"
          accent="cyan"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Revenue Analytics Chart */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0B1528] p-5 xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Revenue Analytics ({settings.defaultCurrency})
              </h2>
              <p className="text-xs text-slate-400">
                6-month recurring fiber & wireless revenue vs target
              </p>
            </div>
            <Link
              to="/reports"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-[#071021] px-3 py-1.5 text-xs font-medium text-cyan-300 transition hover:border-cyan-500/40"
            >
              Full Reports
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatChartAxis}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#071021',
                    borderColor: '#1e3a5f',
                    borderRadius: '12px',
                    color: '#f1f5f9',
                    fontSize: '12px',
                  }}
                  formatter={(value) =>
                    settings.defaultCurrency === 'SOS'
                      ? `${Number(value).toLocaleString()} SOS`
                      : `$${Number(value).toLocaleString()}`
                  }
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#22d3ee"
                  strokeWidth={2.5}
                  fill="url(#revGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="target"
                  name="Target"
                  stroke="#3b82f6"
                  strokeDasharray="4 4"
                  strokeWidth={1.8}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Customer Growth Chart */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0B1528] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-white">Customer Growth</h2>
              <p className="text-xs text-slate-400">Active network subscriber trend</p>
            </div>
            <Link
              to="/customers"
              className="text-xs font-medium text-cyan-400 hover:text-cyan-300"
            >
              Manage
            </Link>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueChartData} margin={{ top: 10, right: 6, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#071021',
                    borderColor: '#1e3a5f',
                    borderRadius: '12px',
                    color: '#f1f5f9',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="subscribers" name="Subscribers" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Network Status, Recent Transactions, Recent Activities */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Network Status Overview */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0B1528] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-cyan-400" />
              <h2 className="font-display text-base font-bold text-white">Network Status</h2>
            </div>
            <Link to="/monitoring" className="text-xs font-medium text-cyan-400 hover:text-cyan-300">
              Live NOC
            </Link>
          </div>

          <div className="space-y-3">
            {routers.map((router) => {
              const loadPct = router.capacityMbps
                ? Math.round((router.bandwidthMbps / router.capacityMbps) * 100)
                : 0;
              return (
                <div
                  key={router.id}
                  className="rounded-xl border border-slate-800/80 bg-[#071021] p-3 transition hover:border-slate-700"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-100">{router.name}</p>
                      <p className="font-mono-data text-[11px] text-slate-400">
                        {router.ipAddress} • {router.location}
                      </p>
                    </div>
                    <StatusBadge status={router.status} />
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all ${
                          loadPct > 75
                            ? 'bg-amber-400'
                            : router.status === 'Offline'
                              ? 'bg-rose-500'
                              : 'bg-cyan-400'
                        }`}
                        style={{ width: `${loadPct}%` }}
                      />
                    </div>
                    <span className="font-mono-data text-[11px] text-slate-400">
                      {router.bandwidthMbps} Mbps
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0B1528] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-cyan-400" />
              <h2 className="font-display text-base font-bold text-white">Recent Transactions</h2>
            </div>
            <Link to="/payments" className="text-xs font-medium text-cyan-400 hover:text-cyan-300">
              View All
            </Link>
          </div>

          <div className="space-y-2.5">
            {payments.slice(0, 5).map((pay) => {
              const cust = customerLookup[pay.customerId];
              return (
                <div
                  key={pay.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#071021] p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-100">
                      {cust?.fullName || pay.customerId}
                    </p>
                    <p className="text-xs text-slate-400">
                      {pay.method} • <span className="font-mono-data">{pay.date}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono-data text-sm font-semibold text-emerald-400">
                      {formatCurrency(
                        pay.amountUsd,
                        settings.defaultCurrency,
                        settings.exchangeRate
                      )}
                    </p>
                    <p className="font-mono-data text-[10px] text-slate-500">{pay.id}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Customer & NOC Activities */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0B1528] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-cyan-400" />
              <h2 className="font-display text-base font-bold text-white">Recent Activities</h2>
            </div>
            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-slate-400">
              Audit Log
            </span>
          </div>

          <div className="space-y-3">
            {activities.slice(0, 5).map((act) => (
              <div
                key={act.id}
                className="relative rounded-xl border border-slate-800/80 bg-[#071021] p-3 pl-4"
              >
                <span
                  className={`absolute top-3 bottom-3 left-0 w-1 rounded-r-full ${
                    act.type === 'alert'
                      ? 'bg-rose-400'
                      : act.type === 'payment'
                        ? 'bg-emerald-400'
                        : 'bg-cyan-400'
                  }`}
                />
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-100">{act.title}</p>
                  <span className="shrink-0 text-[11px] text-slate-500">{act.time}</span>
                </div>
                <p className="mt-1 text-xs text-slate-400">{act.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
