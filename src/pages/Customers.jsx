import React, { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Wifi, MapPin, Phone } from 'lucide-react';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';
import { useApp } from '../context/AppContext';
import { generateId } from '../utils/formatters';

const EMPTY_FORM = {
  id: '',
  fullName: '',
  phone: '+252 ',
  city: 'Mogadishu',
  address: '',
  packageId: '',
  status: 'Active',
  ipAddress: '',
  routerId: '',
};

export default function Customers() {
  const {
    customers,
    packages,
    routers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    globalSearch,
  } = useApp();

  const [search, setSearch] = useState(globalSearch || '');
  const [statusFilter, setStatusFilter] = useState('All');
  const [packageFilter, setPackageFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const packageMap = useMemo(() => {
    const map = {};
    packages.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [packages]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      const matchesSearch =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.fullName.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchesPkg = packageFilter === 'All' || c.packageId === packageFilter;
      return matchesSearch && matchesStatus && matchesPkg;
    });
  }, [customers, search, statusFilter, packageFilter]);

  const openAddModal = () => {
    setEditingCustomer(null);
    setForm({
      ...EMPTY_FORM,
      id: generateId('NM', customers, 4),
      packageId: packages[0]?.id || '',
      routerId: routers[0]?.id || '',
      ipAddress: `10.42.${Math.floor(10 + Math.random() * 40)}.${Math.floor(10 + Math.random() * 200)}`,
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (customer) => {
    setEditingCustomer(customer);
    setForm({
      id: customer.id,
      fullName: customer.fullName,
      phone: customer.phone,
      city: customer.city || 'Mogadishu',
      address: customer.address,
      packageId: customer.packageId,
      status: customer.status,
      ipAddress: customer.ipAddress || '',
      routerId: customer.routerId || routers[0]?.id || '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.id.trim()) nextErrors.id = 'Customer ID is required.';
    else if (!editingCustomer && customers.some((c) => c.id === form.id.trim())) {
      nextErrors.id = 'Customer ID already exists.';
    }
    if (!form.fullName.trim() || form.fullName.trim().length < 3) {
      nextErrors.fullName = 'Full name must be at least 3 characters.';
    }
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 8) {
      nextErrors.phone = 'Enter a valid Somali phone number (e.g. +252 61 ...).';
    }
    if (!form.address.trim()) nextErrors.address = 'Installation address is required.';
    if (!form.packageId) nextErrors.packageId = 'Select an internet package.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (editingCustomer) {
      updateCustomer(editingCustomer.id, form);
    } else {
      addCustomer(form);
    }
    setModalOpen(false);
  };

  const handleDelete = (customer) => {
    if (window.confirm(`Delete subscriber ${customer.fullName} (${customer.id})?`)) {
      deleteCustomer(customer.id);
    }
  };

  const columns = [
    {
      header: 'Customer ID',
      sortKey: 'id',
      render: (row) => (
        <span className="font-mono-data font-semibold text-cyan-300">{row.id}</span>
      ),
    },
    {
      header: 'Subscriber',
      sortKey: 'fullName',
      render: (row) => (
        <div>
          <p className="font-semibold text-white">{row.fullName}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
            <Phone className="h-3 w-3 text-slate-500" />
            <span className="font-mono-data">{row.phone}</span>
          </p>
        </div>
      ),
    },
    {
      header: 'Address',
      render: (row) => (
        <div className="max-w-xs">
          <p className="truncate text-slate-200">{row.address}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
            <MapPin className="h-3 w-3 text-cyan-500/70" />
            {row.city || 'Somalia'} • <span className="font-mono-data">{row.ipAddress || 'DHCP'}</span>
          </p>
        </div>
      ),
    },
    {
      header: 'Internet Package',
      render: (row) => {
        const pkg = packageMap[row.packageId];
        return pkg ? (
          <div>
            <p className="font-medium text-slate-100">{pkg.name}</p>
            <p className="font-mono-data text-xs text-cyan-400">
              {pkg.downloadSpeed}↓ / {pkg.uploadSpeed}↑ Mbps
            </p>
          </div>
        ) : (
          <span className="text-xs text-slate-500">Unassigned</span>
        );
      },
    },
    {
      header: 'Status',
      sortKey: 'status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => openEditModal(row)}
            className="rounded-lg border border-slate-700/70 bg-slate-800/50 p-1.5 text-slate-300 transition hover:border-cyan-500/50 hover:text-cyan-300"
            title="Edit customer"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleDelete(row)}
            className="rounded-lg border border-slate-700/70 bg-slate-800/50 p-1.5 text-slate-300 transition hover:border-rose-500/50 hover:text-rose-400"
            title="Delete customer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  const activeCount = customers.filter((c) => c.status === 'Active').length;
  const offlineCount = customers.filter((c) => c.status === 'Offline').length;
  const suspendedCount = customers.filter((c) => c.status === 'Suspended').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Active Connections"
          value={activeCount}
          subtitle="Authenticated PPPoE / Fiber ONTs"
          icon={Wifi}
          accent="emerald"
        />
        <StatCard
          title="Offline Subscribers"
          value={offlineCount}
          subtitle="Link down or CPE powered off"
          icon={Wifi}
          accent="rose"
        />
        <StatCard
          title="Suspended Accounts"
          value={suspendedCount}
          subtitle="Pending invoice settlement"
          icon={Wifi}
          accent="amber"
        />
      </div>

      <DataTable
        title="Subscriber Directory"
        subtitle={`Showing ${filteredCustomers.length} of ${customers.length} customers`}
        columns={columns}
        data={filteredCustomers}
        searchTerm={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search ID, name, phone, city..."
        filters={[
          {
            label: 'Filter by status',
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: 'All', label: 'All Statuses' },
              { value: 'Active', label: 'Active' },
              { value: 'Offline', label: 'Offline' },
              { value: 'Suspended', label: 'Suspended' },
            ],
          },
          {
            label: 'Filter by package',
            value: packageFilter,
            onChange: setPackageFilter,
            options: [
              { value: 'All', label: 'All Packages' },
              ...packages.map((p) => ({ value: p.id, label: p.name })),
            ],
          },
        ]}
        headerActions={
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            Add Customer
          </button>
        }
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCustomer ? `Edit Subscriber (${editingCustomer.id})` : 'Add New Subscriber'}
        subtitle="Configure subscriber identity, location, and broadband plan"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Customer ID *
              </label>
              <input
                type="text"
                value={form.id}
                disabled={Boolean(editingCustomer)}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500 disabled:opacity-60"
              />
              {errors.id && <p className="mt-1 text-xs text-rose-400">{errors.id}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Connection Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                <option value="Active">Active</option>
                <option value="Offline">Offline</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Full Name / Business Name *
            </label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="e.g. Cabdiraxmaan Maxamed Faarax"
              className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
            />
            {errors.fullName && <p className="mt-1 text-xs text-rose-400">{errors.fullName}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Phone Number *
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+252 61 542 1980"
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
              {errors.phone && <p className="mt-1 text-xs text-rose-400">{errors.phone}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">City</label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                <option value="Mogadishu">Mogadishu</option>
                <option value="Hargeisa">Hargeisa</option>
                <option value="Bosaso">Bosaso</option>
                <option value="Garowe">Garowe</option>
                <option value="Kismayo">Kismayo</option>
                <option value="Baidoa">Baidoa</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Street / District Address *
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="e.g. Hodan District, Taleex St"
              className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
            />
            {errors.address && <p className="mt-1 text-xs text-rose-400">{errors.address}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Internet Package *
              </label>
              <select
                value={form.packageId}
                onChange={(e) => setForm({ ...form, packageId: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                <option value="">Select package...</option>
                {packages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.downloadSpeed} Mbps - ${p.priceUsd})
                  </option>
                ))}
              </select>
              {errors.packageId && <p className="mt-1 text-xs text-rose-400">{errors.packageId}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Assigned POP Router
              </label>
              <select
                value={form.routerId}
                onChange={(e) => setForm({ ...form, routerId: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                {routers.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              CPE / PPPoE IP Address
            </label>
            <input
              type="text"
              value={form.ipAddress}
              onChange={(e) => setForm({ ...form, ipAddress: e.target.value })}
              placeholder="10.42.10.25"
              className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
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
              {editingCustomer ? 'Save Changes' : 'Create Subscriber'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
