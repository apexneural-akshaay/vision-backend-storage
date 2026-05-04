import { useState, type KeyboardEvent } from 'react'
import { X, Trash2, UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  Button,
  Input,
  Select,
  Avatar,
  Badge,
  Dialog,
} from '@/components/user-shared'
import { useSettingsStore } from '@/stores/settings.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { useRoleScope } from '@/hooks/useRoleScope'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { can } from '@/lib/roleGuard'
import { formatShortDate } from '@/lib/formatters'
import { ROLE_LABELS, type UserRole } from '@/types'

interface Invite {
  email: string
  role: UserRole
  regionId?: string
  branchId?: string
}

export const TeamPage = () => {
  const user = useAuthStore(s => s.user)
  const team = useSettingsStore(s => s.team)
  const inviteMember = useSettingsStore(s => s.inviteMember)
  const updateMember = useSettingsStore(s => s.updateMember)
  const removeMember = useSettingsStore(s => s.removeMember)
  const { filterMembers, branches } = useRoleScope()
  const allBranches = useHierarchyStore(s => s.branches)
  const regions = useHierarchyStore(s => s.regions)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [draftEmail, setDraftEmail] = useState('')
  const [draftRole, setDraftRole] = useState<UserRole>('Monitor')
  const [draftRegion, setDraftRegion] = useState<string>(user?.regionId ?? '')
  const [draftBranch, setDraftBranch] = useState<string>(user?.branchId ?? '')
  const [invites, setInvites] = useState<Invite[]>([])

  if (!user) return null

  const canInvite = can(user.role, 'view_all') || user.role === 'RegionManager' || user.role === 'StoreManager'
  const scopedMembers = filterMembers(team)

  // Determine which roles can be invited and defaults for scope
  const invitableRoles: UserRole[] = (() => {
    if (user.role === 'Owner') return ['RegionManager', 'StoreManager', 'Monitor']
    if (user.role === 'RegionManager') return ['StoreManager', 'Monitor']
    if (user.role === 'StoreManager') return ['Monitor']
    return []
  })()

  const addToInvites = () => {
    const email = draftEmail.trim()
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      toast.error('Enter a valid email')
      return
    }

    let regionId: string | undefined
    let branchId: string | undefined

    if (draftRole === 'RegionManager') {
      regionId = user.role === 'Owner' ? draftRegion : user.regionId
      if (!regionId) {
        toast.error('Select a region')
        return
      }
    } else {
      // StoreManager / Monitor need a branch
      branchId =
        user.role === 'StoreManager' ? user.branchId : draftBranch
      if (!branchId) {
        toast.error('Select a branch')
        return
      }
      regionId = allBranches.find(b => b.id === branchId)?.regionId
    }

    setInvites(prev => [...prev, { email, role: draftRole, regionId, branchId }])
    setDraftEmail('')
  }

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addToInvites()
    }
  }

  const sendInvites = () => {
    invites.forEach(i => inviteMember(i))
    toast.success(`Sent ${invites.length} invite${invites.length > 1 ? 's' : ''}`)
    setInvites([])
    setDialogOpen(false)
  }

  const availableRegions =
    user.role === 'Owner' ? regions : regions.filter(r => r.id === user.regionId)
  const availableBranches = (() => {
    if (user.role === 'Owner') return branches
    if (user.role === 'RegionManager') return branches.filter(b => b.regionId === user.regionId)
    return branches.filter(b => b.id === user.branchId)
  })()

  const canEditMembers = can(user.role, 'view_all') || user.role === 'RegionManager'

  return (
    <div className="flex max-w-4xl flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Team members</CardTitle>
          {canInvite && (
            <Button leftIcon={<UserPlus size={14} />} size="sm" onClick={() => setDialogOpen(true)}>
              Invite
            </Button>
          )}
        </CardHeader>
        <CardBody className="!p-0">
          {scopedMembers.length === 0 ? (
            <p className="px-5 py-6 text-center text-sm text-gray-500">
              No members visible.
            </p>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {scopedMembers.map(m => {
                const memBranch = allBranches.find(b => b.id === m.branchId)
                const memRegion = regions.find(r => r.id === (m.regionId ?? memBranch?.regionId))
                const scopeLabel =
                  m.role === 'Owner'
                    ? 'Organization'
                    : m.role === 'RegionManager'
                      ? memRegion?.name ?? 'Region'
                      : memBranch?.name ?? 'Branch'
                return (
                  <li key={m.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                    <Avatar name={m.name} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-gray-900 dark:text-gray-50">
                        {m.name}
                      </p>
                      <p className="truncate text-xs text-gray-500">{m.email}</p>
                    </div>
                    {m.status === 'pending' && <Badge tone="warning" size="sm">Pending</Badge>}
                    <Badge tone="brand">{ROLE_LABELS[m.role]}</Badge>
                    <Badge tone="neutral" size="sm">{scopeLabel}</Badge>
                    <span className="hidden text-xs text-gray-500 md:inline-block">
                      Joined {formatShortDate(m.joinedAt)}
                    </span>
                    {canEditMembers && m.id !== user.id && m.role !== 'Owner' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Remove ${m.name}?`)) {
                            removeMember(m.id)
                            toast.success('Member removed')
                          }
                        }}
                        aria-label={`Remove ${m.name}`}
                        className="cursor-pointer rounded-md p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </CardBody>
      </Card>

      {user.role === 'Monitor' && (
        <p className="text-xs text-gray-500">
          Monitors can't invite or manage team members.
        </p>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Invite team members"
        size="md"
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 md:flex-row md:items-end">
            <div className="flex-1">
              <Input
                label="Email"
                type="email"
                value={draftEmail}
                onChange={e => setDraftEmail(e.target.value)}
                onKeyDown={handleKey}
                placeholder="name@company.com"
              />
            </div>
            <div className="md:w-44">
              <Select
                label="Role"
                value={draftRole}
                onChange={e => setDraftRole(e.target.value as UserRole)}
                options={invitableRoles.map(r => ({ value: r, label: ROLE_LABELS[r] }))}
              />
            </div>
          </div>

          {/* Scope picker: depends on role */}
          {draftRole === 'RegionManager' && user.role === 'Owner' && (
            <Select
              label="Region"
              value={draftRegion}
              onChange={e => setDraftRegion(e.target.value)}
              options={[
                { value: '', label: 'Select region' },
                ...availableRegions.map(r => ({ value: r.id, label: r.name })),
              ]}
            />
          )}

          {(draftRole === 'StoreManager' || draftRole === 'Monitor') &&
            user.role !== 'StoreManager' && (
              <Select
                label="Branch"
                value={draftBranch}
                onChange={e => setDraftBranch(e.target.value)}
                options={[
                  { value: '', label: 'Select branch' },
                  ...availableBranches.map(b => ({ value: b.id, label: b.name })),
                ]}
              />
            )}

          <Button variant="secondary" onClick={addToInvites}>
            Add to list
          </Button>

          {invites.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {invites.map(i => (
                <li
                  key={i.email}
                  className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 py-1 pl-3 pr-1 text-sm dark:border-gray-800 dark:bg-gray-950"
                >
                  <span>{i.email}</span>
                  <Badge tone="brand" size="sm">{ROLE_LABELS[i.role]}</Badge>
                  <button
                    type="button"
                    onClick={() =>
                      setInvites(prev => prev.filter(p => p.email !== i.email))
                    }
                    aria-label={`Remove ${i.email}`}
                    className="cursor-pointer rounded-full p-1 text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                  >
                    <X size={12} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <Button onClick={sendInvites} disabled={invites.length === 0}>
            Send {invites.length || ''} invite{invites.length !== 1 ? 's' : ''}
          </Button>
        </div>
      </Dialog>
    </div>
  )
}
