import React, { useMemo, useState } from 'react';
import { UserCog, Plus, Pencil, Trash2, Shield, Check } from 'lucide-react';
import StatCard from '../components/StatCard';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { useApp } from '../context/AppContext';
import { ALL_PERMISSIONS } from '../data/mockData';

const ROLE_DEFAULT_PERMS = {
  'Super Admin': ALL_PERMISSIONS,
  'NOC Engineer': ['Dashboard', 'Customers', 'Monitoring', 'Routers', 'Reports'],
  'Billing Manager': ['Dashboard', 'Customers', 'Packages', 'Billing', 'Payments', 'Reports'],
  'Field Technician': ['Dashboard', 'Customers', 'Monitoring', 'Routers'],
  'Customer Support': ['Dashboard', 'Customers', 'Packages', 'Billing'],
};

const EMPTY_EMP = {
  fullName: '',
  email: '',
  phone: '+252 ',
  role: 'NOC Engineer',
  department: 'Core Network Operations',
  status: 'Active',
  permissions: ROLE_DEFAULT_PERMS['NOC Engineer'],
};

export default function Employees() {
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useApp();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState(null);
  const [form, setForm] = useState(EMPTY_EMP);
  const [errors, setErrors] = useState({});

  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((e) => {
      const matchSearch =
        !q ||
        e.fullName.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q);
      const matchRole = roleFilter === 'All' || e.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [employees, search, roleFilter]);

  const openAdd = () => {
    setEditingEmp(null);
    setForm(EMPTY_EMP);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (emp) => {
    setEditingEmp(emp);
    setForm({
      fullName: emp.fullName,
      email: emp.email,
      phone: emp.phone,
      role: emp.role,
      department: emp.department,
      status: emp.status,
      permissions: emp.permissions || [],
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleRoleChange = (role) => {
    setForm((prev) => ({
      ...prev,
      role,
      permissions: ROLE_DEFAULT_PERMS[role] || prev.permissions,
    }));
  };

  const togglePermission = (perm) => {
    setForm((prev) => {
      const exists = prev.permissions.includes(perm);
      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter((p) => p !== perm)
          : [...prev.permissions, perm],
      };
    });
  };

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = 'Employee name is required.';
    if (!form.email.includes('@')) errs.email = 'Valid work email is required.';
    if (!form.phone.trim()) errs.phone = 'Phone number is required.';
    if (form.permissions.length === 0) errs.permissions = 'Assign at least one module permission.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (editingEmp) {
      updateEmployee(editingEmp.id, form);
    } else {
      addEmployee(form);
    }
    setModalOpen(false);
  };

  const columns = [
    {
      header: 'Employee',
      sortKey: 'fullName',
      render: (row) => (
        <div>
          <p className="font-semibold text-white">{row.fullName}</p>
          <p className="text-xs text-slate-400">
            {row.email} • <span className="font-mono-data">{row.phone}</span>
          </p>
        </div>
      ),
    },
    {
      header: 'Role & Department',
      sortKey: 'role',
      render: (row) => (
        <div>
          <span className="inline-flex items-center gap-1 font-medium text-cyan-300">
            <Shield className="h-3.5 w-3.5" />
            {row.role}
          </span>
          <p className="text-xs text-slate-400">{row.department}</p>
        </div>
      ),
    },
    {
      header: 'Module Permissions',
      render: (row) => (
        <div className="flex max-w-xs flex-wrap gap-1">
          {(row.permissions || []).slice(0, 4).map((p) => (
            <span
              key={p}
              className="rounded-md border border-slate-700/80 bg-[#071021] px-2 py-0.5 text-[11px] text-slate-300"
            >
              {p}
            </span>
          ))}
          {(row.permissions || []).length > 4 && (
            <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 text-[11px] font-medium text-cyan-300">
              +{row.permissions.length - 4} more
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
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
            title="Edit employee"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Remove staff member ${row.fullName}?`)) deleteEmployee(row.id);
            }}
            className="rounded-lg border border-slate-700/70 bg-slate-800/50 p-1.5 text-slate-300 transition hover:border-rose-500/50 hover:text-rose-400"
            title="Delete employee"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  const activeStaff = employees.filter((e) => e.status === 'Active').length;
  const nocEngineers = employees.filter((e) => e.role === 'NOC Engineer').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Staff"
          value={employees.length}
          subtitle={`${activeStaff} active operators`}
          icon={UserCog}
          accent="cyan"
        />
        <StatCard
          title="NOC Engineers"
          value={nocEngineers}
          subtitle="24/7 Core & POP monitoring"
          icon={Shield}
          accent="emerald"
        />
        <StatCard
          title="Role Profiles"
          value={Object.keys(ROLE_DEFAULT_PERMS).length}
          subtitle="Granular RBAC module permissions"
          icon={UserCog}
          accent="blue"
        />
      </div>

      <DataTable
        title="ISP Staff & Permissions"
        subtitle="Assign operator roles and module-level access control"
        columns={columns}
        data={filteredEmployees}
        searchTerm={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search name, email, department..."
        filters={[
          {
            label: 'Role filter',
            value: roleFilter,
            onChange: setRoleFilter,
            options: [
              { value: 'All', label: 'All Roles' },
              ...Object.keys(ROLE_DEFAULT_PERMS).map((r) => ({ value: r, label: r })),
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
            Add Employee
          </button>
        }
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEmp ? `Edit Staff (${editingEmp.fullName})` : 'Add Staff Member'}
        subtitle="Configure employee profile, role assignment, and module permissions"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Full Name *</label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Eng. Hodan Maxamuud"
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
              {errors.fullName && <p className="mt-1 text-xs text-rose-400">{errors.fullName}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@netmanage.so"
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Phone *</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="font-mono-data w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
              {errors.phone && <p className="mt-1 text-xs text-rose-400">{errors.phone}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Role</label>
              <select
                value={form.role}
                onChange={(e) => handleRoleChange(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                {Object.keys(ROLE_DEFAULT_PERMS).map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Department</label>
            <input
              type="text"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-[#071021] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-slate-300">
              Module Permissions *
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {ALL_PERMISSIONS.map((perm) => {
                const checked = form.permissions.includes(perm);
                return (
                  <button
                    key={perm}
                    type="button"
                    onClick={() => togglePermission(perm)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${
                      checked
                        ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                        : 'border-slate-800 bg-[#071021] text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded border ${
                        checked
                          ? 'border-cyan-400 bg-cyan-400 text-slate-950'
                          : 'border-slate-600'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    {perm}
                  </button>
                );
              })}
            </div>
            {errors.permissions && (
              <p className="mt-1 text-xs text-rose-400">{errors.permissions}</p>
            )}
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
              {editingEmp ? 'Update Staff' : 'Add Employee'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
