'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Shield } from 'lucide-react';
import {
  Card,
  Button,
  Input,
  Badge,
  PageHeader,
  Modal,
  ConfirmDialog,
  Skeleton,
  ErrorBanner,
} from '@/components/ui/primitives';
import { useAdmin } from '@/components/admin/AdminContext';

interface RoleOption {
  id: string;
  name: string;
  displayName: string;
}

interface UserRecord {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  userRoles: { role: RoleOption }[];
}

export default function UsersPage() {
  const { user: currentUser, notify, hasPerm } = useAdmin();
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<UserRecord | null>(null);
  const [form, setForm] = useState({
    email: '',
    name: '',
    password: '',
    roleIds: [] as string[],
    isActive: true,
  });
  const [deleteTarget, setDeleteTarget] = useState<UserRecord | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/users', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load users.');
        return;
      }
      setUsers(data.users || []);
      setRoles(data.roles || []);
    } catch {
      setError('Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ email: '', name: '', password: '', roleIds: roles[0] ? [roles[0].id] : [], isActive: true });
    setModalOpen(true);
  };

  const openEdit = (u: UserRecord) => {
    setEditing(u);
    setForm({
      email: u.email,
      name: u.name,
      password: '',
      roleIds: u.userRoles.map((ur) => ur.role.id),
      isActive: u.isActive,
    });
    setModalOpen(true);
  };

  const toggleRole = (roleId: string) => {
    setForm((prev) => ({
      ...prev,
      roleIds: prev.roleIds.includes(roleId)
        ? prev.roleIds.filter((id) => id !== roleId)
        : [...prev.roleIds, roleId],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.roleIds.length === 0) {
      notify('error', 'Select at least one role.');
      return;
    }
    setSaving(true);
    try {
      const url = editing ? `/api/admin/users/${editing.id}` : '/api/admin/users';
      const payload = editing
        ? {
            name: form.name,
            roleIds: form.roleIds,
            isActive: form.isActive,
            ...(form.password ? { password: form.password } : {}),
          }
        : form;

      const res = await fetch(url, {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Failed to save user.');
        return;
      }
      notify('success', editing ? 'Administrator updated.' : 'Administrator created.');
      setModalOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${deleteTarget.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Delete failed.');
        return;
      }
      notify('success', 'Administrator deleted.');
      setDeleteTarget(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-80 w-full" />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Provision and manage campaign administrator accounts and role assignments."
        actions={
          hasPerm('users:create') && (
            <Button onClick={openCreate}>
              <Plus className="w-4 h-4" /> Create Admin User
            </Button>
          )
        }
      />

      <Card className="overflow-hidden">
        {/* Mobile Card List */}
        <div className="md:hidden divide-y divide-[#E6E6F2] dark:divide-[#26244C]">
          {users.map((u) => (
            <div key={u.id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#3D405C] dark:text-white truncate">{u.name}</p>
                  <p className="text-xs text-[#71748D] truncate">{u.email}</p>
                </div>
                <Badge variant={u.isActive ? 'success' : 'danger'}>
                  {u.isActive ? 'Active' : 'Suspended'}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {u.userRoles.map((ur) => (
                  <Badge key={ur.role.id} variant="brand">
                    <Shield className="w-3 h-3" /> {ur.role.name}
                  </Badge>
                ))}
              </div>
              <div className="pt-2 flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#71748D]">
                  Last login: {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : 'Never'}
                </span>
                <div className="flex items-center gap-1.5">
                  {hasPerm('users:edit') && (
                    <Button variant="outline" size="sm" onClick={() => openEdit(u)}>
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </Button>
                  )}
                  {hasPerm('users:delete') && u.id !== currentUser.id && (
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(u)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E6E6F2] dark:border-[#26244C] text-[11px] font-bold uppercase tracking-wider text-[#71748D]">
              <th className="py-3.5 px-5">User</th>
              <th className="py-3.5 px-4">Roles</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Last Login</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E6F2] dark:divide-[#26244C] text-sm">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-[#F7F7FC] dark:hover:bg-[#1F1D42]">
                <td className="py-3.5 px-5">
                  <p className="font-semibold text-[#3D405C] dark:text-white">{u.name}</p>
                  <p className="text-xs text-[#71748D]">{u.email}</p>
                </td>
                <td className="py-3.5 px-4">
                  <div className="flex flex-wrap gap-1.5">
                    {u.userRoles.map((ur) => (
                      <Badge key={ur.role.id} variant="brand">
                        <Shield className="w-3 h-3" /> {ur.role.name}
                      </Badge>
                    ))}
                  </div>
                </td>
                <td className="py-3.5 px-4">
                  <Badge variant={u.isActive ? 'success' : 'danger'}>
                    {u.isActive ? 'Active' : 'Suspended'}
                  </Badge>
                </td>
                <td className="py-3.5 px-4 text-xs text-[#71748D]">
                  {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'Never'}
                </td>
                <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-1.5">
                  {hasPerm('users:edit') && (
                    <Button variant="outline" size="sm" onClick={() => openEdit(u)}>
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </Button>
                  )}
                  {hasPerm('users:delete') && u.id !== currentUser.id && (
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(u)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Administrator' : 'Create Administrator'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Full Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          {!editing && (
            <Input label="Email Address" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          )}
          <Input
            label={editing ? 'Reset Password (leave blank to keep current)' : 'Password'}
            type="password"
            required={!editing}
            hint="Minimum 10 characters with uppercase, lowercase, and a number."
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#3D405C] dark:text-slate-200">
              Assigned Roles <span className="text-[#FF407B]">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {roles.map((r) => (
                <label
                  key={r.id}
                  className="flex items-center gap-2.5 p-2.5 rounded-md border border-[#E6E6F2] dark:border-[#26244C] text-xs cursor-pointer hover:bg-[#F7F7FC] dark:hover:bg-[#1F1D42]"
                >
                  <input
                    type="checkbox"
                    checked={form.roleIds.includes(r.id)}
                    onChange={() => toggleRole(r.id)}
                  />
                  <div>
                    <span className="font-bold block">{r.displayName}</span>
                    <span className="text-[10px] text-[#71748D]">{r.name}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              disabled={editing?.id === currentUser.id}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Account active (unchecking revokes all active sessions)
          </label>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#E6E6F2] dark:border-[#26244C]">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Save User' : 'Create User'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Administrator Account"
        message={`Permanently delete user "${deleteTarget?.email}"? Their audit log entries will remain preserved.`}
        confirmLabel="Delete User"
        loading={saving}
      />
    </div>
  );
}
