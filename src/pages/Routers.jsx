import React, { useMemo, useState } from 'react';
import { Router, Plus, Pencil, Trash2, MapPin, Clock, Cpu } from 'lucide-react';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { useApp } from '../context/AppContext';

const EMPTY_ROUTER = {
  name: '',
  ipAddress: '',
  location: '',
  manufacturer: 'MikroTik',
  model: 'CCR2116-12G-4S+',
  status: 'Online',
  capacityMbps: 2500,
};

export default function Routers() {
  const { routers, addRouter, updateRouter, deleteRouter } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [vendorFilter, setVendorFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRouter, setEditingRouter] = useState(null);
  const [form, setForm] = useState(EMPTY_ROUTER);
  const [errors, setErrors] = useState({});

  const filteredRouters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return routers.filter((r) => {
      const matchSearch =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.ipAddress.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.manufacturer.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || r.status === statusFilter;
      const matchVendor = vendorFilter === 'All' || r.manufacturer === vendorFilter;
      return matchSearch && matchStatus && matchVendor;
    });
  }, [routers, search, statusFilter, vendorFilter]);

  const openAdd = () => {
    setEditingRouter(null);
    setForm(EMPTY_ROUTER);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (router) => {
    setEditingRouter(router);
    setForm({
      name: router.name,
      ipAddress: router.ipAddress,
      location: router.location,
      manufacturer: router.manufacturer,
      model: router.model || '',
      status: router.status,
      capacityMbps: router.capacityMbps || 2500,
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Router name is required.';
    if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(form.ipAddress.trim())) {
      errs.ipAddress = 'Enter a valid IPv4 address (e.g. 102.215.40.1).';
    }
    if (!form.location.trim()) errs.location = 'Location / POP site is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (editingRouter) {
      updateRouter(editingRouter.id, form);
    } else {
      addRouter(form);
    }
    setModalOpen(false);
  };

  const columns = [
    {
      header: 'Router Name',
      sortKey: 'name',
      render: (row) => (
        <div>
          <p className="font-semibold text-white">{row.name}</p>
          <p className="font-mono-data text-xs text-slate-400">
            {row.id} • {row.model || 'Core Router'}
          </p>
        </div>
      ),
    },
    {
      header: 'IP Address',
      sortKey: 'ipAddress',
      render: (row) => (
        <span className="font-mono-data rounded-lg border border-slate-700/80 bg-[#071021] px-2.5 py-1 text-xs font-medium text-cyan-300">
          {row.ipAddress}
        </span>
      ),
    },
    {
      header: 'Location',
      sortKey: 'location',
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 text-slate-200">
          <MapPin className="h-3.5 w-3.5 text-cyan-400" />
          {row.location}
        </span>
      ),
    },
    {
      header: 'Manufacturer',
      sortKey: 'manufacturer',
      render: (row) => <span className="font-medium text-slate-200">{row.manufacturer}</span>,
    },
    {
      header: 'Status',
      sortKey: 'status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Last Connection',
      sortKey: 'lastConnection',
      render: (row) => (
        <span className="font-mono-data inline-flex items-center gap-1.5 text-xs text-slate-400">
          <Clock className="h-3.5 w-3.5 text-slate-500" />
          {row.lastConnection}
        </span>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="rounded-lg border border-slate-700/70 bg-slate-800/50 p-1.5 text-slate-300 transition hover:border-cyan-500/50 hover:text-cyan-300"
            title="Edit router"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Remove router ${row.name}?`)) deleteRouter(row.id);
            }}
            className="rounded-lg border border-slate-700/70 bg-slate-800/50 p-1.5 text-slate-300 transition hover:border-rose-500/50 hover:text-rose-400"
            title="Delete router"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  const onlineCount = routers.filter((r) => r.status === 'Online').length;
  const degradedCount = routers.filter((r) => r.status === 'Degraded').length;
  const offlineCount = routers.filter((r) => r.status === 'Offline').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Online Routers"
          value={onlineCount}
          subtitle="Healthy BGP / PPPoE POPs"
          icon={Router}
          accent="emerald"
        />
        <StatCard
          title="Degraded Load"
          value={degradedCount}
          subtitle="High CPU or link congestion"
          icon={Cpu}
          accent="amber"
        />
        <StatCard
          title="Offline Nodes"
          value={offlineCount}
          subtitle="Unreachable via management IP"
          icon={Router}
          accent="rose"
        />
      </div>

      <DataTable
        title="Network Routers Inventory"
        subtitle="Core & distribution POP routers ready for RouterOS / SNMP API binding"
        columns={columns}
        data={filteredRouters}
        searchTerm={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search router, IP, POP location..."
        filters={[
          {
            label: 'Status filter',
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: 'All', label: 'All Statuses' },
              { value: 'Online', label: 'Online' },
              { value: 'Degraded', label: 'Degraded' },
              { value: 'Offline', label: 'Offline' },
            ],
          },
          {
            label: 'Manufacturer filter',
            value: vendorFilter,
            onChange: setVendorFilter,
            options: [
              { value: 'All', label: 'All Vendors' },
              { value: 'MikroTik', label: 'MikroTik' },
              { value: 'Cisco', label: 'Cisco' },
              { value: 'Huawei', label: 'Huawei' },
              { value: 'Ubiquiti', label: 'Ubiquiti' },
            ],
          },
        ]}
        headerActions={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            Add Router
          </button>
        }
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingRouter ? `Edit Router (${editingRouter.name})` : 'Register Network Router'}
        subtitle="Configure management IP, POP location, and hardware vendor"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Router Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. MOG-HODAN-POP03"
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
              {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Management IP *
              </label>
              <input
                type="text"
                value={form.ipAddress}
                onChange={(e) => setForm({ ...form, ipAddress: e.target.value })}
                placeholder="102.215.40.25"
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
              {errors.ipAddress && <p className="mt-1 text-xs text-rose-400">{errors.ipAddress}</p>}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              POP Location *
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. Hodan Tower, Mogadishu"
              className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
            />
            {errors.location && <p className="mt-1 text-xs text-rose-400">{errors.location}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Manufacturer
              </label>
              <select
                value={form.manufacturer}
                onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                <option value="MikroTik">MikroTik</option>
                <option value="Cisco">Cisco</option>
                <option value="Huawei">Huawei</option>
                <option value="Ubiquiti">Ubiquiti</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Hardware Model
              </label>
              <input
                type="text"
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                placeholder="CCR2116-12G-4S+"
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Device Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                <option value="Online">Online</option>
                <option value="Degraded">Degraded</option>
                <option value="Offline">Offline</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Port Capacity (Mbps)
              </label>
              <input
                type="number"
                min="100"
                step="100"
                value={form.capacityMbps}
                onChange={(e) => setForm({ ...form, capacityMbps: e.target.value })}
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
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
              {editingRouter ? 'Save Router' : 'Add Router'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
