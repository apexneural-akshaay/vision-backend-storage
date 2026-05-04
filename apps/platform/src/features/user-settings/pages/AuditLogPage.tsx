import { useState, useMemo } from 'react'
import toast from 'react-hot-toast'
import { Download } from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle, Button, Select } from '@/components/user-shared'

interface AuditEntry {
  id: string
  userId: string
  userName: string
  action: string
  resource: string
  timestamp: Date
  ip: string
}

const sub = (days: number) => {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d
}

const MOCK_AUDIT: AuditEntry[] = [
  { id: '1',  userId: 'user-owner',  userName: 'Arjun Mehta',   action: 'Login',                resource: 'Auth',                    timestamp: sub(0), ip: '192.168.1.10' },
  { id: '2',  userId: 'user-sm-001', userName: 'Divya Reddy',   action: 'Camera renamed',        resource: 'Camera / Main Entrance',  timestamp: sub(0), ip: '192.168.1.22' },
  { id: '3',  userId: 'user-owner',  userName: 'Arjun Mehta',   action: 'Incident created',      resource: 'Incident #INC-010',       timestamp: sub(1), ip: '192.168.1.10' },
  { id: '4',  userId: 'user-rm-001', userName: 'Priya Sharma',  action: 'Zone edited',           resource: 'Zone / Dispatch Bay',     timestamp: sub(1), ip: '192.168.1.15' },
  { id: '5',  userId: 'user-owner',  userName: 'Arjun Mehta',   action: 'Mac paired',            resource: 'Mac / mac-hq-001',        timestamp: sub(2), ip: '192.168.1.10' },
  { id: '6',  userId: 'user-sm-001', userName: 'Divya Reddy',   action: 'Alert acknowledged',    resource: 'Alert #ALT-042',          timestamp: sub(2), ip: '192.168.1.22' },
  { id: '7',  userId: 'user-owner',  userName: 'Arjun Mehta',   action: 'Team member added',     resource: 'User / ravi@acme.com',    timestamp: sub(3), ip: '192.168.1.10' },
  { id: '8',  userId: 'user-rm-001', userName: 'Priya Sharma',  action: 'Report exported',       resource: 'Report / Weekly Safety',  timestamp: sub(4), ip: '192.168.1.15' },
  { id: '9',  userId: 'user-sm-001', userName: 'Divya Reddy',   action: 'Retention policy updated', resource: 'Settings / Retention', timestamp: sub(5), ip: '192.168.1.22' },
  { id: '10', userId: 'user-owner',  userName: 'Arjun Mehta',   action: 'Webhook created',       resource: 'Webhook / Slack Safety',  timestamp: sub(6), ip: '192.168.1.10' },
  { id: '11', userId: 'user-rm-001', userName: 'Priya Sharma',  action: 'Login',                 resource: 'Auth',                    timestamp: sub(7), ip: '192.168.1.15' },
  { id: '12', userId: 'user-owner',  userName: 'Arjun Mehta',   action: 'Org name updated',      resource: 'Settings / Organisation', timestamp: sub(8), ip: '192.168.1.10' },
]

const USER_OPTIONS = [
  { value: 'all', label: 'All users' },
  { value: 'user-owner',  label: 'Arjun Mehta' },
  { value: 'user-rm-001', label: 'Priya Sharma' },
  { value: 'user-sm-001', label: 'Divya Reddy' },
]

const RANGE_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: '7d',    label: 'Last 7 days' },
  { value: '30d',   label: 'Last 30 days' },
]

export const AuditLogPage = () => {
  const [userFilter,  setUserFilter]  = useState('all')
  const [rangeFilter, setRangeFilter] = useState('7d')

  const filtered = useMemo(() => {
    const now  = new Date()
    const days = rangeFilter === 'today' ? 0 : rangeFilter === '7d' ? 7 : 30
    const cutoff = new Date(now)
    cutoff.setDate(cutoff.getDate() - days)
    if (rangeFilter === 'today') cutoff.setHours(0, 0, 0, 0)

    return MOCK_AUDIT.filter(e => {
      const matchUser  = userFilter === 'all' || e.userId === userFilter
      const matchRange = e.timestamp >= cutoff
      return matchUser && matchRange
    })
  }, [userFilter, rangeFilter])

  const formatTs = (d: Date) =>
    d.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle>Audit Log</CardTitle>
            <Button
              variant="secondary"
              onClick={() => toast.success('Exported as CSV')}
            >
              <Download size={14} className="mr-1.5" />
              Export CSV
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          <div className="mb-4 flex flex-wrap gap-3">
            <div className="w-48">
              <Select
                label=""
                value={userFilter}
                onChange={e => setUserFilter(e.target.value)}
                options={USER_OPTIONS}
              />
            </div>
            <div className="w-40">
              <Select
                label=""
                value={rangeFilter}
                onChange={e => setRangeFilter(e.target.value)}
                options={RANGE_OPTIONS}
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm text-gray-400">No entries match the current filter.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left dark:border-gray-800">
                    <th className="pb-2 pr-4 font-medium text-gray-500">Time</th>
                    <th className="pb-2 pr-4 font-medium text-gray-500">User</th>
                    <th className="pb-2 pr-4 font-medium text-gray-500">Action</th>
                    <th className="pb-2 pr-4 font-medium text-gray-500">Resource</th>
                    <th className="pb-2 font-medium text-gray-500">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-900">
                  {filtered.map(e => (
                    <tr key={e.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/50">
                      <td className="py-2 pr-4 text-gray-400 whitespace-nowrap">{formatTs(e.timestamp)}</td>
                      <td className="py-2 pr-4 font-medium text-gray-800 dark:text-gray-200 whitespace-nowrap">{e.userName}</td>
                      <td className="py-2 pr-4 text-gray-700 dark:text-gray-300">{e.action}</td>
                      <td className="py-2 pr-4 text-gray-500 whitespace-nowrap">{e.resource}</td>
                      <td className="py-2 font-mono text-xs text-gray-400">{e.ip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
