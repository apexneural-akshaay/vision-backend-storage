import { useState, useEffect, useRef, useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Server, Settings as Cog, FileText } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Tabs,
  type TabItem,
  Select,
} from '@/components/user-shared'
import { HierarchyBreadcrumb } from '@/components/hierarchy/HierarchyBreadcrumb'
import { MacStatusBadge } from '../components/MacStatusBadge'
import { MacCameraGrid } from '../components/MacCameraGrid'
import { PairMacDialog } from '../components/PairMacDialog'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { useCamerasStore } from '@/stores/cameras.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { can } from '@/lib/roleGuard'
import { formatRelative } from '@/lib/formatters'

type TabKey = 'status' | 'pair' | 'network' | 'agent'

const TABS: TabItem<TabKey>[] = [
  { value: 'status', label: 'Status' },
  { value: 'pair', label: 'Pair New Mac' },
  { value: 'network', label: 'Network' },
  { value: 'agent', label: 'Agent' },
]

const Sparkline = ({ points, color = '#6366F1' }: { points: number[]; color?: string }) => {
  if (points.length < 2) return <div className="h-12" />
  const max = Math.max(...points, 1)
  const min = Math.min(...points, 0)
  const range = max - min || 1
  const path = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * 100
      const y = 100 - ((p - min) / range) * 100
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
    })
    .join(' ')
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-12 w-full">
      <path d={path} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </svg>
  )
}

export const MacConnectivityPage = () => {
  const { macId } = useParams<{ macId: string }>()
  const navigate = useNavigate()
  const mac = useHierarchyStore(s => s.macs.find(m => m.id === macId))
  const updateMac = useHierarchyStore(s => s.updateMac)
  const allCameras = useCamerasStore(s => s.cameras)
  const cameras = useMemo(() => allCameras.filter(c => c.macId === macId), [allCameras, macId])
  const user = useAuthStore(s => s.user)
  const [tab, setTab] = useState<TabKey>('status')
  const [pairOpen, setPairOpen] = useState(false)

  const [cpuSeries, setCpuSeries] = useState<number[]>([])
  const [memSeries, setMemSeries] = useState<number[]>([])
  const [fps, setFps] = useState(180)
  const [threads, setThreads] = useState(6)
  const intervalRef = useRef<number | null>(null)

  const [ipDraft, setIpDraft] = useState(mac?.ipAddress ?? '')
  const [port, setPort] = useState('8443')
  const [connType, setConnType] = useState('local')
  const [pingResult, setPingResult] = useState<string | null>(null)
  const [pinging, setPinging] = useState(false)

  const [updating, setUpdating] = useState(false)
  const [updateProgress, setUpdateProgress] = useState(0)

  useEffect(() => {
    if (!mac) return
    const tick = () => {
      const jitter = (base: number, range = 6) =>
        Math.max(0, Math.min(100, base + (Math.random() - 0.5) * range))
      setCpuSeries(s => [...s, jitter(mac.cpuUsage)].slice(-30))
      setMemSeries(s => [...s, jitter(mac.memoryUsage)].slice(-30))
      setFps(180 + Math.floor((Math.random() - 0.5) * 20))
      setThreads(6 + Math.floor(Math.random() * 3))
    }
    tick()
    intervalRef.current = window.setInterval(tick, 5_000)
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current)
    }
  }, [mac?.cpuUsage, mac?.memoryUsage, mac])

  if (!mac) {
    return (
      <div className="p-6">
        <EmptyState
          icon={Server}
          title="Mac unit not found"
          action={
            <Link to="/app/macs">
              <Button variant="secondary">Back to Mac Units</Button>
            </Link>
          }
        />
      </div>
    )
  }

  if (!can(user?.role, 'manage_macs')) {
    return (
      <div className="p-6">
        <EmptyState
          icon={Cog}
          title="Not authorized"
          description="Only Owners, Region Managers, and Store Managers can configure Mac connectivity."
        />
      </div>
    )
  }

  const runPing = async () => {
    setPinging(true)
    setPingResult(null)
    await new Promise(r => setTimeout(r, 1200))
    const latency = Math.floor(Math.random() * 80) + 10
    setPingResult(`Reachable — ${latency}ms`)
    setPinging(false)
  }

  const saveNetwork = () => {
    if (!/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(ipDraft)) {
      toast.error('Enter a valid IP address')
      return
    }
    updateMac(mac.id, { ipAddress: ipDraft })
    toast.success('Network settings saved')
  }

  const updateAgent = async () => {
    setUpdating(true)
    setUpdateProgress(0)
    for (let i = 10; i <= 100; i += 10) {
      await new Promise(r => setTimeout(r, 250))
      setUpdateProgress(i)
    }
    updateMac(mac.id, { version: '2.5.0' })
    setUpdating(false)
    toast.success('Agent updated to v2.5.0')
  }

  const logLines = [
    `[${new Date().toISOString()}] vision-agent started — v${mac.version}`,
    '[boot] inference engine CoreML initialized',
    `[boot] ${cameras.length} cameras connected`,
    '[heartbeat] last ack 12s ago',
    '[stream] cam-01 25fps 1080p',
    '[stream] cam-02 25fps 1080p',
    `[inference] ${fps} frames/s over ${cameras.length} streams`,
    `[system] cpu=${mac.cpuUsage}% mem=${mac.memoryUsage}%`,
  ]

  return (
    <div>
      <div className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 md:px-6">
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
            <div className="flex items-center gap-2">
              <h1 className="truncate text-lg font-semibold text-gray-900 dark:text-gray-50">
                Connectivity · {mac.displayName}
              </h1>
              <MacStatusBadge status={mac.status} />
            </div>
            <HierarchyBreadcrumb
              regionId={mac.regionId}
              branchId={mac.branchId}
              macId={mac.id}
              trail={[{ label: 'Connectivity' }]}
              className="mt-1"
            />
          </div>
        </div>
        <div className="mt-3">
          <Tabs items={TABS} value={tab} onChange={setTab} />
        </div>
      </div>

      <div className="flex flex-col gap-4 p-4 md:gap-6 md:p-6">
        {tab === 'status' && (
          <>
            <Card>
              <CardHeader><CardTitle>Connection status</CardTitle></CardHeader>
              <CardBody>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  <Metric label="Last heartbeat" value={formatRelative(mac.lastHeartbeat)} />
                  <Metric label="IP address" value={<span className="font-mono text-sm">{mac.ipAddress}</span>} />
                  <Metric label="Latency" value="24ms" />
                  <Metric label="Agent" value={`v${mac.version}`} hint="Update available: v2.5.0" />
                </div>
              </CardBody>
            </Card>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>CPU (last 60s)</CardTitle>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-50">
                    {cpuSeries[cpuSeries.length - 1]?.toFixed(0) ?? '—'}%
                  </span>
                </CardHeader>
                <CardBody>
                  <Sparkline points={cpuSeries} />
                </CardBody>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Memory (last 60s)</CardTitle>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-50">
                    {memSeries[memSeries.length - 1]?.toFixed(0) ?? '—'}%
                  </span>
                </CardHeader>
                <CardBody>
                  <Sparkline points={memSeries} color="#10b981" />
                </CardBody>
              </Card>
              <Card>
                <CardHeader><CardTitle>Inference throughput</CardTitle></CardHeader>
                <CardBody>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-gray-50">
                    {fps} <span className="text-sm font-normal text-gray-500">frames/sec</span>
                  </p>
                  <p className="mt-1 text-xs text-gray-500">{threads} active inference threads</p>
                </CardBody>
              </Card>
              <Card>
                <CardHeader><CardTitle>Camera streams</CardTitle></CardHeader>
                <CardBody>
                  <MacCameraGrid mac={mac} cameras={cameras} />
                </CardBody>
              </Card>
            </div>
          </>
        )}

        {tab === 'pair' && (
          <Card>
            <CardHeader><CardTitle>Pair a new Mac</CardTitle></CardHeader>
            <CardBody>
              <ol className="flex flex-col gap-4 text-sm">
                <li>
                  <p className="font-medium text-gray-900 dark:text-gray-50">1. Install the agent</p>
                  <p className="mt-1 text-gray-500">
                    Download from{' '}
                    <span className="font-mono text-brand-600">vision.ai/agent</span>.
                  </p>
                </li>
                <li>
                  <p className="font-medium text-gray-900 dark:text-gray-50">2. Run the pairing command</p>
                  <p className="mt-1 text-gray-500">
                    You'll get a 6-digit code after clicking below.
                  </p>
                </li>
                <li>
                  <p className="font-medium text-gray-900 dark:text-gray-50">3. Name the Mac & assign to branch</p>
                  <p className="mt-1 text-gray-500">
                    Configure cameras once it appears online.
                  </p>
                </li>
              </ol>
              <div className="mt-5">
                <Button onClick={() => setPairOpen(true)}>
                  Start pairing
                </Button>
              </div>
            </CardBody>
          </Card>
        )}

        {tab === 'network' && (
          <Card>
            <CardHeader><CardTitle>Network settings</CardTitle></CardHeader>
            <CardBody>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input
                  label="IP address"
                  value={ipDraft}
                  onChange={e => setIpDraft(e.target.value)}
                />
                <Input
                  label="Port"
                  value={port}
                  onChange={e => setPort(e.target.value)}
                />
                <Select
                  label="Connection type"
                  value={connType}
                  onChange={e => setConnType(e.target.value)}
                  options={[
                    { value: 'local', label: 'Local Network' },
                    { value: 'vpn', label: 'VPN' },
                    { value: 'cloud', label: 'Cloud Relay' },
                  ]}
                />
                <div className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Ping test
                  </span>
                  <Button variant="secondary" onClick={runPing} loading={pinging}>
                    {pinging ? 'Pinging…' : 'Run ping test'}
                  </Button>
                  {pingResult && (
                    <p className="text-xs text-emerald-600 dark:text-emerald-400">{pingResult}</p>
                  )}
                </div>
              </div>
              <div className="mt-5 flex justify-end">
                <Button onClick={saveNetwork}>Save network settings</Button>
              </div>
            </CardBody>
          </Card>
        )}

        {tab === 'agent' && (
          <>
            <Card>
              <CardHeader><CardTitle>Agent version</CardTitle></CardHeader>
              <CardBody>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-gray-500">Current version</p>
                    <p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-gray-50">
                      v{mac.version}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">Latest: v2.5.0</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => toast.success('Restart command sent')}
                    >
                      Restart agent
                    </Button>
                    <Button onClick={updateAgent} loading={updating}>
                      {updating ? `Updating ${updateProgress}%` : 'Update agent'}
                    </Button>
                  </div>
                </div>
                {updating && (
                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                    <div
                      className="h-full bg-brand-500 transition-all"
                      style={{ width: `${updateProgress}%` }}
                    />
                  </div>
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  <span className="inline-flex items-center gap-2">
                    <FileText size={16} /> Agent logs (last 100 lines)
                  </span>
                </CardTitle>
              </CardHeader>
              <CardBody>
                <pre className="max-h-64 overflow-auto rounded-lg bg-gray-950 p-3 font-mono text-[11px] leading-relaxed text-emerald-300">
                  {logLines.join('\n')}
                </pre>
              </CardBody>
            </Card>
          </>
        )}
      </div>

      <PairMacDialog
        open={pairOpen}
        onClose={() => setPairOpen(false)}
        defaultBranchId={mac.branchId}
      />
    </div>
  )
}

interface MetricProps {
  label: string
  value: React.ReactNode
  hint?: string
}
const Metric = ({ label, value, hint }: MetricProps) => (
  <div>
    <p className="text-[11px] uppercase tracking-wide text-gray-400">{label}</p>
    <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-50">{value}</p>
    {hint && <p className="mt-0.5 text-[11px] text-gray-500">{hint}</p>}
  </div>
)
