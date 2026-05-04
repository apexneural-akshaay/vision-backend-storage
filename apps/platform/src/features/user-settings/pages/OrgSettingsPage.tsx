import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { HardDrive, Plus, Pencil, Trash2 } from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle, Button, Input, Select } from '@/components/user-shared'
import { useAuthStore } from '@/stores/user-auth.store'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import type { Industry } from '@/types'

const INDUSTRY_OPTIONS: { value: Industry; label: string }[] = [
  { value: 'retail',         label: 'Retail' },
  { value: 'manufacturing',  label: 'Manufacturing' },
  { value: 'warehouse',      label: 'Warehouse & Logistics' },
  { value: 'other',          label: 'Other' },
]

export const OrgSettingsPage = () => {
  const org    = useAuthStore(s => s.org)
  const regions = useHierarchyStore(s => s.regions)
  const addRegion    = useHierarchyStore(s => s.addRegion)
  const updateRegion = useHierarchyStore(s => s.updateRegion)

  const [orgName, setOrgName]       = useState(org?.name ?? '')
  const [industry, setIndustry]     = useState<Industry>(org?.industry ?? 'retail')
  const [newRegion, setNewRegion]   = useState('')
  const [editingId, setEditingId]   = useState<string | null>(null)
  const [editName, setEditName]     = useState('')

  const saveOrg = () => {
    toast.success('Organisation details saved')
  }

  const addNewRegion = () => {
    if (!newRegion.trim()) return
    addRegion({ orgId: org?.id ?? 'org-001', name: newRegion.trim() })
    setNewRegion('')
    toast.success('Region added')
  }

  const startEdit = (id: string, name: string) => {
    setEditingId(id)
    setEditName(name)
  }

  const saveEdit = () => {
    if (editingId) {
      updateRegion(editingId, { name: editName })
      setEditingId(null)
      toast.success('Region updated')
    }
  }

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      {/* Org details */}
      <Card>
        <CardHeader><CardTitle>Organisation Details</CardTitle></CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Organisation name"
              value={orgName}
              onChange={e => setOrgName(e.target.value)}
            />
            <Select
              label="Industry"
              value={industry}
              onChange={e => setIndustry(e.target.value as Industry)}
              options={INDUSTRY_OPTIONS}
            />
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={saveOrg}>Save</Button>
          </div>
        </CardBody>
      </Card>

      {/* Regions */}
      <Card>
        <CardHeader><CardTitle>Regions</CardTitle></CardHeader>
        <CardBody>
          <div className="mb-4 flex gap-2">
            <Input
              label=""
              value={newRegion}
              onChange={e => setNewRegion(e.target.value)}
              placeholder="New region name"
              onKeyDown={e => e.key === 'Enter' && addNewRegion()}
            />
            <div className="mt-0 flex items-end">
              <Button onClick={addNewRegion}>
                <Plus size={14} className="mr-1" />
                Add
              </Button>
            </div>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {regions.map(r => (
              <div key={r.id} className="flex items-center justify-between gap-3 py-2.5">
                {editingId === r.id ? (
                  <div className="flex flex-1 items-center gap-2">
                    <input
                      className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && saveEdit()}
                      autoFocus
                    />
                    <Button onClick={saveEdit}>Save</Button>
                    <button type="button" onClick={() => setEditingId(null)} className="cursor-pointer text-sm text-gray-500">Cancel</button>
                  </div>
                ) : (
                  <>
                    <span className="text-sm text-gray-700 dark:text-gray-300">{r.name}</span>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => startEdit(r.id, r.name)} className="cursor-pointer text-gray-400 hover:text-gray-600">
                        <Pencil size={14} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Retention link */}
      <Card>
        <CardHeader><CardTitle>Data Retention</CardTitle></CardHeader>
        <CardBody>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
              <HardDrive size={16} />
              Configure how long recordings and events are retained
            </div>
            <Link to="/app/settings/retention">
              <Button variant="secondary">Go to Retention</Button>
            </Link>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
