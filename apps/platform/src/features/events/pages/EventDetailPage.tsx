import { useParams, useNavigate, Link } from 'react-router-dom'
import { useMemo } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight, Zap, MapPin, Clock, Camera as CameraIcon } from 'lucide-react'
import {
  Button,
  Badge,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  EmptyState,
} from '@/components/user-shared'
import { FeedbackButtons } from '../components/FeedbackButtons'
import { CreateIncidentButton } from '@/features/incidents/components/CreateIncidentButton'
import { useIncidentsStore } from '@/stores/incidents.store'
import { useEventsStore } from '@/stores/events.store'
import { formatDateTime, formatConfidence } from '@/lib/formatters'
import { PPE_LABELS } from '@/types'

export const EventDetailPage = () => {
  const { eventId } = useParams<{ eventId: string }>()
  const navigate = useNavigate()
  const events = useEventsStore(s => s.events)

  const index = useMemo(() => events.findIndex(e => e.id === eventId), [events, eventId])
  const event = index >= 0 ? events[index] : undefined

  if (!event) {
    return (
      <div className="p-6">
        <EmptyState icon={Zap} title="Event not found" description="It may have been removed." action={
          <Link to="/app/events"><Button variant="secondary">Back to events</Button></Link>
        } />
      </div>
    )
  }

  const prev = index > 0 ? events[index - 1] : null
  const next = index < events.length - 1 ? events[index + 1] : null

  return (
    <div>
      <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 md:px-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="cursor-pointer flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50 hover:text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="flex-1 text-lg font-semibold text-gray-900 dark:text-gray-50">
          Event Detail
        </h1>
        <div className="flex items-center gap-1">
          <Button
            variant="secondary"
            size="sm"
            disabled={!prev}
            onClick={() => prev && navigate(`/app/events/${prev.id}`)}
            leftIcon={<ChevronLeft size={14} />}
          >
            Prev
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={!next}
            onClick={() => next && navigate(`/app/events/${next.id}`)}
            rightIcon={<ChevronRight size={14} />}
          >
            Next
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-3 md:gap-6 md:p-6">
        <div className="md:col-span-2">
          <Card>
            <div className="relative aspect-video overflow-hidden rounded-t-xl bg-gradient-to-br from-gray-800 to-gray-950">
              <div className="absolute inset-0 flex items-center justify-center text-white/20">
                <Zap size={64} />
              </div>
              <div className="absolute right-3 top-3">
                <Badge tone={event.severity === 'critical' ? 'danger' : event.severity === 'warning' ? 'warning' : 'info'}>
                  {event.severity}
                </Badge>
              </div>
            </div>
            <CardBody>
              <p className="text-lg font-semibold capitalize text-gray-900 dark:text-gray-50">
                {event.type.replace(/_/g, ' ')}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-gray-500">
                <span className="inline-flex items-center gap-1">
                  <CameraIcon size={12} />
                  {event.cameraName}
                </span>
                {event.zoneName && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={12} />
                    {event.zoneName}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Clock size={12} />
                  {formatDateTime(event.timestamp)}
                </span>
              </div>
            </CardBody>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardBody>
              <dl className="text-sm">
                <Row label="Confidence" value={formatConfidence(event.confidence)} />
                <Row label="Detected" value={event.detectedObjects.join(', ') || '—'} />
                {event.missingPPE && event.missingPPE.length > 0 && (
                  <Row
                    label="Missing PPE"
                    value={event.missingPPE.map(p => PPE_LABELS[p]).join(', ')}
                  />
                )}
                <Row
                  label="Camera"
                  value={
                    <Link to={`/app/devices/${event.cameraId}`} className="text-brand-600 hover:underline">
                      {event.cameraName} →
                    </Link>
                  }
                />
              </dl>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Feedback</CardTitle>
            </CardHeader>
            <CardBody>
              <FeedbackButtons event={event} />
            </CardBody>
          </Card>

          <IncidentLink eventId={event.id} />
          <CreateIncidentButton
            source={{ kind: 'event', event }}
            variant="primary"
            size="md"
            fullWidth
            label="Create incident from this event"
          />
        </div>
      </div>
    </div>
  )
}

const IncidentLink = ({ eventId }: { eventId: string }) => {
  const incidents = useIncidentsStore(s => s.incidents)
  const linked = useMemo(() => incidents.filter(i => i.sourceEventId === eventId), [incidents, eventId])
  if (linked.length === 0) return null
  return (
    <Card>
      <CardHeader>
        <CardTitle>Linked incidents</CardTitle>
      </CardHeader>
      <CardBody className="!p-0">
        <ul className="divide-y divide-gray-100 dark:divide-gray-800">
          {linked.map(i => (
            <li key={i.id}>
              <Link
                to={`/app/incidents/${i.id}`}
                className="flex items-center justify-between gap-2 px-5 py-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <span className="truncate text-gray-900 dark:text-gray-50">{i.title}</span>
                <span className="shrink-0 text-xs text-gray-500">{i.status}</span>
              </Link>
            </li>
          ))}
        </ul>
      </CardBody>
    </Card>
  )
}

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex items-start justify-between gap-3 border-b border-gray-100 dark:border-gray-800 py-2 last:border-0">
    <dt className="text-xs text-gray-500">{label}</dt>
    <dd className="text-right text-gray-900 dark:text-gray-50">{value}</dd>
  </div>
)
