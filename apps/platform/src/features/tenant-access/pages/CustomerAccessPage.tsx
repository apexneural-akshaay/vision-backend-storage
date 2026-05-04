import { useEffect, useMemo, useState } from 'react';
import { Building2, Users, GitBranch, Plus, ShieldOff, ShieldCheck, Trash2 } from 'lucide-react';
import { apiGet, apiPatch, apiPost } from '@/lib/api';
import { useSessionStore, ROLE_LABELS, type AnyRole } from '@vision/auth';
import { PageHeader, SectionCard, EmptyState } from '../components/PageHeader';
import { Tabs } from '../components/Tabs';
import { Modal } from '../components/Modal';
import { Button } from '../components/Button';
import { FormField, TextInput, Select } from '../components/FormField';
import { RolePill, StateBadge } from '../components/StatusPill';
import { notify } from '../components/Toast';

interface Branch {
  id: string;
  name: string;
  status: 'pending' | 'approved' | 'rejected';
  address?: string;
  timezone?: string;
}

interface OrgUser {
  id: string;
  name: string;
  email: string;
  role: 'org_admin' | 'org_viewer';
  is_active: boolean;
}

type BranchRole = 'branch_admin' | 'branch_viewer';

interface BranchAssignment {
  branch_id: string;
  branch_name: string | null;
  role: BranchRole;
}

interface BranchUser {
  id: string;
  name: string;
  email: string;
  is_active: boolean;
  assignments: BranchAssignment[];
}

type TabId = 'branches' | 'org_users' | 'branch_users';

export default function CustomerAccessPage() {
  const session = useSessionStore((s) => s.session);
  const role = session?.user.role as AnyRole | undefined;
  const userType = session?.user.user_type;
  const isOrgAdmin = role === 'org_admin';
  const isBranchUser = userType === 'branch';

  const initialTab: TabId = isBranchUser ? 'branch_users' : 'branches';
  const [tab, setTab] = useState<TabId>(initialTab);

  const [branches, setBranches] = useState<Branch[]>([]);
  const [orgUsers, setOrgUsers] = useState<OrgUser[]>([]);
  const [branchUsers, setBranchUsers] = useState<BranchUser[]>([]);
  const [loading, setLoading] = useState(true);

  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [orgUserModalOpen, setOrgUserModalOpen] = useState(false);
  const [branchUserModalOpen, setBranchUserModalOpen] = useState(false);
  const [tempPassModal, setTempPassModal] = useState<{ email: string; pass: string; emailSent?: boolean; emailError?: string } | null>(null);

  const approvedBranches = useMemo(
    () => branches.filter((b) => b.status === 'approved'),
    [branches],
  );

  async function loadAll() {
    setLoading(true);
    try {
      if (isBranchUser) {
        // branch users only need their own branch users (read-only).
        const activeBranchId = useSessionStore.getState().activeBranchId;
        const bu = await apiGet<BranchUser[]>(`/org/users/branch?branch_id=${activeBranchId}`).catch(() => [] as BranchUser[]);
        setBranchUsers(bu);
      } else {
        const [b, ou, bu] = await Promise.all([
          apiGet<Branch[]>('/org/branches').catch(() => [] as Branch[]),
          apiGet<OrgUser[]>('/org/users').catch(() => [] as OrgUser[]),
          apiGet<BranchUser[]>('/org/users/branch').catch(() => [] as BranchUser[]),
        ]);
        setBranches(b);
        setOrgUsers(ou);
        setBranchUsers(bu);
      }
    } catch (e: any) {
      notify.error(e?.response?.data?.message ?? 'Failed to load');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAll();
  }, []);

  const tabs = useMemo(() => {
    if (isBranchUser) {
      return [{ id: 'branch_users' as const, label: 'Branch Team', icon: <Users size={14} />, count: branchUsers.length }];
    }
    return [
      { id: 'branches' as const, label: 'Branches', icon: <GitBranch size={14} />, count: branches.length },
      { id: 'org_users' as const, label: 'Organization Users', icon: <Building2 size={14} />, count: orgUsers.length },
      { id: 'branch_users' as const, label: 'Branch Users', icon: <Users size={14} />, count: branchUsers.length },
    ];
  }, [isBranchUser, branches, orgUsers, branchUsers]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={isBranchUser ? 'Branch Team' : 'Access Control'}
        description={
          isBranchUser
            ? 'Members assigned to your branch.'
            : 'Manage branches, org-level users, and branch staff.'
        }
      />

      <Tabs active={tab} onChange={(id) => setTab(id as TabId)} tabs={tabs} />

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading…</p>
      ) : (
        <>
          {tab === 'branches' && !isBranchUser && (
            <BranchesTab
              branches={branches}
              isOrgAdmin={isOrgAdmin}
              onCreate={() => setBranchModalOpen(true)}
            />
          )}
          {tab === 'org_users' && !isBranchUser && (
            <OrgUsersTab
              users={orgUsers}
              isOrgAdmin={isOrgAdmin}
              onCreate={() => setOrgUserModalOpen(true)}
              onChange={loadAll}
            />
          )}
          {tab === 'branch_users' && (
            <BranchUsersTab
              users={branchUsers}
              branches={approvedBranches}
              currentBranchId={useSessionStore.getState().activeBranchId ?? undefined}
              isOrgAdmin={isOrgAdmin}
              isBranchUser={isBranchUser}
              onCreate={() => setBranchUserModalOpen(true)}
              onChange={loadAll}
            />
          )}
        </>
      )}

      <CreateBranchModal
        open={branchModalOpen}
        onClose={() => setBranchModalOpen(false)}
        onCreated={() => { setBranchModalOpen(false); void loadAll(); }}
      />

      <CreateOrgUserModal
        open={orgUserModalOpen}
        onClose={() => setOrgUserModalOpen(false)}
        onCreated={(out) => {
          setOrgUserModalOpen(false);
          setTempPassModal({
            email: out.email,
            pass: out.temp_password,
            emailSent: out.email_sent,
            emailError: out.email_error,
          });
          void loadAll();
        }}
      />

      <CreateBranchUserModal
        open={branchUserModalOpen}
        onClose={() => setBranchUserModalOpen(false)}
        branches={approvedBranches}
        onCreated={(out) => {
          setBranchUserModalOpen(false);
          setTempPassModal({
            email: out.email,
            pass: out.temp_password,
            emailSent: out.email_sent,
            emailError: out.email_error,
          });
          void loadAll();
        }}
      />

      <Modal
        open={!!tempPassModal}
        onClose={() => setTempPassModal(null)}
        title="User created"
        description="The user must change their password on first login."
        footer={<Button onClick={() => setTempPassModal(null)}>Done</Button>}
      >
        {tempPassModal && (
          <div className="space-y-3">
            <CopyableField label="Email" value={tempPassModal.email} />
            <CopyableField label="Temporary password" value={tempPassModal.pass} mono />
            {tempPassModal.emailSent === true && (
              <p className="text-xs text-[var(--success)]">
                ✓ Credentials emailed to {tempPassModal.email}
              </p>
            )}
            {tempPassModal.emailSent === false && (
              <p className="text-xs text-[var(--warning)]">
                ⚠ Email failed to send{tempPassModal.emailError ? `: ${tempPassModal.emailError}` : ''}.
                Share the password manually.
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

// ── Tabs ─────────────────────────────────────────────────────────────────────

function BranchesTab({
  branches,
  isOrgAdmin,
  onCreate,
}: {
  branches: Branch[];
  isOrgAdmin: boolean;
  onCreate: () => void;
}) {
  return (
    <SectionCard
      title="Branches"
      description="Branches are submitted for platform approval before they go live."
      actions={
        isOrgAdmin && (
          <Button icon={<Plus size={14} />} onClick={onCreate}>
            New branch
          </Button>
        )
      }
      noPadding
    >
      {branches.length === 0 ? (
        <EmptyState
          title="No branches yet"
          description="Submit a branch to begin onboarding."
          action={isOrgAdmin ? <Button onClick={onCreate}>Submit branch</Button> : undefined}
        />
      ) : (
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--surface-2)] text-left text-2xs uppercase tracking-wide text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-2.5">Name</th>
              <th className="px-4 py-2.5">Address</th>
              <th className="px-4 py-2.5">Timezone</th>
              <th className="px-4 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody>
            {branches.map((b) => (
              <tr key={b.id} className="border-t border-[var(--border-default)]">
                <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">{b.name}</td>
                <td className="px-4 py-2.5 text-[var(--text-secondary)]">{b.address ?? '—'}</td>
                <td className="px-4 py-2.5 text-[var(--text-secondary)]">{b.timezone ?? 'UTC'}</td>
                <td className="px-4 py-2.5"><StateBadge state={b.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </SectionCard>
  );
}

function OrgUsersTab({
  users,
  isOrgAdmin,
  onCreate,
  onChange,
}: {
  users: OrgUser[];
  isOrgAdmin: boolean;
  onCreate: () => void;
  onChange: () => void | Promise<void>;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const disable = async (id: string) => {
    if (!confirm('Disable this user?')) return;
    setBusy(id);
    try {
      await apiPatch(`/org/users/${id}/disable`);
      notify.success('User disabled');
      await onChange();
    } catch (e: any) {
      notify.error(e?.response?.data?.message ?? 'Disable failed');
    } finally {
      setBusy(null);
    }
  };
  const enable = async (id: string) => {
    setBusy(id);
    try {
      await apiPatch(`/org/users/${id}/enable`);
      notify.success('User enabled');
      await onChange();
    } catch (e: any) {
      notify.error(e?.response?.data?.message ?? 'Enable failed');
    } finally {
      setBusy(null);
    }
  };

  return (
    <SectionCard
      title="Organization users"
      description="Org admins manage everything; org viewers are read-only."
      actions={
        isOrgAdmin && (
          <Button icon={<Plus size={14} />} onClick={onCreate}>
            New org user
          </Button>
        )
      }
      noPadding
    >
      {users.length === 0 ? (
        <EmptyState title="No org users yet" />
      ) : (
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--surface-2)] text-left text-2xs uppercase tracking-wide text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-2.5">Name</th>
              <th className="px-4 py-2.5">Email</th>
              <th className="px-4 py-2.5">Role</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-[var(--border-default)]">
                <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">{u.name}</td>
                <td className="px-4 py-2.5 text-[var(--text-secondary)]">{u.email}</td>
                <td className="px-4 py-2.5"><RolePill role={u.role} label={ROLE_LABELS[u.role]} /></td>
                <td className="px-4 py-2.5"><StateBadge state={u.is_active ? 'active' : 'disabled'} /></td>
                <td className="px-4 py-2.5 text-right">
                  {isOrgAdmin && (
                    u.is_active ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={<ShieldOff size={12} />}
                        onClick={() => disable(u.id)}
                        loading={busy === u.id}
                      >
                        Disable
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={<ShieldCheck size={12} />}
                        onClick={() => enable(u.id)}
                        loading={busy === u.id}
                      >
                        Enable
                      </Button>
                    )
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </SectionCard>
  );
}

function BranchUsersTab({
  users,
  branches,
  currentBranchId,
  isOrgAdmin,
  isBranchUser,
  onCreate,
  onChange,
}: {
  users: BranchUser[];
  branches: Branch[];
  currentBranchId?: string;
  isOrgAdmin: boolean;
  isBranchUser: boolean;
  onCreate: () => void;
  onChange: () => void | Promise<void>;
}) {
  const branchName = (id: string) => branches.find((b) => b.id === id)?.name ?? id.slice(0, 8);
  const [busy, setBusy] = useState<string | null>(null);
  const disable = async (id: string) => {
    if (!confirm('Disable this user?')) return;
    setBusy(id);
    try {
      await apiPatch(`/org/users/branch/${id}/disable`);
      notify.success('User disabled');
      await onChange();
    } catch (e: any) {
      notify.error(e?.response?.data?.message ?? 'Disable failed');
    } finally {
      setBusy(null);
    }
  };
  const enable = async (id: string) => {
    setBusy(id);
    try {
      await apiPatch(`/org/users/branch/${id}/enable`);
      notify.success('User enabled');
      await onChange();
    } catch (e: any) {
      notify.error(e?.response?.data?.message ?? 'Enable failed');
    } finally {
      setBusy(null);
    }
  };

  // branch_users only see users assigned to their currently active branch
  const visible = isBranchUser
    ? users.filter((u) => u.assignments.some((a) => a.branch_id === currentBranchId))
    : users;

  return (
    <SectionCard
      title={isBranchUser ? 'My branch team' : 'Branch users'}
      description={
        isBranchUser
          ? 'You are viewing your branch team.'
          : 'Branch admins manage devices and deployments; branch viewers are read-only.'
      }
      actions={
        isOrgAdmin && (
          <Button icon={<Plus size={14} />} onClick={onCreate}>
            New branch user
          </Button>
        )
      }
      noPadding
    >
      {visible.length === 0 ? (
        <EmptyState
          title="No branch users yet"
          description={isOrgAdmin ? 'Add staff who will manage cameras and deployments.' : undefined}
        />
      ) : (
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--surface-2)] text-left text-2xs uppercase tracking-wide text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-2.5">Name</th>
              <th className="px-4 py-2.5">Email</th>
              <th className="px-4 py-2.5">Branch assignments</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((u) => (
              <tr key={u.id} className="border-t border-[var(--border-default)] align-top">
                <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">{u.name}</td>
                <td className="px-4 py-2.5 text-[var(--text-secondary)]">{u.email}</td>
                <td className="px-4 py-2.5">
                  <div className="flex flex-col gap-1">
                    {u.assignments.length === 0 ? (
                      <span className="text-xs text-[var(--text-muted)]">No assignments</span>
                    ) : (
                      u.assignments.map((a) => (
                        <div key={a.branch_id} className="flex items-center gap-2">
                          <span className="text-[var(--text-secondary)]">
                            {a.branch_name ?? branchName(a.branch_id)}
                          </span>
                          <RolePill role={a.role} label={ROLE_LABELS[a.role]} />
                        </div>
                      ))
                    )}
                  </div>
                </td>
                <td className="px-4 py-2.5"><StateBadge state={u.is_active ? 'active' : 'disabled'} /></td>
                <td className="px-4 py-2.5 text-right">
                  {isOrgAdmin && (
                    u.is_active ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={<ShieldOff size={12} />}
                        onClick={() => disable(u.id)}
                        loading={busy === u.id}
                      >
                        Disable
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={<ShieldCheck size={12} />}
                        onClick={() => enable(u.id)}
                        loading={busy === u.id}
                      >
                        Enable
                      </Button>
                    )
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </SectionCard>
  );
}

// ── Modals ───────────────────────────────────────────────────────────────────

function CreateBranchModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [tz, setTz] = useState('UTC');
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (!open) { setName(''); setAddress(''); setTz('UTC'); } }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await apiPost('/org/branches', { name, address, timezone: tz });
      notify.success('Branch submitted for approval');
      onCreated();
    } catch (err: any) {
      notify.error(err?.response?.data?.message ?? 'Create failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Submit new branch"
      description="Branches need platform approval before they can be activated."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="create-branch-form" loading={busy}>Submit</Button>
        </>
      }
    >
      <form id="create-branch-form" onSubmit={submit} className="space-y-3">
        <FormField label="Branch name" required>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Banjara Hills" required />
        </FormField>
        <FormField label="Address">
          <TextInput value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Optional" />
        </FormField>
        <FormField label="Timezone" hint="Use IANA names like Asia/Kolkata">
          <TextInput value={tz} onChange={(e) => setTz(e.target.value)} placeholder="Asia/Kolkata" />
        </FormField>
      </form>
    </Modal>
  );
}

function CreateOrgUserModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (out: { email: string; temp_password: string; email_sent?: boolean; email_error?: string }) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pwRole, setPwRole] = useState<'org_admin' | 'org_viewer'>('org_viewer');
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (!open) { setName(''); setEmail(''); setPwRole('org_viewer'); } }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const out = await apiPost<{ email: string; temp_password: string; email_sent?: boolean; email_error?: string }>(
        '/org/users',
        { name, email, role: pwRole },
      );
      notify.success('Org user created');
      onCreated(out);
    } catch (err: any) {
      notify.error(err?.response?.data?.message ?? 'Create failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create organization user"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="create-org-user-form" loading={busy}>Create</Button>
        </>
      }
    >
      <form id="create-org-user-form" onSubmit={submit} className="space-y-3">
        <FormField label="Full name" required>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} required />
        </FormField>
        <FormField label="Email" required>
          <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </FormField>
        <FormField label="Role" required>
          <Select value={pwRole} onChange={(e) => setPwRole(e.target.value as any)}>
            <option value="org_admin">Org Admin</option>
            <option value="org_viewer">Org Viewer (read-only)</option>
          </Select>
        </FormField>
      </form>
    </Modal>
  );
}

interface AssignmentRow {
  branch_id: string;
  role: BranchRole;
}

function CreateBranchUserModal({
  open,
  branches,
  onClose,
  onCreated,
}: {
  open: boolean;
  branches: Branch[];
  onClose: () => void;
  onCreated: (out: { email: string; temp_password: string; email_sent?: boolean; email_error?: string }) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rows, setRows] = useState<AssignmentRow[]>([{ branch_id: '', role: 'branch_viewer' }]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) {
      setName('');
      setEmail('');
      setRows([{ branch_id: '', role: 'branch_viewer' }]);
    }
  }, [open]);

  const usedBranchIds = new Set(rows.map((r) => r.branch_id).filter(Boolean));
  const canAddMore = usedBranchIds.size < branches.length;

  const updateRow = (idx: number, patch: Partial<AssignmentRow>) => {
    setRows((rs) => rs.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };
  const addRow = () => {
    setRows((rs) => [...rs, { branch_id: '', role: 'branch_viewer' }]);
  };
  const removeRow = (idx: number) => {
    setRows((rs) => (rs.length > 1 ? rs.filter((_, i) => i !== idx) : rs));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Validate
    const cleaned = rows.filter((r) => r.branch_id);
    if (cleaned.length === 0) {
      notify.error('Add at least one branch assignment');
      return;
    }
    const ids = new Set<string>();
    for (const r of cleaned) {
      if (ids.has(r.branch_id)) {
        notify.error('Duplicate branch — each branch can only appear once');
        return;
      }
      ids.add(r.branch_id);
    }

    setBusy(true);
    try {
      const out = await apiPost<{ email: string; temp_password: string; email_sent?: boolean; email_error?: string }>(
        '/org/users/branch-user',
        { name, email, assignments: cleaned },
      );
      notify.success('Branch user created');
      onCreated(out);
    } catch (err: any) {
      notify.error(err?.response?.data?.message ?? 'Create failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create branch user"
      description="Assign one user to one or more branches with a role per branch."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="create-branch-user-form" loading={busy}>Create</Button>
        </>
      }
    >
      <form id="create-branch-user-form" onSubmit={submit} className="space-y-3">
        <FormField label="Full name" required>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} required />
        </FormField>
        <FormField label="Email" required>
          <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </FormField>

        <FormField label="Branch assignments" required hint="Add a row per branch. The same person can be admin in one branch and viewer in another.">
          <div className="space-y-2">
            {rows.map((row, idx) => {
              const availableBranches = branches.filter(
                (b) => b.id === row.branch_id || !usedBranchIds.has(b.id),
              );
              return (
                <div key={idx} className="flex items-start gap-2">
                  <div className="flex-1">
                    <Select
                      value={row.branch_id}
                      onChange={(e) => updateRow(idx, { branch_id: e.target.value })}
                      required
                    >
                      <option value="">Select branch…</option>
                      {availableBranches.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </Select>
                  </div>
                  <div className="w-44">
                    <Select
                      value={row.role}
                      onChange={(e) => updateRow(idx, { role: e.target.value as BranchRole })}
                    >
                      <option value="branch_admin">Branch Admin</option>
                      <option value="branch_viewer">Branch Viewer</option>
                    </Select>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeRow(idx)}
                    disabled={rows.length === 1}
                    aria-label="Remove assignment"
                    className="mt-1 inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-input)] border border-[var(--border-default)] bg-[var(--surface-2)] text-[var(--text-muted)] transition-colors hover:text-[var(--error)] disabled:opacity-40"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={<Plus size={12} />}
              onClick={addRow}
              disabled={!canAddMore}
            >
              Add another branch
            </Button>
          </div>
        </FormField>
      </form>
    </Modal>
  );
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function CopyableField({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };
  return (
    <div>
      <p className="mb-1 text-xs font-medium text-[var(--text-secondary)]">{label}</p>
      <div className="flex items-stretch gap-2">
        <div
          className={`flex-1 truncate rounded-[var(--radius-input)] border border-[var(--border-default)] bg-[var(--surface-2)] px-3 py-2 text-sm text-[var(--text-primary)] ${mono ? 'font-mono text-xs' : ''}`}
        >
          {value}
        </div>
        <Button variant="secondary" size="md" onClick={copy}>
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
    </div>
  );
}
