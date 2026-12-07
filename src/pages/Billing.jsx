import React, { useMemo, useState } from 'react';
import {
  FileText,
  Plus,
  CheckCircle2,
  AlertCircle,
  Clock,
  CreditCard,
  Trash2,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { useApp } from '../context/AppContext';
import { formatCurrency, todayIso } from '../utils/formatters';

export default function Billing() {
  const {
    invoices,
    customers,
    packages,
    settings,
    generateInvoice,
    recordPayment,
    deleteInvoice,
  } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [payModalInvoice, setPayModalInvoice] = useState(null);

  const [invForm, setInvForm] = useState({
    customerId: '',
    packageId: '',
    amountUsd: '',
    billingPeriod: 'December 2026',
    dueDate: todayIso(),
    status: 'Unpaid',
  });
  const [invErrors, setInvErrors] = useState({});

  const [payForm, setPayForm] = useState({
    method: 'EVC Plus',
    currency: settings.defaultCurrency || 'USD',
    reference: '',
    date: todayIso(),
  });

  const customerMap = useMemo(() => {
    const map = {};
    customers.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [customers]);

  const packageMap = useMemo(() => {
    const map = {};
    packages.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [packages]);

  const metrics = useMemo(() => {
    const totalUsd = invoices.reduce((s, i) => s + Number(i.amountUsd || 0), 0);
    const paidUsd = invoices
      .filter((i) => i.status === 'Paid')
      .reduce((s, i) => s + Number(i.amountUsd || 0), 0);
    const unpaidInvoices = invoices.filter((i) => i.status !== 'Paid');
    const unpaidUsd = unpaidInvoices.reduce((s, i) => s + Number(i.amountUsd || 0), 0);
    const overdueCount = invoices.filter((i) => i.status === 'Overdue').length;
    const rate = totalUsd > 0 ? Math.round((paidUsd / totalUsd) * 100) : 100;
    return {
      totalUsd,
      paidUsd,
      unpaidUsd,
      unpaidCount: unpaidInvoices.length,
      overdueCount,
      rate,
    };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      const cust = customerMap[inv.customerId];
      const matchSearch =
        !q ||
        inv.id.toLowerCase().includes(q) ||
        inv.customerId.toLowerCase().includes(q) ||
        (cust?.fullName || '').toLowerCase().includes(q) ||
        inv.billingPeriod.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || inv.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [invoices, customerMap, search, statusFilter]);

  const openGenerateModal = () => {
    const firstCust = customers[0];
    const pkg = firstCust ? packageMap[firstCust.packageId] : packages[0];
    setInvForm({
      customerId: firstCust?.id || '',
      packageId: pkg?.id || '',
      amountUsd: pkg?.priceUsd || 35,
      billingPeriod: 'December 2026',
      dueDate: todayIso(),
      status: 'Unpaid',
    });
    setInvErrors({});
    setInvoiceModalOpen(true);
  };

  const handleCustomerChange = (customerId) => {
    const cust = customerMap[customerId];
    const pkg = cust ? packageMap[cust.packageId] : null;
    setInvForm((prev) => ({
      ...prev,
      customerId,
      packageId: pkg?.id || prev.packageId,
      amountUsd: pkg?.priceUsd ?? prev.amountUsd,
    }));
  };

  const handlePackageChange = (packageId) => {
    const pkg = packageMap[packageId];
    setInvForm((prev) => ({
      ...prev,
      packageId,
      amountUsd: pkg?.priceUsd ?? prev.amountUsd,
    }));
  };

  const handleCreateInvoice = (e) => {
    e.preventDefault();
    const errs = {};
    if (!invForm.customerId) errs.customerId = 'Select a subscriber.';
    if (!invForm.packageId) errs.packageId = 'Select a package.';
    if (Number(invForm.amountUsd) <= 0) errs.amountUsd = 'Amount must be greater than 0.';
    if (!invForm.dueDate) errs.dueDate = 'Due date is required.';
    setInvErrors(errs);
    if (Object.keys(errs).length > 0) return;

    generateInvoice(invForm);
    setInvoiceModalOpen(false);
  };

  const openPayModal = (invoice) => {
    setPayModalInvoice(invoice);
    setPayForm({
      method: 'EVC Plus',
      currency: settings.defaultCurrency || 'USD',
      reference: `EVC-${Math.floor(1000000 + Math.random() * 9000000)}`,
      date: todayIso(),
    });
  };

  const handleConfirmPayment = (e) => {
    e.preventDefault();
    if (!payModalInvoice) return;
    recordPayment({
      invoiceId: payModalInvoice.id,
      customerId: payModalInvoice.customerId,
      amountUsd: payModalInvoice.amountUsd,
      currency: payForm.currency,
      method: payForm.method,
      reference: payForm.reference,
      date: payForm.date,
      status: 'Completed',
    });
    setPayModalInvoice(null);
  };

  const columns = [
    {
      header: 'Invoice ID',
      sortKey: 'id',
      render: (row) => (
        <span className="font-mono-data font-semibold text-cyan-300">{row.id}</span>
      ),
    },
    {
      header: 'Subscriber',
      render: (row) => {
        const cust = customerMap[row.customerId];
        return (
          <div>
            <p className="font-semibold text-white">{cust?.fullName || row.customerId}</p>
            <p className="font-mono-data text-xs text-slate-400">{row.customerId}</p>
          </div>
        );
      },
    },
    {
      header: 'Package & Period',
      render: (row) => {
        const pkg = packageMap[row.packageId];
        return (
          <div>
            <p className="text-slate-200">{pkg?.name || row.packageId}</p>
            <p className="text-xs text-slate-400">{row.billingPeriod}</p>
          </div>
        );
      },
    },
    {
      header: 'Amount (USD / SOS)',
      sortKey: 'amountUsd',
      render: (row) => (
        <div>
          <p className="font-mono-data font-semibold text-white">
            {formatCurrency(row.amountUsd, settings.defaultCurrency, settings.exchangeRate)}
          </p>
          <p className="font-mono-data text-[11px] text-slate-400">
            {settings.defaultCurrency === 'USD'
              ? formatCurrency(row.amountUsd, 'SOS', settings.exchangeRate)
              : formatCurrency(row.amountUsd, 'USD', settings.exchangeRate)}
          </p>
        </div>
      ),
    },
    {
      header: 'Due Date',
      sortKey: 'dueDate',
      render: (row) => <span className="font-mono-data text-xs text-slate-300">{row.dueDate}</span>,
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
          {row.status !== 'Paid' && (
            <button
              type="button"
              onClick={() => openPayModal(row)}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-400 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/25"
            >
              <CreditCard className="h-3.5 w-3.5" />
              Pay
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Delete invoice ${row.id}?`)) deleteInvoice(row.id);
            }}
            className="rounded-lg border border-slate-700/70 bg-slate-800/50 p-1.5 text-slate-300 transition hover:border-rose-500/50 hover:text-rose-400"
            title="Delete invoice"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Billed"
          value={formatCurrency(metrics.totalUsd, settings.defaultCurrency, settings.exchangeRate)}
          subtitle={`${invoices.length} invoices issued`}
          icon={FileText}
          accent="cyan"
        />
        <StatCard
          title="Collected Revenue"
          value={formatCurrency(metrics.paidUsd, settings.defaultCurrency, settings.exchangeRate)}
          subtitle={`${metrics.rate}% collection rate`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Unpaid Balance"
          value={formatCurrency(metrics.unpaidUsd, settings.defaultCurrency, settings.exchangeRate)}
          subtitle={`${metrics.unpaidCount} pending invoices`}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Overdue Accounts"
          value={metrics.overdueCount}
          subtitle={`Auto-suspend after ${settings.autoSuspendDays}d`}
          icon={AlertCircle}
          accent="rose"
        />
      </div>

      <DataTable
        title="Customer Invoices"
        subtitle={`Exchange rate: 1 USD = ${settings.exchangeRate.toLocaleString()} SOS`}
        columns={columns}
        data={filteredInvoices}
        searchTerm={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search invoice ID or customer..."
        filters={[
          {
            label: 'Filter by invoice status',
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: 'All', label: 'All Statuses' },
              { value: 'Paid', label: 'Paid' },
              { value: 'Unpaid', label: 'Unpaid' },
              { value: 'Overdue', label: 'Overdue' },
            ],
          },
        ]}
        headerActions={
          <button
            type="button"
            onClick={openGenerateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            Generate Invoice
          </button>
        }
      />

      {/* Generate Invoice Modal */}
      <Modal
        isOpen={invoiceModalOpen}
        onClose={() => setInvoiceModalOpen(false)}
        title="Generate Customer Invoice"
        subtitle="Create a new monthly billing statement in USD & SOS"
      >
        <form onSubmit={handleCreateInvoice} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Subscriber *</label>
            <select
              value={invForm.customerId}
              onChange={(e) => handleCustomerChange(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
            >
              <option value="">Select subscriber...</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} — {c.fullName}
                </option>
              ))}
            </select>
            {invErrors.customerId && (
              <p className="mt-1 text-xs text-rose-400">{invErrors.customerId}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Package *</label>
              <select
                value={invForm.packageId}
                onChange={(e) => handlePackageChange(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                {packages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (${p.priceUsd})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Amount (USD) *
              </label>
              <input
                type="number"
                min="1"
                step="0.5"
                value={invForm.amountUsd}
                onChange={(e) => setInvForm({ ...invForm, amountUsd: e.target.value })}
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
              <p className="font-mono-data mt-1 text-[11px] text-slate-500">
                ≈ {formatCurrency(invForm.amountUsd || 0, 'SOS', settings.exchangeRate)}
              </p>
              {invErrors.amountUsd && (
                <p className="mt-1 text-xs text-rose-400">{invErrors.amountUsd}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Billing Period
              </label>
              <input
                type="text"
                value={invForm.billingPeriod}
                onChange={(e) => setInvForm({ ...invForm, billingPeriod: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Due Date *</label>
              <input
                type="date"
                value={invForm.dueDate}
                onChange={(e) => setInvForm({ ...invForm, dueDate: e.target.value })}
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={() => setInvoiceModalOpen(false)}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2 text-sm font-semibold text-slate-950 hover:brightness-110"
            >
              Issue Invoice
            </button>
          </div>
        </form>
      </Modal>

      {/* Quick Pay Invoice Modal */}
      <Modal
        isOpen={Boolean(payModalInvoice)}
        onClose={() => setPayModalInvoice(null)}
        title={`Settle Invoice ${payModalInvoice?.id || ''}`}
        subtitle={
          payModalInvoice
            ? `Subscriber: ${customerMap[payModalInvoice.customerId]?.fullName || payModalInvoice.customerId}`
            : ''
        }
      >
        {payModalInvoice && (
          <form onSubmit={handleConfirmPayment} className="space-y-4">
            <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
              <p className="text-xs text-slate-400">Invoice Total</p>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="font-display font-mono-data text-2xl font-bold text-white">
                  {formatCurrency(payModalInvoice.amountUsd, payForm.currency, settings.exchangeRate)}
                </span>
                <span className="font-mono-data text-xs text-slate-400">
                  {payForm.currency === 'USD'
                    ? formatCurrency(payModalInvoice.amountUsd, 'SOS', settings.exchangeRate)
                    : formatCurrency(payModalInvoice.amountUsd, 'USD', settings.exchangeRate)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Payment Method
                </label>
                <select
                  value={payForm.method}
                  onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
                >
                  <option value="EVC Plus">EVC Plus (Hormuud)</option>
                  <option value="Zaad Service">Zaad Service (Telesom)</option>
                  <option value="eDahab">eDahab (Somtel)</option>
                  <option value="Sahal">Sahal (Golis)</option>
                  <option value="Salaam Bank Transfer">Salaam Bank Transfer</option>
                  <option value="Premier Bank">Premier Bank</option>
                  <option value="Cash">Cash Office</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Settlement Currency
                </label>
                <select
                  value={payForm.currency}
                  onChange={(e) => setPayForm({ ...payForm, currency: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
                >
                  <option value="USD">USD ($)</option>
                  <option value="SOS">Somali Shilling (SOS)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Transaction Reference
                </label>
                <input
                  type="text"
                  required
                  value={payForm.reference}
                  onChange={(e) => setPayForm({ ...payForm, reference: e.target.value })}
                  className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Payment Date
                </label>
                <input
                  type="date"
                  required
                  value={payForm.date}
                  onChange={(e) => setPayForm({ ...payForm, date: e.target.value })}
                  className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={() => setPayModalInvoice(null)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Confirm Payment
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
