import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, AlertCircle, Clock, User, Download, Zap, Camera as CameraIcon, Bell } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  EmptyState,
} from '@/components/user-shared'
import { HierarchyBreadcrumb } from '@/components/hierarchy/HierarchyBreadcrumb'
import { IncidentStatusBadge, IncidentSeverityBadge } from '../components/IncidentStatusBadge'
import { ActionLogPanel } from '../components/ActionLogPanel'
import { useIncidentsStore } from '@/stores/incidents.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { formatDateTime, formatRelative } from '@/lib/formatters'

export const IncidentDetailPage = () => {
  const { incidentId } = useParams<{ incidentId: string }>()
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const incident = useIncidentsStore(s => s.incidents.find(i => i.id === incidentId))
  const close = useIncidentsStore(s => s.close)
  const reopen = useIncidentsStore(s => s.reopen)

  if (!incident) {
    return (
      <div className="p-6">
        <EmptyState
          icon={AlertCircle}
          title="Incident not found"
          action={
            <Link to="/app/incidents">
              <Button variant="secondary">Back to incidents</Button>
            </Link>
          }
        />
      </div>
    )
  }

  const handleClose = () => {
    if (!user) return
    if (!confirm('Close this incident? You can reopen it later if needed.')) return
    close(incident.id, user.id)
    toast.success('Incident closed')
  }

  const handleReopen = () => {
    reopen(incident.id)
    toast.success('Incident reopened')
  }

  const exportPdf = () => {
    // Mock PDF export — in production this would call a server endpoint
    toast.success('Incident report queued for PDF export')
  }

  return (
    <div>
      <div className="flex flex-col gap-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 md:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="cursor-pointer flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50 hover:text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-semibold text-gray-900 dark:text-gray-50">
              {incident.title}
            </h1>
            <HierarchyBreadcrumb
              regionId={incident.regionId}
              branchId={incident.branchId}
              macId={incident.macId}
              trail={[{ label: 'Incident' }]}
              className="mt-1"
            />
          </div>
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<Download size={14} />}
              onClick={exportPdf}
            >
              Export
            </Button>
            {incident.status === 'closed' ? (
              <Button size="sm" variant="secondary" onClick={handleReopen}>
                Reopen
              </Button>
            ) : (
              <Button size="sm" onClick={handleClose}>
                Mark closed
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-3 md:gap-6 md:p-6">
        <div className="flex flex-col gap-4 md:col-span-2">
          <Card>
            <CardBody>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <IncidentStatusBadge status={incident.status} />
                <IncidentSeverityBadge severity={incident.severity} />
                {incident.followUpRequired && incident.status !== 'closed' && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                    <Clock size={11} />
                    Follow-up by {incident.followUpDueAt ? formatDateTime(incident.followUpDueAt) : '—'}
                  </span>
                )}
              </div>
              <p className="whitespace-pre-line text-sm text-gray-700 dark:text-gray-200">
                {incident.description || '(No description)'}
              </p>
              {incident.workerIdentifier && (
                <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-700 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-200">
                  <User size={12} />
                  Worker: <span className="font-medium">{incident.workerIdentifier}</span>
                </p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Action log</CardTitle>
            </CardHeader>
            <CardBody>
              <ActionLogPanel incident={incident} />
            </CardBody>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardBody>
              <dl className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
                <Row label="Created by" value={incident.createdByName} />
                <Row
                  label="Created"
                  value={`${formatDateTime(incident.createdAt)} (${formatRelative(incident.createdAt)})`}
                />
                {incident.cameraName && (
                  <Row
                    label="Camera"
                    value={
                      <Link
                        to={`/app/devices/${incident.cameraId}`}
                        className="inline-flex items-center gap-1 text-brand-600 hover:underline"
                      >
                        <CameraIcon size={12} />
                        {incident.cameraName}
                      </Link>
                    }
                  />
                )}
                {incident.zoneName && <Row label="Zone" value={incident.zoneName} />}
                {incident.closedAt && (
                  <Row label="Closed" value={formatDateTime(incident.closedAt)} />
                )}
              </dl>
            </CardBody>
          </Card>

          {(incident.sourceAlertId || incident.sourceEventId) && (
            <Card>
              <CardHeader>
                <CardTitle>Source</CardTitle>
              </CardHeader>
              <CardBody className="!p-0">
                <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                  {incident.sourceAlertId && (
                    <li>
                      <Link
                        to="/app/alerts"
                        className="flex items-center gap-2 px-5 py-3 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-800"
                      >
                        <Bell size={14} className="text-brand-500" />
                        View source alert
                      </Link>
                    </li>
                  )}
                  {incident.sourceEventId && (
                    <li>
                      <Link
                        to={`/app/events/${incident.sourceEventId}`}
                        className="flex items-center gap-2 px-5 py-3 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-800"
                      >
                        <Zap size={14} className="text-brand-500" />
                        View source event
                      </Link>
                    </li>
                  )}
                </ul>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex items-start justify-between gap-3 py-2">
    <dt className="text-xs text-gray-500">{label}</dt>
    <dd className="text-right text-gray-900 dark:text-gray-50">{value}</dd>
  </div>
)
