import React, { useState } from 'react';
import { Save, RotateCcw, Building2, Coins, Activity, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Settings() {
  const { settings, updateSettings, resetDemoData } = useApp();
  const [form, setForm] = useState(settings);
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.ispName.trim()) errs.ispName = 'ISP organization name is required.';
    if (Number(form.exchangeRate) <= 0) errs.exchangeRate = 'Exchange rate must be greater than 0.';
    if (Number(form.autoSuspendDays) < 1) errs.autoSuspendDays = 'Must be at least 1 day.';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    updateSettings({
      ...form,
      exchangeRate: Number(form.exchangeRate),
      autoSuspendDays: Number(form.autoSuspendDays),
      billingCycleDay: Number(form.billingCycleDay),
      simulatedTelemetryIntervalSec: Number(form.simulatedTelemetryIntervalSec),
    });
  };

  const handleReset = () => {
    if (window.confirm('Reset all localStorage demo data back to factory defaults?')) {
      resetDemoData();
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ISP Identity */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0B1528] p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-slate-800 pb-3">
            <Building2 className="h-5 w-5 text-cyan-400" />
            <div>
              <h2 className="font-display text-base font-bold text-white">ISP Organization Profile</h2>
              <p className="text-xs text-slate-400">Branding and NOC contact information</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">ISP Name *</label>
              <input
                type="text"
                value={form.ispName}
                onChange={(e) => setForm({ ...form, ispName: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
              {errors.ispName && <p className="mt-1 text-xs text-rose-400">{errors.ispName}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">NOC Email</label>
              <input
                type="email"
                value={form.nocEmail}
                onChange={(e) => setForm({ ...form, nocEmail: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Support Hotline
              </label>
              <input
                type="text"
                value={form.supportPhone}
                onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Headquarters Address
              </label>
              <input
                type="text"
                value={form.headquarters}
                onChange={(e) => setForm({ ...form, headquarters: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>

        {/* Currency & Billing Defaults */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0B1528] p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-slate-800 pb-3">
            <Coins className="h-5 w-5 text-cyan-400" />
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Currency & Billing Defaults
              </h2>
              <p className="text-xs text-slate-400">
                Configure USD and Somali Shilling (SOS) display & exchange rate
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Default Currency
              </label>
              <select
                value={form.defaultCurrency}
                onChange={(e) => setForm({ ...form, defaultCurrency: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                <option value="USD">USD ($)</option>
                <option value="SOS">Somali Shilling (SOS)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                SOS per 1 USD *
              </label>
              <input
                type="number"
                min="1"
                value={form.exchangeRate}
                onChange={(e) => setForm({ ...form, exchangeRate: e.target.value })}
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
              {errors.exchangeRate && (
                <p className="mt-1 text-xs text-rose-400">{errors.exchangeRate}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Invoice Prefix
              </label>
              <input
                type="text"
                value={form.invoicePrefix}
                onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value })}
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Auto-Suspend Grace (Days)
              </label>
              <input
                type="number"
                min="1"
                value={form.autoSuspendDays}
                onChange={(e) => setForm({ ...form, autoSuspendDays: e.target.value })}
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>

        {/* Monitoring & Alerts */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0B1528] p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-slate-800 pb-3">
            <Activity className="h-5 w-5 text-cyan-400" />
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Telemetry & Alert Preferences
              </h2>
              <p className="text-xs text-slate-400">
                Simulated NOC polling interval and SMS notifications
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Simulated Poll Interval (Seconds)
              </label>
              <input
                type="number"
                min="2"
                max="60"
                value={form.simulatedTelemetryIntervalSec}
                onChange={(e) =>
                  setForm({ ...form, simulatedTelemetryIntervalSec: e.target.value })
                }
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex items-end">
              <label className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-700/80 bg-[#071021] px-4 py-2.5">
                <span className="text-sm text-slate-200">SMS Payment & Outage Alerts</span>
                <input
                  type="checkbox"
                  checked={Boolean(form.smsAlertsEnabled)}
                  onChange={(e) => setForm({ ...form, smsAlertsEnabled: e.target.checked })}
                  className="h-4 w-4 accent-cyan-400"
                />
              </label>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
            >
              <Save className="h-4 w-4" />
              Save Settings
            </button>
          </div>
        </div>
      </form>

      {/* Demo Data Reset */}
      <div className="flex flex-col gap-4 rounded-2xl border border-rose-500/25 bg-rose-500/5 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          <div>
            <h3 className="text-sm font-bold text-rose-200">Reset Local Demo Storage</h3>
            <p className="text-xs text-slate-400">
              Restore all customers, packages, invoices, payments, routers, and staff back to the initial Somali ISP dataset.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/25"
        >
          <RotateCcw className="h-4 w-4" />
          Reset Demo Data
        </button>
      </div>
    </div>
  );
}
