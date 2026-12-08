'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Plus, ShieldCheck, Save, Trash2 } from 'lucide-react';
import {
  Card,
  CardHeader,
  Button,
  Input,
  Textarea,
  Badge,
  PageHeader,
  Modal,
  ConfirmDialog,
  Skeleton,
  ErrorBanner,
} from '@/components/ui/primitives';
import { useAdmin } from '@/components/admin/AdminContext';

interface PermissionItem {
  id: string;
  module: string;
  action: string;
  code: string;
  description: string | null;
}

interface RoleItem {
  id: string;
  name: string;
  displayName: string;
  description: string | null;
  isSystem: boolean;
  rolePermissions: { permission: PermissionItem }[];
  _count: { userRoles: number };
}

export default function RolesPage() {
  const { notify, hasPerm } = useAdmin();
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [permissions, setPermissions] = useState<PermissionItem[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [selectedPermIds, setSelectedPermIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ name: '', displayName: '', description: '' });
  const [deleteTarget, setDeleteTarget] = useState<RoleItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/roles', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load roles.');
        return;
      }
      setRoles(data.roles || []);
      setPermissions(data.permissions || []);
      if (data.roles?.length > 0 && !selectedRoleId) {
        const first = data.roles[0] as RoleItem;
        setSelectedRoleId(first.id);
        setSelectedPermIds(first.rolePermissions.map((rp) => rp.permission.id));
      }
    } catch {
      setError('Failed to load RBAC matrix.');
    } finally {
      setLoading(false);
    }
  }, [selectedRoleId]);

  useEffect(() => {
    load();
  }, [load]);

  const selectRole = (r: RoleItem) => {
    setSelectedRoleId(r.id);
    setSelectedPermIds(r.rolePermissions.map((rp) => rp.permission.id));
  };

  const activeRole = roles.find((r) => r.id === selectedRoleId);

  const groupedPerms = permissions.reduce<Record<string, PermissionItem[]>>((acc, p) => {
    acc[p.module] = acc[p.module] || [];
    acc[p.module].push(p);
    return acc;
  }, {});

  const togglePerm = (id: string) => {
    if (activeRole?.name === 'SUPER_ADMIN') return;
    setSelectedPermIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const savePermissions = async () => {
    if (!activeRole) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/roles/${activeRole.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ permissionIds: selectedPermIds }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Failed to update role permissions.');
        return;
      }
      setRoles((prev) => prev.map((r) => (r.id === activeRole.id ? data.role : r)));
      notify('success', `Saved permission matrix for ${activeRole.name}.`);
    } finally {
      setSaving(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...createForm,
          name: createForm.name.toUpperCase(),
          permissionIds: permissions.filter((p) => p.code === 'dashboard:view').map((p) => p.id),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Failed to create role.');
        return;
      }
      notify('success', `Created role ${data.role.name}.`);
      setCreateOpen(false);
      setCreateForm({ name: '', displayName: '', description: '' });
      await load();
      selectRole(data.role);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/roles/${deleteTarget.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Delete failed.');
        return;
      }
      notify('success', 'Role deleted.');
      setDeleteTarget(null);
      setSelectedRoleId('');
      await load();
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-96 w-full" />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & RBAC Permissions"
        description="Configure backend-enforced module and action permissions for every administrative role."
        actions={
          hasPerm('roles:create') && (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="w-4 h-4" /> New Custom Role
            </Button>
          )
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Mobile Role Selector */}
        <div className="lg:hidden">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#71748D] mb-1.5">
            Select Role
          </label>
          <select
            value={selectedRoleId}
            onChange={(e) => {
              const found = roles.find((r) => r.id === e.target.value);
              if (found) selectRole(found);
            }}
            className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#151332] font-semibold"
          >
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.displayName} ({r.name})
              </option>
            ))}
          </select>
        </div>

        {/* Desktop Role List */}
        <Card className="hidden lg:block lg:col-span-4 overflow-hidden">
          <CardHeader title="Roles" subtitle={`${roles.length} configured`} />
          <div className="divide-y divide-[#E6E6F2] dark:divide-[#26244C]">
            {roles.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => selectRole(r)}
                className={`w-full text-left px-4 py-3.5 transition-colors flex items-start justify-between gap-2 ${
                  r.id === selectedRoleId
                    ? 'bg-[#E5E8FF]/60 dark:bg-[#242849] border-l-4 border-[#5969FF]'
                    : 'hover:bg-[#F7F7FC] dark:hover:bg-[#1F1D42]'
                }`}
              >
                <div>
                  <p className="text-sm font-bold text-[#3D405C] dark:text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#5969FF]" />
                    {r.displayName}
                  </p>
                  <p className="text-[11px] text-[#71748D] mt-0.5">{r.name} • {r._count.userRoles} user(s)</p>
                </div>
                {r.isSystem && <Badge variant="brand">System</Badge>}
              </button>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-8">
          {activeRole && (
            <>
              <CardHeader
                title={`${activeRole.displayName} (${activeRole.name})`}
                subtitle={activeRole.description || 'Configure module permissions below'}
                action={
                  <div className="flex items-center gap-2">
                    {!activeRole.isSystem && hasPerm('roles:delete') && (
                      <Button variant="danger" size="sm" onClick={() => setDeleteTarget(activeRole)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                    {activeRole.name !== 'SUPER_ADMIN' && hasPerm('roles:edit') && (
                      <Button size="sm" loading={saving} onClick={savePermissions}>
                        <Save className="w-3.5 h-3.5" /> Save Permissions
                      </Button>
                    )}
                  </div>
                }
              />
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(groupedPerms).map(([mod, perms]) => (
                  <div
                    key={mod}
                    className="p-4 rounded-lg border border-[#E6E6F2] dark:border-[#26244C] space-y-2"
                  >
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#5969FF]">
                      {mod}
                    </h4>
                    <div className="space-y-1.5">
                      {perms.map((p) => {
                        const checked =
                          activeRole.name === 'SUPER_ADMIN' || selectedPermIds.includes(p.id);
                        return (
                          <label
                            key={p.id}
                            className="flex items-center justify-between gap-2 text-xs cursor-pointer"
                          >
                            <span className="text-[#3D405C] dark:text-slate-200">{p.code}</span>
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={activeRole.name === 'SUPER_ADMIN' || !hasPerm('roles:edit')}
                              onChange={() => togglePerm(p.id)}
                            />
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Custom Role" maxWidth="max-w-lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Role Code (UPPER_SNAKE_CASE)" required placeholder="WARD_COORDINATOR" value={createForm.name} onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })} />
          <Input label="Display Name" required placeholder="Ward Coordinator" value={createForm.displayName} onChange={(e) => setCreateForm({ ...createForm, displayName: e.target.value })} />
          <Textarea label="Description" rows={2} value={createForm.description} onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Create Role</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Custom Role"
        message={`Delete custom role "${deleteTarget?.name}"?`}
        confirmLabel="Delete Role"
        loading={saving}
      />
    </div>
  );
}
