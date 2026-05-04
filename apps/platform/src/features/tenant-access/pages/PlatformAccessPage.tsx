import { useEffect, useMemo, useState } from 'react';
import { Building2, UserPlus, Users, GitBranch, Plus, ShieldOff, ShieldCheck, KeyRound, Copy, Check } from 'lucide-react';
import { apiGet, apiPatch, apiPost } from '@/lib/api';
import { useSessionStore, ROLE_LABELS, type AnyRole } from '@vision/auth';
import { PageHeader, SectionCard, EmptyState } from '../components/PageHeader';
import { Tabs } from '../components/Tabs';
import { Modal } from '../components/Modal';
import { Button } from '../components/Button';
import { FormField, TextInput, Select } from '../components/FormField';
import { RolePill, StateBadge } from '../components/StatusPill';
import { notify } from '../components/Toast';

type PlatformRole = 'super_admin' | 'admin' | 'viewer';

interface Org {
  id: string;
  name: string;
  slug: string;
  org_code: string;
  is_active: boolean;
  created_at: string;
}

interface Branch {
  id: string;
  org_id: string;
  name: string;
  status: 'pending' | 'approved' | 'rejected';
  address?: string;
  timezone?: string;
  created_at: string;
}

interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: PlatformRole;
  is_active: boolean;
}

type TabId = 'orgs' | 'branches' | 'users';

export default function PlatformAccessPage() {
  const session = useSessionStore((s) => s.session);
  const role = session?.user.role as AnyRole | undefined;
  const isSuperAdmin = role === 'super_admin';

  const [tab, setTab] = useState<TabId>('orgs');
  const [orgs, setOrgs] = useState<Org[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [loading, setLoading] = useState(true);

  const [orgModalOpen, setOrgModalOpen] = useState(false);
  const [orgAdminModalOpen, setOrgAdminModalOpen] = useState(false);
  const [orgAdminTargetOrg, setOrgAdminTargetOrg] = useState<Org | null>(null);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [tokenModalOpen, setTokenModalOpen] = useState(false);
  const [tokenValue, setTokenValue] = useState('');
  const [tempPasswordModal, setTempPasswordModal] = useState<{ email: string; pass: string; emailSent?: boolean; emailError?: string } | null>(null);

  const pendingBranches = useMemo(
    () => branches.filter((b) => b.status === 'pending'),
    [branches],
  );

  async function loadAll() {
    setLoading(true);
    try {
      const [o, b, u] = await Promise.all([
        apiGet<Org[]>('/platform/orgs'),
        apiGet<Branch[]>('/platform/branches'),
        apiGet<PlatformUser[]>('/platform/users').catch(() => [] as PlatformUser[]),
      ]);
      setOrgs(o);
      setBranches(b);
      setUsers(u);
    } catch (e: any) {
      notify.error(e?.response?.data?.message ?? 'Failed to load access data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAll();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Access Control"
        description="Manage organizations, platform users, and branch approvals."
      />

      <Tabs
        active={tab}
        onChange={(id) => setTab(id as TabId)}
        tabs={[
          { id: 'orgs', label: 'Organizations', icon: <Building2 size={14} />, count: orgs.length },
          { id: 'branches', label: 'Branch Approvals', icon: <GitBranch size={14} />, count: pendingBranches.length },
          { id: 'users', label: 'Platform Users', icon: <Users size={14} />, count: users.length },
        ]}
      />

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading…</p>
      ) : (
        <>
          {tab === 'orgs' && (
            <OrgsTab
              orgs={orgs}
              isSuperAdmin={isSuperAdmin}
              onCreateOrg={() => setOrgModalOpen(true)}
              onCreateOrgAdmin={(o) => {
                setOrgAdminTargetOrg(o);
                setOrgAdminModalOpen(true);
              }}
            />
          )}
          {tab === 'branches' && (
            <BranchesTab
              branches={branches}
              orgs={orgs}
              isSuperAdmin={isSuperAdmin}
              onChange={loadAll}
              onTokenIssued={(t) => { setTokenValue(t); setTokenModalOpen(true); }}
            />
          )}
          {tab === 'users' && (
            <UsersTab
              users={users}
              isSuperAdmin={isSuperAdmin}
              onCreateUser={() => setUserModalOpen(true)}
              onChange={loadAll}
            />
          )}
        </>
      )}

      <CreateOrgModal
        open={orgModalOpen}
        onClose={() => setOrgModalOpen(false)}
        onCreated={() => { setOrgModalOpen(false); void loadAll(); }}
      />

      <CreateOrgAdminModal
        open={orgAdminModalOpen}
        org={orgAdminTargetOrg}
        onClose={() => setOrgAdminModalOpen(false)}
        onCreated={(out) => {
          setOrgAdminModalOpen(false);
          setTempPasswordModal({
            email: out.email,
            pass: out.temp_password,
            emailSent: out.email_sent,
            emailError: out.email_error,
          });
          void loadAll();
        }}
      />

      <CreatePlatformUserModal
        open={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        onCreated={() => { setUserModalOpen(false); void loadAll(); }}
      />

      <MacTokenModal open={tokenModalOpen} token={tokenValue} onClose={() => setTokenModalOpen(false)} />

      <Modal
        open={!!tempPasswordModal}
        onClose={() => setTempPasswordModal(null)}
        title="Org admin created"
        description="They must change their password on first login."
        footer={<Button onClick={() => setTempPasswordModal(null)}>Done</Button>}
      >
        {tempPasswordModal && (
          <div className="space-y-3">
            <CopyableField label="Email" value={tempPasswordModal.email} />
            <CopyableField label="Temporary password" value={tempPasswordModal.pass} mono />
            {tempPasswordModal.emailSent === true && (
              <p className="text-xs text-[var(--success)]">
                ✓ Credentials emailed to {tempPasswordModal.email}
              </p>
            )}
            {tempPasswordModal.emailSent === false && (
              <p className="text-xs text-[var(--warning)]">
                ⚠ Email failed to send{tempPasswordModal.emailError ? `: ${tempPasswordModal.emailError}` : ''}.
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

function OrgsTab({
  orgs,
  isSuperAdmin,
  onCreateOrg,
  onCreateOrgAdmin,
}: {
  orgs: Org[];
  isSuperAdmin: boolean;
  onCreateOrg: () => void;
  onCreateOrgAdmin: (o: Org) => void;
}) {
  return (
    <SectionCard
      title="Organizations"
      description="Each organization is an isolated tenant."
      actions={
        isSuperAdmin && (
          <Button icon={<Plus size={14} />} onClick={onCreateOrg}>
            New organization
          </Button>
        )
      }
      noPadding
    >
      {orgs.length === 0 ? (
        <EmptyState
          title="No organizations yet"
          description="Create your first client organization to begin onboarding."
          action={
            isSuperAdmin ? (
              <Button onClick={onCreateOrg}>Create organization</Button>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--surface-2)] text-left text-2xs uppercase tracking-wide text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">Slug</th>
                <th className="px-4 py-2.5">Code</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orgs.map((o) => (
                <tr key={o.id} className="border-t border-[var(--border-default)]">
                  <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">{o.name}</td>
                  <td className="px-4 py-2.5 text-[var(--text-secondary)]">{o.slug}</td>
                  <td className="px-4 py-2.5 font-mono text-2xs text-[var(--text-secondary)]">{o.org_code}</td>
                  <td className="px-4 py-2.5">
                    <StateBadge state={o.is_active ? 'active' : 'disabled'} />
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {isSuperAdmin && (
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={<UserPlus size={12} />}
                        onClick={() => onCreateOrgAdmin(o)}
                      >
                        Add admin
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
}

function BranchesTab({
  branches,
  orgs,
  isSuperAdmin,
  onChange,
  onTokenIssued,
}: {
  branches: Branch[];
  orgs: Org[];
  isSuperAdmin: boolean;
  onChange: () => void | Promise<void>;
  onTokenIssued: (t: string) => void;
}) {
  const orgName = (id: string) => orgs.find((o) => o.id === id)?.name ?? id.slice(0, 8);
  const [busy, setBusy] = useState<string | null>(null);

  const approve = async (id: string) => {
    setBusy(id);
    try {
      await apiPatch(`/platform/branches/${id}/approve`);
      notify.success('Branch approved');
      await onChange();
    } catch (e: any) {
      notify.error(e?.response?.data?.message ?? 'Approve failed');
    } finally {
      setBusy(null);
    }
  };
  const reject = async (id: string) => {
    setBusy(id);
    try {
      await apiPatch(`/platform/branches/${id}/reject`);
      notify.success('Branch rejected');
      await onChange();
    } catch (e: any) {
      notify.error(e?.response?.data?.message ?? 'Reject failed');
    } finally {
      setBusy(null);
    }
  };
  const issueToken = async (id: string) => {
    setBusy(id);
    try {
      const out = await apiPost<{ secret_token: string }>(`/platform/branches/${id}/mac-token`);
      onTokenIssued(out.secret_token);
    } catch (e: any) {
      notify.error(e?.response?.data?.message ?? 'Token issuance failed');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-4">
      <SectionCard
        title="Pending approvals"
        description="Approve org-submitted branches before they can be activated."
        noPadding
      >
        {branches.filter((b) => b.status === 'pending').length === 0 ? (
          <EmptyState title="No pending branches" description="New branch requests will appear here." />
        ) : (
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--surface-2)] text-left text-2xs uppercase tracking-wide text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-2.5">Branch</th>
                <th className="px-4 py-2.5">Organization</th>
                <th className="px-4 py-2.5">Address</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {branches.filter((b) => b.status === 'pending').map((b) => (
                <tr key={b.id} className="border-t border-[var(--border-default)]">
                  <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">{b.name}</td>
                  <td className="px-4 py-2.5 text-[var(--text-secondary)]">{orgName(b.org_id)}</td>
                  <td className="px-4 py-2.5 text-[var(--text-secondary)]">{b.address ?? '—'}</td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="flex justify-end gap-2">
                      {isSuperAdmin && (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => reject(b.id)}
                            loading={busy === b.id}
                          >
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => approve(b.id)}
                            loading={busy === b.id}
                          >
                            Approve
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </SectionCard>

      <SectionCard
        title="All branches"
        description="Approved branches can be issued a Mac Mini agent token."
        noPadding
      >
        {branches.length === 0 ? (
          <EmptyState title="No branches yet" />
        ) : (
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--surface-2)] text-left text-2xs uppercase tracking-wide text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-2.5">Branch</th>
                <th className="px-4 py-2.5">Org</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {branches.map((b) => (
                <tr key={b.id} className="border-t border-[var(--border-default)]">
                  <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">{b.name}</td>
                  <td className="px-4 py-2.5 text-[var(--text-secondary)]">{orgName(b.org_id)}</td>
                  <td className="px-4 py-2.5">
                    <StateBadge state={b.status} />
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {isSuperAdmin && b.status === 'approved' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={<KeyRound size={12} />}
                        onClick={() => issueToken(b.id)}
                        loading={busy === b.id}
                      >
                        Issue Mac token
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </SectionCard>
    </div>
  );
}

function UsersTab({
  users,
  isSuperAdmin,
  onCreateUser,
  onChange,
}: {
  users: PlatformUser[];
  isSuperAdmin: boolean;
  onCreateUser: () => void;
  onChange: () => void | Promise<void>;
}) {
  const [busy, setBusy] = useState<string | null>(null);

  const disable = async (id: string) => {
    if (!confirm('Disable this user? They will no longer be able to log in.')) return;
    setBusy(id);
    try {
      await apiPatch(`/platform/users/${id}/disable`);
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
      await apiPatch(`/platform/users/${id}/enable`);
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
      title="Platform users"
      description="Members of your team — admins and viewers."
      actions={
        isSuperAdmin && (
          <Button icon={<Plus size={14} />} onClick={onCreateUser}>
            New user
          </Button>
        )
      }
      noPadding
    >
      {users.length === 0 ? (
        <EmptyState
          title="No platform users yet"
          description={isSuperAdmin ? 'Add admins and viewers to your team.' : 'You do not have permission to view this list.'}
        />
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
                <td className="px-4 py-2.5">
                  <RolePill role={u.role} label={ROLE_LABELS[u.role]} />
                </td>
                <td className="px-4 py-2.5">
                  <StateBadge state={u.is_active ? 'active' : 'disabled'} />
                </td>
                <td className="px-4 py-2.5 text-right">
                  {isSuperAdmin && u.role !== 'super_admin' && (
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

function CreateOrgModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) {
      setName('');
      setSlug('');
    }
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await apiPost('/platform/orgs', { name: name.trim(), slug: slug.trim().toLowerCase() });
      notify.success(`Organization "${name}" created`);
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
      title="Create organization"
      description="Sets up a new tenant with full data isolation."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="create-org-form" loading={busy}>Create</Button>
        </>
      }
    >
      <form id="create-org-form" onSubmit={submit} className="space-y-3">
        <FormField label="Name" required>
          <TextInput
            placeholder="Acme Retail"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slug) setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''));
            }}
            required
          />
        </FormField>
        <FormField label="Slug" hint="Lower-case identifier; used in URLs and emails." required>
          <TextInput
            placeholder="acme-retail"
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase())}
            required
          />
        </FormField>
      </form>
    </Modal>
  );
}

function CreateOrgAdminModal({
  open,
  org,
  onClose,
  onCreated,
}: {
  open: boolean;
  org: Org | null;
  onClose: () => void;
  onCreated: (out: { email: string; temp_password: string; email_sent?: boolean; email_error?: string }) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (!open) { setName(''); setEmail(''); } }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!org) return;
    setBusy(true);
    try {
      const out = await apiPost<{ email: string; temp_password: string; email_sent?: boolean; email_error?: string }>(
        `/platform/orgs/${org.id}/org-admin`,
        { name, email },
      );
      notify.success('Org admin created');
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
      title="Add org admin"
      description={org ? `For ${org.name}.` : ''}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="create-org-admin-form" loading={busy}>Create & email password</Button>
        </>
      }
    >
      <form id="create-org-admin-form" onSubmit={submit} className="space-y-3">
        <FormField label="Full name" required>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Morgan" required />
        </FormField>
        <FormField label="Email" hint="A temporary password will be emailed to this address." required>
          <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="alex@acme.com" required />
        </FormField>
      </form>
    </Modal>
  );
}

function CreatePlatformUserModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pwRole, setPwRole] = useState<'admin' | 'viewer'>('admin');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) {
      setName(''); setEmail(''); setPassword(''); setPwRole('admin');
    }
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await apiPost('/platform/users', { name, email, password, role: pwRole });
      notify.success('Platform user created');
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
      title="Create platform user"
      description="Admins manage models and approvals; viewers are read-only."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="create-platform-user-form" loading={busy}>Create</Button>
        </>
      }
    >
      <form id="create-platform-user-form" onSubmit={submit} className="space-y-3">
        <FormField label="Full name" required>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} required />
        </FormField>
        <FormField label="Email" required>
          <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </FormField>
        <FormField label="Initial password" hint="User will be required to change on first login." required>
          <TextInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
        </FormField>
        <FormField label="Role" required>
          <Select value={pwRole} onChange={(e) => setPwRole(e.target.value as 'admin' | 'viewer')}>
            <option value="admin">Admin</option>
            <option value="viewer">Viewer</option>
          </Select>
        </FormField>
      </form>
    </Modal>
  );
}

function MacTokenModal({
  open,
  token,
  onClose,
}: {
  open: boolean;
  token: string;
  onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Mac Mini agent token"
      description="Save this token now — it cannot be retrieved later. Bake it into the agent's config.json before shipping the Mac Mini."
      footer={<Button onClick={onClose}>I have saved the token</Button>}
    >
      <CopyableField label="Secret token" value={token} mono />
      <p className="mt-3 text-xs text-[var(--warning)]">
        ⚠ This is the only time the plain token is shown. The server only stores a hash.
      </p>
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
        <Button variant="secondary" size="md" icon={copied ? <Check size={14} /> : <Copy size={14} />} onClick={copy}>
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
    </div>
  );
}
