import { useState } from 'react'
import { Plus, AlertCircle, Search } from 'lucide-react'
import {
  PageHeader,
  Button,
  EmptyState,
  Input,
  Select,
  Dialog,
} from '@/components/user-shared'
import { IncidentRow } from '../components/IncidentRow'
import { IncidentForm } from '../components/IncidentForm'
import { useIncidentsStore } from '@/stores/incidents.store'
import { useRoleScope } from '@/hooks/useRoleScope'
import { useAuthStore } from '@/stores/user-auth.store'
import { useNavigate } from 'react-router-dom'
import type { Incident, IncidentStatus, IncidentSeverity } from '@/types'

export const IncidentsPage = () => {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const incidents = useIncidentsStore(s => s.incidents)
  const { regions, branches } = useRoleScope()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<IncidentStatus | ''>('')
  const [severityFilter, setSeverityFilter] = useState<IncidentSeverity | ''>('')
  const [regionFilter, setRegionFilter] = useState('')
  const [branchFilter, setBranchFilter] = useState('')

  if (!user) return null

  // Scope filter: Owner sees all, others limited by region/branch
  const inScope = (i: Incident): boolean => {
    if (user.role === 'Owner') return true
    if (user.role === 'RegionManager') return i.regionId === user.regionId
    return i.branchId === user.branchId
  }
  const scoped = incidents.filter(inScope)

  const filtered = scoped.filter(i => {
    if (statusFilter && i.status !== statusFilter) return false
    if (severityFilter && i.severity !== severityFilter) return false
    if (regionFilter && i.regionId !== regionFilter) return false
    if (branchFilter && i.branchId !== branchFilter) return false
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      if (
        !i.title.toLowerCase().includes(q) &&
        !i.description.toLowerCase().includes(q) &&
        !(i.cameraName ?? '').toLowerCase().includes(q)
      )
        return false
    }
    return true
  })

  const openCount = scoped.filter(i => i.status !== 'closed').length
  const followUpCount = scoped.filter(i => i.followUpRequired && i.status !== 'closed').length

  const branchesInScope = regionFilter
    ? branches.filter(b => b.regionId === regionFilter)
    : branches

  return (
    <div>
      <PageHeader back
        title="Incidents"
        description={`${openCount} open · ${followUpCount} awaiting follow-up`}
        actions={
          <Button leftIcon={<Plus size={16} />} onClick={() => setDialogOpen(true)}>
            New incident
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 md:grid-cols-5 md:px-6">
        <div className="md:col-span-2">
          <Input
            placeholder="Search title, description, camera"
            leftIcon={<Search size={14} />}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as IncidentStatus | '')}
          options={[
            { value: '', label: 'All statuses' },
            { value: 'open', label: 'Open' },
            { value: 'in_progress', label: 'In progress' },
            { value: 'closed', label: 'Closed' },
          ]}
        />
        <Select
          value={severityFilter}
          onChange={e => setSeverityFilter(e.target.value as IncidentSeverity | '')}
          options={[
            { value: '', label: 'All severities' },
            { value: 'minor', label: 'Minor' },
            { value: 'moderate', label: 'Moderate' },
            { value: 'serious', label: 'Serious' },
            { value: 'critical', label: 'Critical' },
          ]}
        />
        {user.role === 'Owner' ? (
          <Select
            value={regionFilter}
            onChange={e => {
              setRegionFilter(e.target.value)
              setBranchFilter('')
            }}
            options={[
              { value: '', label: 'All regions' },
              ...regions.map(r => ({ value: r.id, label: r.name })),
            ]}
          />
        ) : user.role === 'RegionManager' ? (
          <Select
            value={branchFilter}
            onChange={e => setBranchFilter(e.target.value)}
            options={[
              { value: '', label: 'All branches' },
              ...branchesInScope.map(b => ({ value: b.id, label: b.name })),
            ]}
          />
        ) : (
          <div />
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={AlertCircle}
            title={scoped.length === 0 ? 'No incidents yet' : 'No incidents match your filters'}
            description={
              scoped.length === 0
                ? 'Create an incident from an alert, event, or start a manual report.'
                : 'Try clearing some filters.'
            }
            action={
              scoped.length === 0 ? (
                <Button leftIcon={<Plus size={16} />} onClick={() => setDialogOpen(true)}>
                  New incident
                </Button>
              ) : null
            }
          />
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900">
          {filtered.map(i => (
            <IncidentRow key={i.id} incident={i} />
          ))}
        </div>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="New incident"
        size="lg"
      >
        <IncidentForm
          source={{
            kind: 'manual',
            branchId: user.branchId ?? '',
            regionId: user.regionId ?? '',
          }}
          onCreated={id => {
            setDialogOpen(false)
            navigate(`/app/incidents/${id}`)
          }}
          onCancel={() => setDialogOpen(false)}
        />
      </Dialog>
    </div>
  )
}
