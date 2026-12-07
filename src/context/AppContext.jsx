import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  INITIAL_ACTIVITIES,
  INITIAL_CUSTOMERS,
  INITIAL_EMPLOYEES,
  INITIAL_INVOICES,
  INITIAL_PACKAGES,
  INITIAL_PAYMENTS,
  INITIAL_ROUTERS,
  INITIAL_SETTINGS,
} from '../data/mockData';
import { generateId, nowTimestamp, todayIso } from '../utils/formatters';

const STORAGE_KEYS = {
  customers: 'netmanage_v1_customers',
  packages: 'netmanage_v1_packages',
  invoices: 'netmanage_v1_invoices',
  payments: 'netmanage_v1_payments',
  routers: 'netmanage_v1_routers',
  employees: 'netmanage_v1_employees',
  activities: 'netmanage_v1_activities',
  settings: 'netmanage_v1_settings',
};

function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [customers, setCustomers] = useState(() => loadState(STORAGE_KEYS.customers, INITIAL_CUSTOMERS));
  const [packages, setPackages] = useState(() => loadState(STORAGE_KEYS.packages, INITIAL_PACKAGES));
  const [invoices, setInvoices] = useState(() => loadState(STORAGE_KEYS.invoices, INITIAL_INVOICES));
  const [payments, setPayments] = useState(() => loadState(STORAGE_KEYS.payments, INITIAL_PAYMENTS));
  const [routers, setRouters] = useState(() => loadState(STORAGE_KEYS.routers, INITIAL_ROUTERS));
  const [employees, setEmployees] = useState(() => loadState(STORAGE_KEYS.employees, INITIAL_EMPLOYEES));
  const [activities, setActivities] = useState(() => loadState(STORAGE_KEYS.activities, INITIAL_ACTIVITIES));
  const [settings, setSettings] = useState(() => loadState(STORAGE_KEYS.settings, INITIAL_SETTINGS));
  const [toasts, setToasts] = useState([]);
  const [globalSearch, setGlobalSearch] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customers, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.packages, JSON.stringify(packages));
  }, [packages]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.invoices, JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(payments));
  }, [payments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.routers, JSON.stringify(routers));
  }, [routers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.employees, JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((title, message = '', variant = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const logActivity = useCallback((type, title, detail) => {
    setActivities((prev) => [
      {
        id: `ACT-${Date.now()}`,
        type,
        title,
        detail,
        time: 'Just now',
      },
      ...prev.slice(0, 14),
    ]);
  }, []);

  // Customers CRUD
  const addCustomer = (payload) => {
    const id = payload.id?.trim() || generateId('NM', customers, 4);
    const newCustomer = {
      ...payload,
      id,
      joinedDate: payload.joinedDate || todayIso(),
      dataUsedGb: Number(payload.dataUsedGb) || 0,
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    logActivity('customer', 'New Subscriber Provisioned', `${newCustomer.fullName} (${id}) added in ${newCustomer.city || 'Somalia'}`);
    addToast('Customer Added', `${newCustomer.fullName} (${id}) has been provisioned.`);
    return newCustomer;
  };

  const updateCustomer = (id, updates) => {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
    logActivity('customer', 'Subscriber Updated', `Profile updated for ${updates.fullName || id}`);
    addToast('Customer Updated', `Changes saved for ${updates.fullName || id}.`);
  };

  const deleteCustomer = (id) => {
    const target = customers.find((c) => c.id === id);
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    logActivity('customer', 'Subscriber Removed', `${target?.fullName || id} removed from subscriber directory`);
    addToast('Customer Deleted', `${target?.fullName || id} has been removed.`, 'warning');
  };

  // Packages CRUD
  const addPackage = (payload) => {
    const id = generateId('PKG', packages, 3);
    const newPkg = {
      ...payload,
      id,
      downloadSpeed: Number(payload.downloadSpeed),
      uploadSpeed: Number(payload.uploadSpeed),
      priceUsd: Number(payload.priceUsd),
      durationDays: Number(payload.durationDays) || 30,
      active: payload.active !== false,
    };
    setPackages((prev) => [...prev, newPkg]);
    logActivity('package', 'Internet Plan Created', `${newPkg.name} (${newPkg.downloadSpeed}/${newPkg.uploadSpeed} Mbps)`);
    addToast('Package Created', `${newPkg.name} is now available.`);
    return newPkg;
  };

  const updatePackage = (id, updates) => {
    setPackages((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              ...updates,
              downloadSpeed: Number(updates.downloadSpeed ?? p.downloadSpeed),
              uploadSpeed: Number(updates.uploadSpeed ?? p.uploadSpeed),
              priceUsd: Number(updates.priceUsd ?? p.priceUsd),
              durationDays: Number(updates.durationDays ?? p.durationDays),
            }
          : p
      )
    );
    addToast('Package Updated', `${updates.name || id} plan settings saved.`);
  };

  const deletePackage = (id) => {
    const target = packages.find((p) => p.id === id);
    setPackages((prev) => prev.filter((p) => p.id !== id));
    addToast('Package Deleted', `${target?.name || id} has been deleted.`, 'warning');
  };

  // Invoices CRUD
  const generateInvoice = (payload) => {
    const prefix = settings.invoicePrefix || 'INV-2026';
    const id = generateId(prefix, invoices, 4);
    const customer = customers.find((c) => c.id === payload.customerId);
    const newInv = {
      id,
      customerId: payload.customerId,
      packageId: payload.packageId,
      amountUsd: Number(payload.amountUsd),
      issuedDate: payload.issuedDate || todayIso(),
      dueDate: payload.dueDate || todayIso(),
      status: payload.status || 'Unpaid',
      billingPeriod: payload.billingPeriod || 'December 2026',
    };
    setInvoices((prev) => [newInv, ...prev]);
    logActivity('invoice', 'Invoice Generated', `${id} issued to ${customer?.fullName || payload.customerId} ($${newInv.amountUsd})`);
    addToast('Invoice Generated', `Invoice ${id} created.`);
    return newInv;
  };

  const updateInvoiceStatus = (id, status) => {
    setInvoices((prev) => prev.map((inv) => (inv.id === id ? { ...inv, status } : inv)));
    addToast('Invoice Updated', `${id} marked as ${status}.`);
  };

  const deleteInvoice = (id) => {
    setInvoices((prev) => prev.filter((inv) => inv.id !== id));
    addToast('Invoice Deleted', `Invoice ${id} deleted.`, 'warning');
  };

  // Payments CRUD
  const recordPayment = (payload) => {
    const id = generateId('PAY', payments, 4);
    const customer = customers.find((c) => c.id === payload.customerId);
    const newPayment = {
      id,
      invoiceId: payload.invoiceId || '',
      customerId: payload.customerId,
      amountUsd: Number(payload.amountUsd),
      currency: payload.currency || settings.defaultCurrency || 'USD',
      method: payload.method || 'EVC Plus',
      reference: payload.reference || `TXN-${Math.floor(1000000 + Math.random() * 9000000)}`,
      date: payload.date || todayIso(),
      status: payload.status || 'Completed',
    };
    setPayments((prev) => [newPayment, ...prev]);

    if (payload.invoiceId) {
      setInvoices((prev) =>
        prev.map((inv) => (inv.id === payload.invoiceId ? { ...inv, status: 'Paid' } : inv))
      );
    }

    logActivity(
      'payment',
      `${newPayment.method} Payment Received`,
      `${customer?.fullName || payload.customerId} paid $${newPayment.amountUsd} (${newPayment.reference})`
    );
    addToast('Payment Recorded', `${id} via ${newPayment.method} confirmed.`);
    return newPayment;
  };

  const deletePayment = (id) => {
    setPayments((prev) => prev.filter((p) => p.id !== id));
    addToast('Payment Removed', `Payment record ${id} deleted.`, 'warning');
  };

  // Routers CRUD + Simulated Telemetry
  const addRouter = (payload) => {
    const id = generateId('RTR', routers, 2);
    const newRouter = {
      ...payload,
      id,
      cpuUsage: payload.status === 'Offline' ? 0 : Number(payload.cpuUsage ?? 24),
      memoryUsage: payload.status === 'Offline' ? 0 : Number(payload.memoryUsage ?? 38),
      bandwidthMbps: payload.status === 'Offline' ? 0 : Number(payload.bandwidthMbps ?? 950),
      capacityMbps: Number(payload.capacityMbps ?? 2500),
      uptime: payload.uptime || '99.90%',
      activeSessions: payload.status === 'Offline' ? 0 : Number(payload.activeSessions ?? 64),
      latencyMs: payload.status === 'Offline' ? 0 : Number(payload.latencyMs ?? 8),
      lastConnection: nowTimestamp(),
    };
    setRouters((prev) => [...prev, newRouter]);
    logActivity('router', 'Router Node Registered', `${newRouter.name} (${newRouter.ipAddress}) added in ${newRouter.location}`);
    addToast('Router Added', `${newRouter.name} added to inventory.`);
    return newRouter;
  };

  const updateRouter = (id, updates) => {
    setRouters((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const nextStatus = updates.status ?? r.status;
        return {
          ...r,
          ...updates,
          cpuUsage: nextStatus === 'Offline' ? 0 : Number(updates.cpuUsage ?? r.cpuUsage),
          memoryUsage: nextStatus === 'Offline' ? 0 : Number(updates.memoryUsage ?? r.memoryUsage),
          bandwidthMbps: nextStatus === 'Offline' ? 0 : Number(updates.bandwidthMbps ?? r.bandwidthMbps),
          lastConnection: nextStatus === 'Offline' ? r.lastConnection : nowTimestamp(),
        };
      })
    );
    addToast('Router Updated', `${updates.name || id} configuration updated.`);
  };

  const deleteRouter = (id) => {
    const target = routers.find((r) => r.id === id);
    setRouters((prev) => prev.filter((r) => r.id !== id));
    addToast('Router Removed', `${target?.name || id} removed.`, 'warning');
  };

  const simulateTelemetryTick = useCallback(() => {
    setRouters((prev) =>
      prev.map((r) => {
        if (r.status === 'Offline') return r;
        const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
        const cpuDelta = Math.round((Math.random() - 0.48) * 6);
        const memDelta = Math.round((Math.random() - 0.5) * 4);
        const bwDelta = Math.round((Math.random() - 0.48) * 240);
        const latDelta = Math.round((Math.random() - 0.5) * 3);
        const nextCpu = clamp(r.cpuUsage + cpuDelta, 12, r.status === 'Degraded' ? 92 : 74);
        const nextMem = clamp(r.memoryUsage + memDelta, 20, 88);
        const nextBw = clamp(r.bandwidthMbps + bwDelta, 300, Math.round(r.capacityMbps * 0.92));
        const nextLat = clamp((r.latencyMs || 6) + latDelta, 2, r.status === 'Degraded' ? 45 : 22);
        return {
          ...r,
          cpuUsage: nextCpu,
          memoryUsage: nextMem,
          bandwidthMbps: nextBw,
          latencyMs: nextLat,
          lastConnection: nowTimestamp(),
        };
      })
    );
  }, []);

  // Employees CRUD
  const addEmployee = (payload) => {
    const id = generateId('EMP', employees, 2);
    const newEmp = { ...payload, id, status: payload.status || 'Active' };
    setEmployees((prev) => [...prev, newEmp]);
    logActivity('employee', 'Staff Member Added', `${newEmp.fullName} assigned as ${newEmp.role}`);
    addToast('Employee Added', `${newEmp.fullName} added to team.`);
    return newEmp;
  };

  const updateEmployee = (id, updates) => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)));
    addToast('Employee Updated', `Permissions & profile updated for ${updates.fullName || id}.`);
  };

  const deleteEmployee = (id) => {
    const target = employees.find((e) => e.id === id);
    setEmployees((prev) => prev.filter((e) => e.id !== id));
    addToast('Employee Removed', `${target?.fullName || id} removed.`, 'warning');
  };

  // Settings
  const updateSettings = (updates) => {
    setSettings((prev) => ({ ...prev, ...updates }));
    addToast('Settings Saved', 'System configuration updated.');
  };

  const toggleCurrency = () => {
    setSettings((prev) => ({
      ...prev,
      defaultCurrency: prev.defaultCurrency === 'USD' ? 'SOS' : 'USD',
    }));
  };

  const resetDemoData = () => {
    setCustomers(INITIAL_CUSTOMERS);
    setPackages(INITIAL_PACKAGES);
    setInvoices(INITIAL_INVOICES);
    setPayments(INITIAL_PAYMENTS);
    setRouters(INITIAL_ROUTERS);
    setEmployees(INITIAL_EMPLOYEES);
    setActivities(INITIAL_ACTIVITIES);
    setSettings(INITIAL_SETTINGS);
    addToast('Demo Data Reset', 'All NetManage records restored to factory defaults.');
  };

  return (
    <AppContext.Provider
      value={{
        customers,
        packages,
        invoices,
        payments,
        routers,
        employees,
        activities,
        settings,
        toasts,
        globalSearch,
        setGlobalSearch,
        addToast,
        dismissToast,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addPackage,
        updatePackage,
        deletePackage,
        generateInvoice,
        updateInvoiceStatus,
        deleteInvoice,
        recordPayment,
        deletePayment,
        addRouter,
        updateRouter,
        deleteRouter,
        simulateTelemetryTick,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        updateSettings,
        toggleCurrency,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
