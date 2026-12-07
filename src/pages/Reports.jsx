import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Download,
  DollarSign,
  Users,
  Package,
  Activity,
  CreditCard,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import StatCard from '../components/StatCard';
import { useApp } from '../context/AppContext';
import { MONTHLY_REVENUE_SERIES } from '../data/mockData';
import { formatCurrency } from '../utils/formatters';

const PIE_COLORS = ['#22d3ee', '#3b82f6', '#10b981', '#f59e0b', '#818cf8', '#f43f5e'];

export default function Reports() {
  const { customers, packages, invoices, payments, routers, settings, addToast } = useApp();
  const [activeTab, setActiveTab] = useState('revenue');

  const summary = useMemo(() => {
    const collectedUsd = payments.reduce((s, p) => s + Number(p.amountUsd || 0), 0);
    const activeCustomers = customers.filter((c) => c.status === 'Active').length;
    const avgArpu = activeCustomers > 0 ? Math.round(collectedUsd / activeCustomers) : 0;
    const avgUptime =
      routers.length > 0
        ? (
            routers.reduce((s, r) => s + parseFloat(String(r.uptime).replace('%', '') || 0), 0) /
            routers.length
          ).toFixed(2)
        : '100.00';

    return { collectedUsd, activeCustomers, avgArpu, avgUptime };
  }, [payments, customers, routers]);

  const packageStats = useMemo(() => {
    return packages.map((pkg) => {
      const subs = customers.filter((c) => c.packageId === pkg.id);
      const mrrUsd = subs.length * Number(pkg.priceUsd || 0);
      return {
        name: pkg.name,
        subscribers: subs.length,
        mrrUsd,
        speed: `${pkg.downloadSpeed}/${pkg.uploadSpeed} Mbps`,
      };
    });
  }, [packages, customers]);

  const cityDistribution = useMemo(() => {
    const counts = {};
    customers.forEach((c) => {
      const city = c.city || 'Mogadishu';
      counts[city] = (counts[city] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [customers]);

  const paymentMethodBreakdown = useMemo(() => {
    const map = {};
    payments.forEach((p) => {
      map[p.method] = (map[p.method] || 0) + Number(p.amountUsd || 0);
    });
    return Object.entries(map).map(([method, totalUsd]) => ({
      method,
      value:
        settings.defaultCurrency === 'SOS'
          ? Math.round(totalUsd * settings.exchangeRate)
          : totalUsd,
      totalUsd,
    }));
  }, [payments, settings.defaultCurrency, settings.exchangeRate]);

  const routerPerfData = useMemo(() => {
    return routers.map((r) => ({
      name: r.name.replace(/^([A-Z]+-)/, ''),
      cpu: r.cpuUsage,
      memory: r.memoryUsage,
      sessions: r.activeSessions,
    }));
  }, [routers]);

  const handleExportCsv = () => {
    const rows = [
      ['Report Type', activeTab.toUpperCase()],
      ['Generated', new Date().toISOString()],
      ['Currency', settings.defaultCurrency],
      [],
      ['Package', 'Subscribers', 'MRR (USD)', 'Speed'],
      ...packageStats.map((p) => [p.name, p.subscribers, p.mrrUsd, p.speed]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `netmanage-${activeTab}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Report Exported', `Downloaded netmanage-${activeTab}-report.csv`);
  };

  const tabs = [
    { id: 'revenue', label: 'Monthly Revenue', icon: DollarSign },
    { id: 'customers', label: 'Customer Reports', icon: Users },
    { id: 'packages', label: 'Package Stats', icon: Package },
    { id: 'payments', label: 'Payment Reports', icon: CreditCard },
    { id: 'network', label: 'Network Performance', icon: Activity },
  ];

  return (
    <div className="space-y-6">
      {/* Top KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Recorded Collections"
          value={formatCurrency(summary.collectedUsd, settings.defaultCurrency, settings.exchangeRate)}
          subtitle={`${invoices.filter((i) => i.status === 'Paid').length} paid invoices`}
          icon={DollarSign}
          accent="emerald"
        />
        <StatCard
          title="Average ARPU"
          value={formatCurrency(summary.avgArpu, settings.defaultCurrency, settings.exchangeRate)}
          subtitle="Per active subscriber"
          icon={BarChart3}
          accent="cyan"
        />
        <StatCard
          title="Active Subscribers"
          value={summary.activeCustomers}
          subtitle={`${customers.length} total accounts`}
          icon={Users}
          accent="blue"
        />
        <StatCard
          title="Mean POP Uptime"
          value={`${summary.avgUptime}%`}
          subtitle={`${routers.length} managed routers`}
          icon={Activity}
          accent="indigo"
        />
      </div>

      {/* Report Selector & Export */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800/90 bg-[#0B1528] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === id
                  ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/35'
                  : 'bg-[#071021] text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      {/* Report Views */}
      {activeTab === 'revenue' && (
        <div className="rounded-2xl border border-slate-800/90 bg-[#0B1528] p-5">
          <h2 className="font-display text-base font-bold text-white">
            Monthly Revenue Performance ({settings.defaultCurrency})
          </h2>
          <p className="mb-4 text-xs text-slate-400">
            Actual monthly collections vs projected ISP revenue targets
          </p>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={MONTHLY_REVENUE_SERIES.map((m) => ({
                  month: m.month,
                  actual:
                    settings.defaultCurrency === 'SOS'
                      ? m.revenueUsd * settings.exchangeRate
                      : m.revenueUsd,
                  target:
                    settings.defaultCurrency === 'SOS'
                      ? m.targetUsd * settings.exchangeRate
                      : m.targetUsd,
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis
                  stroke="#64748b"
                  fontSize={12}
                  tickFormatter={(v) =>
                    settings.defaultCurrency === 'SOS'
                      ? `${Math.round(v / 1000000)}M`
                      : `$${Math.round(v / 1000)}k`
                  }
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#071021',
                    borderColor: '#1e3a5f',
                    borderRadius: '12px',
                    color: '#f1f5f9',
                  }}
                />
                <Legend />
                <Bar dataKey="actual" name="Actual Revenue" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                <Bar dataKey="target" name="Target" fill="#334155" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'customers' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-800/90 bg-[#0B1528] p-5">
            <h2 className="font-display text-base font-bold text-white">Subscribers by City</h2>
            <p className="mb-4 text-xs text-slate-400">Regional customer footprint across Somalia</p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={cityDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={4}
                  >
                    {cityDistribution.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#071021',
                      borderColor: '#1e3a5f',
                      borderRadius: '12px',
                      color: '#f1f5f9',
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-[#0B1528] p-5">
            <h2 className="font-display text-base font-bold text-white">City Breakdown</h2>
            <p className="mb-4 text-xs text-slate-400">Live counts from subscriber registry</p>
            <div className="space-y-3">
              {cityDistribution.map((c, idx) => (
                <div
                  key={c.name}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#071021] px-4 py-3"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    <span className="font-medium text-slate-200">{c.name}</span>
                  </div>
                  <span className="font-mono-data text-sm font-bold text-cyan-300">
                    {c.value} subscribers
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'packages' && (
        <div className="rounded-2xl border border-slate-800/90 bg-[#0B1528] p-5">
          <h2 className="font-display text-base font-bold text-white">Package Adoption & MRR</h2>
          <p className="mb-4 text-xs text-slate-400">
            Active subscriber count and monthly recurring revenue per internet tier
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs text-slate-400 uppercase">
                  <th className="py-3 pr-4">Package</th>
                  <th className="py-3 pr-4">Speed Profile</th>
                  <th className="py-3 pr-4">Subscribers</th>
                  <th className="py-3 text-right">Monthly Recurring Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {packageStats.map((pkg) => (
                  <tr key={pkg.name}>
                    <td className="py-3.5 pr-4 font-semibold text-white">{pkg.name}</td>
                    <td className="font-mono-data py-3.5 pr-4 text-cyan-400">{pkg.speed}</td>
                    <td className="font-mono-data py-3.5 pr-4 text-slate-200">{pkg.subscribers}</td>
                    <td className="font-mono-data py-3.5 text-right font-semibold text-emerald-400">
                      {formatCurrency(pkg.mrrUsd, settings.defaultCurrency, settings.exchangeRate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="rounded-2xl border border-slate-800/90 bg-[#0B1528] p-5">
          <h2 className="font-display text-base font-bold text-white">
            Payment Channel Distribution ({settings.defaultCurrency})
          </h2>
          <p className="mb-4 text-xs text-slate-400">
            Mobile money (EVC Plus, Zaad, eDahab) vs bank settlement totals
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={paymentMethodBreakdown} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis type="number" stroke="#64748b" fontSize={12} />
                <YAxis dataKey="method" type="category" stroke="#cbd5e1" fontSize={12} width={130} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#071021',
                    borderColor: '#1e3a5f',
                    borderRadius: '12px',
                    color: '#f1f5f9',
                  }}
                />
                <Bar dataKey="value" name="Collected" fill="#10b981" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'network' && (
        <div className="rounded-2xl border border-slate-800/90 bg-[#0B1528] p-5">
          <h2 className="font-display text-base font-bold text-white">
            Router Resource Load (Simulated)
          </h2>
          <p className="mb-4 text-xs text-slate-400">
            CPU % and memory % utilization across POP routers
          </p>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={routerPerfData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={12} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#071021',
                    borderColor: '#1e3a5f',
                    borderRadius: '12px',
                    color: '#f1f5f9',
                  }}
                />
                <Legend />
                <Bar dataKey="cpu" name="CPU %" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                <Bar dataKey="memory" name="Memory %" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
