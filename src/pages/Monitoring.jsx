import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Cpu,
  HardDrive,
  Gauge,
  RefreshCw,
  Wifi,
  WifiOff,
  AlertTriangle,
  Info,
  Pause,
  Play,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { BANDWIDTH_24H_SERIES } from '../data/mockData';

export default function Monitoring() {
  const { routers, settings, simulateTelemetryTick } = useApp();
  const [autoSimulate, setAutoSimulate] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    if (!autoSimulate) return undefined;
    const intervalMs = Math.max(2, Number(settings.simulatedTelemetryIntervalSec) || 4) * 1000;
    const timer = setInterval(() => {
      simulateTelemetryTick();
    }, intervalMs);
    return () => clearInterval(timer);
  }, [autoSimulate, settings.simulatedTelemetryIntervalSec, simulateTelemetryTick]);

  const metrics = useMemo(() => {
    const online = routers.filter((r) => r.status === 'Online').length;
    const issues = routers.filter((r) => r.status !== 'Online').length;
    const totalBwMbps = routers.reduce((s, r) => s + Number(r.bandwidthMbps || 0), 0);
    const totalCapMbps = routers.reduce((s, r) => s + Number(r.capacityMbps || 0), 0);
    const activeNodes = routers.filter((r) => r.status !== 'Offline');
    const avgCpu =
      activeNodes.length > 0
        ? Math.round(activeNodes.reduce((s, r) => s + Number(r.cpuUsage || 0), 0) / activeNodes.length)
        : 0;
    const avgUptime =
      routers.length > 0
        ? (
            routers.reduce((s, r) => s + parseFloat(String(r.uptime).replace('%', '') || 0), 0) /
            routers.length
          ).toFixed(2)
        : '100.00';

    return {
      online,
      issues,
      totalBwGbps: (totalBwMbps / 1000).toFixed(2),
      totalCapGbps: (totalCapMbps / 1000).toFixed(1),
      avgCpu,
      avgUptime,
    };
  }, [routers]);

  const visibleRouters = useMemo(() => {
    if (statusFilter === 'All') return routers;
    return routers.filter((r) => r.status === statusFilter);
  }, [routers, statusFilter]);

  const barColor = (pct, status) => {
    if (status === 'Offline') return 'bg-slate-700';
    if (pct >= 80) return 'bg-rose-500';
    if (pct >= 65) return 'bg-amber-400';
    return 'bg-cyan-400';
  };

  return (
    <div className="space-y-6">
      {/* Simulated Telemetry Notice */}
      <div className="flex flex-col gap-3 rounded-2xl border border-cyan-500/30 bg-cyan-500/8 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" />
          <div>
            <p className="text-sm font-semibold text-cyan-200">
              Simulated Network Telemetry Active
            </p>
            <p className="text-xs text-slate-300">
              Displaying simulated POP router health, CPU, RAM, and bandwidth metrics. Connect MikroTik RouterOS API or SNMP v3 collector in production for live device polling.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoSimulate((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#071021] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-500/50"
          >
            {autoSimulate ? (
              <>
                <Pause className="h-3.5 w-3.5 text-amber-400" />
                Pause Sim
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-emerald-400" />
                Resume Sim
              </>
            )}
          </button>
          <button
            type="button"
            onClick={simulateTelemetryTick}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500/20 px-3 py-1.5 text-xs font-semibold text-cyan-300 ring-1 ring-cyan-500/30 transition hover:bg-cyan-500/30"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Poll Now
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Online POP Nodes"
          value={`${metrics.online} / ${routers.length}`}
          subtitle={`${metrics.issues} degraded or offline`}
          icon={Wifi}
          accent="emerald"
        />
        <StatCard
          title="Aggregate Throughput"
          value={`${metrics.totalBwGbps} Gbps`}
          subtitle={`Capacity: ${metrics.totalCapGbps} Gbps`}
          icon={Gauge}
          accent="cyan"
        />
        <StatCard
          title="Average Core CPU"
          value={`${metrics.avgCpu}%`}
          subtitle="Across active routing nodes"
          icon={Cpu}
          accent={metrics.avgCpu > 75 ? 'amber' : 'blue'}
        />
        <StatCard
          title="Average Uptime"
          value={`${metrics.avgUptime}%`}
          subtitle="30-day rolling availability"
          icon={Activity}
          accent="indigo"
        />
      </div>

      {/* 24h Bandwidth Chart */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0B1528] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              24-Hour Backbone Bandwidth Utilization (Simulated)
            </h2>
            <p className="text-xs text-slate-400">
              Aggregate ingress download vs egress upload traffic across Somalia POPs (Gbps)
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-cyan-300">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
              Download (Gbps)
            </span>
            <span className="flex items-center gap-1.5 text-sky-300">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
              Upload (Gbps)
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={BANDWIDTH_24H_SERIES} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="dlGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="ulGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} unit="G" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#071021',
                  borderColor: '#1e3a5f',
                  borderRadius: '12px',
                  color: '#f1f5f9',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="downloadGbps"
                name="Download (Gbps)"
                stroke="#22d3ee"
                strokeWidth={2.5}
                fill="url(#dlGrad)"
              />
              <Area
                type="monotone"
                dataKey="uploadGbps"
                name="Upload (Gbps)"
                stroke="#3b82f6"
                strokeWidth={2}
                fill="url(#ulGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Router Telemetry Cards */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-bold text-white">
            Network Device Health ({visibleRouters.length})
          </h2>
          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#0B1528] p-1">
            {['All', 'Online', 'Degraded', 'Offline'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                  statusFilter === st
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleRouters.map((router) => {
            const bwPct = router.capacityMbps
              ? Math.round((router.bandwidthMbps / router.capacityMbps) * 100)
              : 0;
            return (
              <div
                key={router.id}
                className={`rounded-2xl border bg-[#0B1528] p-5 transition ${
                  router.status === 'Offline'
                    ? 'border-rose-500/35'
                    : router.status === 'Degraded'
                      ? 'border-amber-500/35'
                      : 'border-slate-800/90 hover:border-cyan-500/35'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                        router.status === 'Offline'
                          ? 'bg-rose-500/15 text-rose-400'
                          : router.status === 'Degraded'
                            ? 'bg-amber-500/15 text-amber-400'
                            : 'bg-emerald-500/15 text-emerald-400'
                      }`}
                    >
                      {router.status === 'Offline' ? (
                        <WifiOff className="h-4 w-4" />
                      ) : router.status === 'Degraded' ? (
                        <AlertTriangle className="h-4 w-4" />
                      ) : (
                        <Wifi className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-bold text-white">{router.name}</h3>
                      <p className="font-mono-data text-xs text-cyan-400">{router.ipAddress}</p>
                    </div>
                  </div>
                  <StatusBadge status={router.status} />
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  {router.location} • {router.manufacturer} {router.model}
                </p>

                <div className="mt-4 space-y-3">
                  {/* CPU */}
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 text-slate-400">
                        <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                        CPU Utilization
                      </span>
                      <span className="font-mono-data font-semibold text-slate-200">
                        {router.cpuUsage}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor(
                          router.cpuUsage,
                          router.status
                        )}`}
                        style={{ width: `${router.cpuUsage}%` }}
                      />
                    </div>
                  </div>

                  {/* Memory */}
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 text-slate-400">
                        <HardDrive className="h-3.5 w-3.5 text-sky-400" />
                        Memory Usage
                      </span>
                      <span className="font-mono-data font-semibold text-slate-200">
                        {router.memoryUsage}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor(
                          router.memoryUsage,
                          router.status
                        )}`}
                        style={{ width: `${router.memoryUsage}%` }}
                      />
                    </div>
                  </div>

                  {/* Bandwidth */}
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 text-slate-400">
                        <Gauge className="h-3.5 w-3.5 text-emerald-400" />
                        Bandwidth Load
                      </span>
                      <span className="font-mono-data font-semibold text-slate-200">
                        {router.bandwidthMbps} / {router.capacityMbps} Mbps ({bwPct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor(
                          bwPct,
                          router.status
                        )}`}
                        style={{ width: `${bwPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-3 text-center">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase">Uptime</p>
                    <p className="font-mono-data text-xs font-semibold text-slate-200">
                      {router.uptime}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase">Sessions</p>
                    <p className="font-mono-data text-xs font-semibold text-slate-200">
                      {router.activeSessions}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase">Latency</p>
                    <p className="font-mono-data text-xs font-semibold text-slate-200">
                      {router.status === 'Offline' ? '—' : `${router.latencyMs} ms`}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
