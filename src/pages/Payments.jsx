import React, { useMemo, useState } from 'react';
import { CreditCard, Plus, Smartphone, Landmark, Banknote, Trash2 } from 'lucide-react';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { useApp } from '../context/AppContext';
import { formatCurrency, todayIso } from '../utils/formatters';

export default function Payments() {
  const { payments, customers, invoices, settings, recordPayment, deletePayment } = useApp();
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('All');
  const [currencyFilter, setCurrencyFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    customerId: '',
    invoiceId: '',
    currency: 'USD',
    amountInput: '',
    method: 'EVC Plus',
    reference: '',
    date: todayIso(),
  });
  const [errors, setErrors] = useState({});

  const customerMap = useMemo(() => {
    const m = {};
    customers.forEach((c) => {
      m[c.id] = c;
    });
    return m;
  }, [customers]);

  const unpaidInvoices = useMemo(
    () => invoices.filter((inv) => inv.status !== 'Paid'),
    [invoices]
  );

  const metrics = useMemo(() => {
    const totalUsd = payments.reduce((s, p) => s + Number(p.amountUsd || 0), 0);
    const mobileMoneyUsd = payments
      .filter((p) => ['EVC Plus', 'Zaad Service', 'eDahab', 'Sahal'].includes(p.method))
      .reduce((s, p) => s + Number(p.amountUsd || 0), 0);
    const bankUsd = payments
      .filter((p) => p.method.includes('Bank'))
      .reduce((s, p) => s + Number(p.amountUsd || 0), 0);
    const sosTransactions = payments.filter((p) => p.currency === 'SOS').length;
    return { totalUsd, mobileMoneyUsd, bankUsd, sosTransactions };
  }, [payments]);

  const filteredPayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      const cust = customerMap[p.customerId];
      const matchSearch =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.reference.toLowerCase().includes(q) ||
        (p.invoiceId || '').toLowerCase().includes(q) ||
        (cust?.fullName || '').toLowerCase().includes(q);
      const matchMethod = methodFilter === 'All' || p.method === methodFilter;
      const matchCurrency = currencyFilter === 'All' || p.currency === currencyFilter;
      return matchSearch && matchMethod && matchCurrency;
    });
  }, [payments, customerMap, search, methodFilter, currencyFilter]);

  const openModal = () => {
    const firstInv = unpaidInvoices[0];
    const defaultCustId = firstInv?.customerId || customers[0]?.id || '';
    setForm({
      customerId: defaultCustId,
      invoiceId: firstInv?.id || '',
      currency: 'USD',
      amountInput: firstInv?.amountUsd ?? 35,
      method: 'EVC Plus',
      reference: `EVC-${Math.floor(1000000 + Math.random() * 9000000)}`,
      date: todayIso(),
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleInvoiceSelect = (invoiceId) => {
    const inv = invoices.find((i) => i.id === invoiceId);
    if (!inv) {
      setForm((prev) => ({ ...prev, invoiceId: '' }));
      return;
    }
    const amt =
      form.currency === 'SOS'
        ? Math.round(inv.amountUsd * settings.exchangeRate)
        : inv.amountUsd;
    setForm((prev) => ({
      ...prev,
      invoiceId,
      customerId: inv.customerId,
      amountInput: amt,
    }));
  };

  const handleCurrencyChange = (nextCurrency) => {
    const currentNum = Number(form.amountInput) || 0;
    let converted = currentNum;
    if (form.currency === 'USD' && nextCurrency === 'SOS') {
      converted = Math.round(currentNum * settings.exchangeRate);
    } else if (form.currency === 'SOS' && nextCurrency === 'USD') {
      converted = Number((currentNum / settings.exchangeRate).toFixed(2));
    }
    setForm((prev) => ({ ...prev, currency: nextCurrency, amountInput: converted }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.customerId) errs.customerId = 'Select a customer.';
    if (Number(form.amountInput) <= 0) errs.amountInput = 'Enter a valid amount.';
    if (!form.reference.trim()) errs.reference = 'Reference code is required.';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const amountUsd =
      form.currency === 'SOS'
        ? Number((Number(form.amountInput) / settings.exchangeRate).toFixed(2))
        : Number(form.amountInput);

    recordPayment({
      customerId: form.customerId,
      invoiceId: form.invoiceId,
      amountUsd,
      currency: form.currency,
      method: form.method,
      reference: form.reference.trim(),
      date: form.date,
      status: 'Completed',
    });
    setModalOpen(false);
  };

  const columns = [
    {
      header: 'Payment ID',
      sortKey: 'id',
      render: (row) => (
        <div>
          <span className="font-mono-data font-semibold text-cyan-300">{row.id}</span>
          {row.invoiceId && (
            <p className="font-mono-data text-[11px] text-slate-500">{row.invoiceId}</p>
          )}
        </div>
      ),
    },
    {
      header: 'Customer',
      render: (row) => {
        const cust = customerMap[row.customerId];
        return (
          <div>
            <p className="font-semibold text-white">{cust?.fullName || row.customerId}</p>
            <p className="font-mono-data text-xs text-slate-400">{cust?.phone || row.customerId}</p>
          </div>
        );
      },
    },
    {
      header: 'Method & Ref',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-200">{row.method}</p>
          <p className="font-mono-data text-xs text-slate-400">{row.reference}</p>
        </div>
      ),
    },
    {
      header: 'Paid Currency',
      render: (row) => (
        <span className="font-mono-data rounded-lg border border-slate-700 bg-slate-900 px-2 py-0.5 text-xs text-slate-300">
          {row.currency}
        </span>
      ),
    },
    {
      header: 'Amount',
      sortKey: 'amountUsd',
      render: (row) => (
        <div>
          <p className="font-mono-data font-semibold text-emerald-400">
            {formatCurrency(row.amountUsd, settings.defaultCurrency, settings.exchangeRate)}
          </p>
          <p className="font-mono-data text-[11px] text-slate-500">
            {formatCurrency(
              row.amountUsd,
              settings.defaultCurrency === 'USD' ? 'SOS' : 'USD',
              settings.exchangeRate
            )}
          </p>
        </div>
      ),
    },
    {
      header: 'Date',
      sortKey: 'date',
      render: (row) => <span className="font-mono-data text-xs text-slate-300">{row.date}</span>,
    },
    {
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Action',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={() => {
            if (window.confirm(`Delete payment ${row.id}?`)) deletePayment(row.id);
          }}
          className="rounded-lg border border-slate-700/70 bg-slate-800/50 p-1.5 text-slate-300 transition hover:border-rose-500/50 hover:text-rose-400"
          title="Delete payment"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Collections"
          value={formatCurrency(metrics.totalUsd, settings.defaultCurrency, settings.exchangeRate)}
          subtitle={`${payments.length} verified transactions`}
          icon={CreditCard}
          accent="emerald"
        />
        <StatCard
          title="Mobile Money Volume"
          value={formatCurrency(
            metrics.mobileMoneyUsd,
            settings.defaultCurrency,
            settings.exchangeRate
          )}
          subtitle="EVC Plus, Zaad, eDahab & Sahal"
          icon={Smartphone}
          accent="cyan"
        />
        <StatCard
          title="Bank Transfers"
          value={formatCurrency(metrics.bankUsd, settings.defaultCurrency, settings.exchangeRate)}
          subtitle="Salaam & Premier Bank"
          icon={Landmark}
          accent="blue"
        />
        <StatCard
          title="SOS Settlements"
          value={metrics.sosTransactions}
          subtitle={`Rate: 1 USD = ${settings.exchangeRate.toLocaleString()} SOS`}
          icon={Banknote}
          accent="amber"
        />
      </div>

      <DataTable
        title="Payment History"
        subtitle="Multi-currency (USD & SOS) mobile money and bank reconciliation"
        columns={columns}
        data={filteredPayments}
        searchTerm={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search payment ID, ref, customer..."
        filters={[
          {
            label: 'Method filter',
            value: methodFilter,
            onChange: setMethodFilter,
            options: [
              { value: 'All', label: 'All Methods' },
              { value: 'EVC Plus', label: 'EVC Plus' },
              { value: 'Zaad Service', label: 'Zaad Service' },
              { value: 'eDahab', label: 'eDahab' },
              { value: 'Sahal', label: 'Sahal' },
              { value: 'Salaam Bank Transfer', label: 'Salaam Bank Transfer' },
              { value: 'Premier Bank', label: 'Premier Bank' },
              { value: 'Cash', label: 'Cash' },
            ],
          },
          {
            label: 'Currency filter',
            value: currencyFilter,
            onChange: setCurrencyFilter,
            options: [
              { value: 'All', label: 'All Currencies' },
              { value: 'USD', label: 'USD' },
              { value: 'SOS', label: 'SOS' },
            ],
          },
        ]}
        headerActions={
          <button
            type="button"
            onClick={openModal}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            Record Payment
          </button>
        }
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Subscriber Payment"
        subtitle="Log EVC Plus, Zaad, eDahab, bank transfer, or cash payment in USD or SOS"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {unpaidInvoices.length > 0 && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Link Unpaid Invoice (Optional)
              </label>
              <select
                value={form.invoiceId}
                onChange={(e) => handleInvoiceSelect(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                <option value="">Direct Payment (No Invoice)</option>
                {unpaidInvoices.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.id} — {customerMap[inv.customerId]?.fullName || inv.customerId} ($
                    {inv.amountUsd})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Subscriber *</label>
            <select
              value={form.customerId}
              onChange={(e) => setForm({ ...form, customerId: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
            >
              <option value="">Select subscriber...</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} — {c.fullName}
                </option>
              ))}
            </select>
            {errors.customerId && <p className="mt-1 text-xs text-rose-400">{errors.customerId}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Currency</label>
              <select
                value={form.currency}
                onChange={(e) => handleCurrencyChange(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                <option value="USD">USD ($)</option>
                <option value="SOS">Somali Shilling (SOS)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Amount ({form.currency}) *
              </label>
              <input
                type="number"
                min="1"
                step="any"
                value={form.amountInput}
                onChange={(e) => setForm({ ...form, amountInput: e.target.value })}
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
              {errors.amountInput && (
                <p className="mt-1 text-xs text-rose-400">{errors.amountInput}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Method</label>
              <select
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                <option value="EVC Plus">EVC Plus</option>
                <option value="Zaad Service">Zaad Service</option>
                <option value="eDahab">eDahab</option>
                <option value="Sahal">Sahal</option>
                <option value="Salaam Bank Transfer">Salaam Bank Transfer</option>
                <option value="Premier Bank">Premier Bank</option>
                <option value="Cash">Cash</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Transaction Reference *
            </label>
            <input
              type="text"
              value={form.reference}
              onChange={(e) => setForm({ ...form, reference: e.target.value })}
              placeholder="e.g. EVC-8841920"
              className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
            />
            {errors.reference && <p className="mt-1 text-xs text-rose-400">{errors.reference}</p>}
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
              Record Payment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
