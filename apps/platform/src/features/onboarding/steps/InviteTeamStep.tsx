import { useState, type KeyboardEvent } from 'react'
import { ArrowRight, X, Users } from 'lucide-react'
import { Button, Input, Select } from '@/components/user-shared'
import { useSettingsStore } from '@/stores/settings.store'
import type { UserRole } from '@/types'
import { ROLE_LABELS } from '@/types'

interface InviteTeamStepProps {
  regionId: string
  branchId: string
  onNext: (count: number) => void
  onSkip: () => void
}

interface PendingInvite {
  email: string
  role: UserRole
}

export const InviteTeamStep = ({ regionId, branchId, onNext, onSkip }: InviteTeamStepProps) => {
  const invite = useSettingsStore(s => s.inviteMember)
  const [draftEmail, setDraftEmail] = useState('')
  const [draftRole, setDraftRole] = useState<UserRole>('StoreManager')
  const [invites, setInvites] = useState<PendingInvite[]>([])
  const [error, setError] = useState<string | null>(null)

  const addInvite = () => {
    const email = draftEmail.trim()
    if (!email) return
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError('Enter a valid email')
      return
    }
    if (invites.some(i => i.email === email)) {
      setError('Email already added')
      return
    }
    setInvites(prev => [...prev, { email, role: draftRole }])
    setDraftEmail('')
    setError(null)
  }

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addInvite()
    }
  }

  const submit = () => {
    invites.forEach(i => {
      invite({
        email: i.email,
        role: i.role,
        regionId: i.role === 'RegionManager' ? regionId : undefined,
        branchId: i.role === 'StoreManager' || i.role === 'Monitor' ? branchId : undefined,
      })
    })
    onNext(invites.length)
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-50">
          Invite your team
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Add Region Managers, Store Managers, and Monitors to distribute responsibility.
        </p>
      </div>

      <div className="flex flex-col gap-2 md:flex-row md:items-end">
        <div className="flex-1">
          <Input
            label="Email"
            type="email"
            value={draftEmail}
            onChange={e => {
              setDraftEmail(e.target.value)
              setError(null)
            }}
            onKeyDown={handleKey}
            placeholder="name@company.com"
            error={error ?? undefined}
          />
        </div>
        <div className="md:w-52">
          <Select
            label="Role"
            value={draftRole}
            onChange={e => setDraftRole(e.target.value as UserRole)}
            options={[
              { value: 'RegionManager', label: ROLE_LABELS.RegionManager },
              { value: 'StoreManager', label: ROLE_LABELS.StoreManager },
              { value: 'Monitor', label: ROLE_LABELS.Monitor },
            ]}
          />
        </div>
        <Button variant="secondary" onClick={addInvite} size="md">
          Add
        </Button>
      </div>

      {invites.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-200 py-8 text-center dark:border-gray-800">
          <Users size={20} className="text-gray-400" />
          <p className="text-sm text-gray-500">No invites yet — add one above</p>
        </div>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {invites.map(i => (
            <li
              key={i.email}
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 py-1 pl-3 pr-1 text-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <span className="text-gray-900 dark:text-gray-50">{i.email}</span>
              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                {ROLE_LABELS[i.role]}
              </span>
              <button
                type="button"
                onClick={() => setInvites(prev => prev.filter(p => p.email !== i.email))}
                aria-label={`Remove ${i.email}`}
                className="ml-1 cursor-pointer rounded-full p-1 text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                <X size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-2 pt-2 md:flex-row-reverse md:gap-3">
        <Button
          onClick={submit}
          size="lg"
          rightIcon={<ArrowRight size={16} />}
          fullWidth
          className="md:flex-1"
        >
          {invites.length > 0
            ? `Send ${invites.length} invite${invites.length > 1 ? 's' : ''} & continue`
            : 'Continue'}
        </Button>
        <Button variant="ghost" onClick={onSkip} size="lg" fullWidth className="md:flex-1">
          Skip for now
        </Button>
      </div>
    </div>
  )
}
