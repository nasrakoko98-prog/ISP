import React, { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, ArrowDown, ArrowUp, Calendar, Users, Search } from 'lucide-react';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/formatters';

const EMPTY_PKG = {
  name: '',
  downloadSpeed: 25,
  uploadSpeed: 10,
  priceUsd: 35,
  durationDays: 30,
  type: 'Residential',
  description: '',
};

export default function Packages() {
  const { packages, customers, settings, addPackage, updatePackage, deletePackage } = useApp();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState(null);
  const [form, setForm] = useState(EMPTY_PKG);
  const [errors, setErrors] = useState({});

  const subscriberCounts = useMemo(() => {
    const counts = {};
    customers.forEach((c) => {
      counts[c.packageId] = (counts[c.packageId] || 0) + 1;
    });
    return counts;
  }, [customers]);

  const filteredPackages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return packages.filter((p) => {
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q);
      const matchType = typeFilter === 'All' || p.type === typeFilter;
      return matchSearch && matchType;
    });
  }, [packages, search, typeFilter]);

  const openAdd = () => {
    setEditingPkg(null);
    setForm(EMPTY_PKG);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (pkg) => {
    setEditingPkg(pkg);
    setForm({
      name: pkg.name,
      downloadSpeed: pkg.downloadSpeed,
      uploadSpeed: pkg.uploadSpeed,
      priceUsd: pkg.priceUsd,
      durationDays: pkg.durationDays,
      type: pkg.type || 'Residential',
      description: pkg.description || '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Package name is required.';
    if (Number(form.downloadSpeed) <= 0) errs.downloadSpeed = 'Download speed must be > 0.';
    if (Number(form.uploadSpeed) <= 0) errs.uploadSpeed = 'Upload speed must be > 0.';
    if (Number(form.priceUsd) <= 0) errs.priceUsd = 'Monthly price must be > 0.';
    if (Number(form.durationDays) <= 0) errs.durationDays = 'Duration must be at least 1 day.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (editingPkg) {
      updatePackage(editingPkg.id, form);
    } else {
      addPackage(form);
    }
    setModalOpen(false);
  };

  const handleDelete = (pkg) => {
    if (window.confirm(`Delete internet package "${pkg.name}"?`)) {
      deletePackage(pkg.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Action & Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800/90 bg-[#0B1528] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search packages..."
              className="w-56 rounded-xl border border-slate-700/80 bg-[#071021] py-2 pr-3 pl-9 text-sm text-slate-200 placeholder-slate-500 outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#071021] p-1">
            {['All', 'Residential', 'Business', 'Enterprise'].map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTypeFilter(tier)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  typeFilter === tier
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          Create Package
        </button>
      </div>

      {/* Package Cards Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredPackages.map((pkg) => {
          const count = subscriberCounts[pkg.id] || 0;
          return (
            <div
              key={pkg.id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#0B1528] p-5 transition-all hover:-translate-y-0.5 hover:border-cyan-500/40 hover:shadow-xl hover:shadow-cyan-950/30"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono-data text-[11px] font-medium text-cyan-400">
                      {pkg.id}
                    </span>
                    <h3 className="font-display mt-0.5 text-lg font-bold text-white">
                      {pkg.name}
                    </h3>
                  </div>
                  <StatusBadge status={pkg.type || 'Residential'} showDot={false} />
                </div>

                <p className="mt-2 min-h-[36px] text-xs leading-relaxed text-slate-400">
                  {pkg.description || 'Dedicated fiber & wireless broadband profile.'}
                </p>

                {/* Price */}
                <div className="mt-4 flex items-baseline justify-between rounded-xl border border-slate-800/80 bg-[#071021] px-4 py-3">
                  <div>
                    <span className="font-display font-mono-data text-2xl font-bold text-white">
                      {formatCurrency(pkg.priceUsd, settings.defaultCurrency, settings.exchangeRate)}
                    </span>
                    <span className="ml-1.5 text-xs text-slate-400">/ {pkg.durationDays} days</span>
                  </div>
                  <span className="font-mono-data text-[11px] text-slate-500">
                    {settings.defaultCurrency === 'USD'
                      ? formatCurrency(pkg.priceUsd, 'SOS', settings.exchangeRate)
                      : formatCurrency(pkg.priceUsd, 'USD', settings.exchangeRate)}
                  </span>
                </div>

                {/* Speed Metrics */}
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border border-slate-800/60 bg-slate-900/40 p-2.5">
                    <div className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
                      <ArrowDown className="h-3 w-3 text-cyan-400" />
                      Download
                    </div>
                    <p className="font-mono-data mt-1 text-sm font-bold text-white">
                      {pkg.downloadSpeed} Mbps
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800/60 bg-slate-900/40 p-2.5">
                    <div className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
                      <ArrowUp className="h-3 w-3 text-sky-400" />
                      Upload
                    </div>
                    <p className="font-mono-data mt-1 text-sm font-bold text-white">
                      {pkg.uploadSpeed} Mbps
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800/60 bg-slate-900/40 p-2.5">
                    <div className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
                      <Calendar className="h-3 w-3 text-emerald-400" />
                      Cycle
                    </div>
                    <p className="font-mono-data mt-1 text-sm font-bold text-white">
                      {pkg.durationDays}d
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3.5">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <Users className="h-3.5 w-3.5 text-cyan-400" />
                  <strong className="font-mono-data text-slate-200">{count}</strong> subscribers
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(pkg)}
                    className="rounded-lg border border-slate-700/70 bg-slate-800/60 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-300"
                  >
                    <Pencil className="inline h-3.5 w-3.5 mr-1" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(pkg)}
                    className="rounded-lg border border-slate-700/70 bg-slate-800/60 p-1.5 text-slate-300 transition hover:border-rose-500/50 hover:text-rose-400"
                    title="Delete package"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingPkg ? `Edit Package (${editingPkg.name})` : 'Create Internet Package'}
        subtitle="Define throughput limits, pricing (USD base), and billing duration"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Package Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Family Fiber 25"
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
              {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Tier Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                <option value="Residential">Residential</option>
                <option value="Business">Business</option>
                <option value="Enterprise">Enterprise</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Download Speed (Mbps) *
              </label>
              <input
                type="number"
                min="1"
                value={form.downloadSpeed}
                onChange={(e) => setForm({ ...form, downloadSpeed: e.target.value })}
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
              {errors.downloadSpeed && (
                <p className="mt-1 text-xs text-rose-400">{errors.downloadSpeed}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Upload Speed (Mbps) *
              </label>
              <input
                type="number"
                min="1"
                value={form.uploadSpeed}
                onChange={(e) => setForm({ ...form, uploadSpeed: e.target.value })}
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
              {errors.uploadSpeed && (
                <p className="mt-1 text-xs text-rose-400">{errors.uploadSpeed}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Monthly Price (USD) *
              </label>
              <input
                type="number"
                min="1"
                step="0.5"
                value={form.priceUsd}
                onChange={(e) => setForm({ ...form, priceUsd: e.target.value })}
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
              <p className="font-mono-data mt-1 text-[11px] text-slate-500">
                ≈ {formatCurrency(form.priceUsd || 0, 'SOS', settings.exchangeRate)}
              </p>
              {errors.priceUsd && <p className="mt-1 text-xs text-rose-400">{errors.priceUsd}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Package Duration (Days) *
              </label>
              <input
                type="number"
                min="1"
                value={form.durationDays}
                onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
              {errors.durationDays && (
                <p className="mt-1 text-xs text-rose-400">{errors.durationDays}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="SLA details, contention ratio, or target customer segment..."
              className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2 text-sm font-semibold text-slate-950 hover:brightness-110"
            >
              {editingPkg ? 'Update Package' : 'Create Package'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
