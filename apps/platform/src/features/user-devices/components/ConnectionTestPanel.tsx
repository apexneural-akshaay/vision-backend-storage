import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Wifi,
  Video,
  Clock,
  ChevronRight,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button } from '@/components/user-shared'

export type TestResult =
  | { status: 'connecting' }
  | { status: 'success'; resolution: string; fps: number; codec: string; latencyMs: number }
  | { status: 'failure'; reason: string; suggestions: string[] }

interface ConnectionTestPanelProps {
  url: string
  onBack: () => void
  onConfirm: () => void
}

const runTest = (): Promise<TestResult> =>
  new Promise(resolve => {
    setTimeout(() => {
      if (Math.random() < 0.75) {
        resolve({
          status: 'success',
          resolution: Math.random() < 0.5 ? '1920×1080' : '1280×720',
          fps: Math.random() < 0.6 ? 25 : 15,
          codec: Math.random() < 0.7 ? 'H.264' : 'H.265',
          latencyMs: 80 + Math.floor(Math.random() * 120),
        })
      } else {
        const failures = [
          {
            reason: 'Connection refused (ECONNREFUSED)',
            suggestions: [
              'Check the IP address and port are correct',
              'Ensure the camera is powered on and on the same network',
              'Verify the RTSP port (default 554) is not blocked by a firewall',
            ],
          },
          {
            reason: 'Authentication failed (401 Unauthorized)',
            suggestions: [
              'Double-check the username and password',
              'Try default credentials: admin / admin or admin / 12345',
              'Reset the camera to factory settings if credentials are unknown',
            ],
          },
          {
            reason: 'Stream path not found (404)',
            suggestions: [
              'Verify the RTSP path — common paths: /stream1, /live/ch0, /h264/ch1/main/av_stream',
              "Check the camera manufacturer's documentation for the correct URL format",
            ],
          },
        ]
        const pick = failures[Math.floor(Math.random() * failures.length)]
        resolve({ status: 'failure', ...pick })
      }
    }, 2200)
  })

export const ConnectionTestPanel = ({ url, onBack, onConfirm }: ConnectionTestPanelProps) => {
  const [result, setResult] = useState<TestResult>({ status: 'connecting' })

  useEffect(() => {
    let cancelled = false
    setResult({ status: 'connecting' })
    runTest().then(r => { if (!cancelled) setResult(r) })
    return () => { cancelled = true }
  }, [url])

  const retry = () => {
    setResult({ status: 'connecting' })
    runTest().then(setResult)
  }

  return (
    <div className="flex flex-col gap-5">
      {/* URL banner */}
      <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 dark:bg-gray-800">
        <Wifi size={14} className="shrink-0 text-gray-400" />
        <span className="truncate font-mono text-xs text-gray-600 dark:text-gray-300">{url}</span>
      </div>

      {/* Status card */}
      {result.status === 'connecting' && (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-gray-200 py-10 dark:border-gray-800">
          <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-500/10">
            <Loader2 size={28} className="animate-spin text-brand-500" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-gray-900 dark:text-gray-50">Testing connection…</p>
            <p className="mt-1 text-sm text-gray-500">Reaching out to the camera stream</p>
          </div>
          <div className="flex gap-1">
            {[0, 1, 2, 3].map(i => (
              <span
                key={i}
                className="h-1.5 w-6 rounded-full bg-brand-200 dark:bg-brand-800 overflow-hidden relative"
              >
                <span
                  className="absolute inset-y-0 left-0 bg-brand-500 animate-pulse rounded-full"
                  style={{ animationDelay: `${i * 200}ms`, width: '100%' }}
                />
              </span>
            ))}
          </div>
        </div>
      )}

      {result.status === 'success' && (
        <div className="flex flex-col gap-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-800 dark:bg-emerald-950/20">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={24} className="shrink-0 text-emerald-500" />
            <div>
              <p className="font-semibold text-emerald-800 dark:text-emerald-300">
                Connection successful
              </p>
              <p className="text-sm text-emerald-600 dark:text-emerald-500">
                Stream is reachable and responding
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-lg bg-white p-3 dark:bg-gray-900 sm:grid-cols-4">
            <StreamStat icon={Video} label="Resolution" value={result.resolution} />
            <StreamStat icon={Clock} label="Frame rate" value={`${result.fps} fps`} />
            <StreamStat icon={Wifi} label="Codec" value={result.codec} />
            <StreamStat
              icon={ChevronRight}
              label="Latency"
              value={`${result.latencyMs} ms`}
              tone={result.latencyMs < 150 ? 'good' : 'warn'}
            />
          </div>
        </div>
      )}

      {result.status === 'failure' && (
        <div className="flex flex-col gap-4 rounded-xl border border-red-200 bg-red-50/50 p-5 dark:border-red-900 dark:bg-red-950/20">
          <div className="flex items-center gap-3">
            <XCircle size={24} className="shrink-0 text-red-500" />
            <div>
              <p className="font-semibold text-red-800 dark:text-red-300">Connection failed</p>
              <p className="font-mono text-xs text-red-600 dark:text-red-400">{result.reason}</p>
            </div>
          </div>

          <div className="rounded-lg bg-white p-3 dark:bg-gray-900">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
              <AlertTriangle size={11} />
              Suggestions
            </p>
            <ul className="flex flex-col gap-1.5">
              {result.suggestions.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gray-400" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between gap-3 border-t border-gray-100 pt-3 dark:border-gray-800">
        <Button variant="ghost" onClick={onBack}>
          ← Back
        </Button>
        <div className="flex items-center gap-2">
          {result.status === 'failure' && (
            <Button variant="secondary" leftIcon={<RefreshCw size={14} />} onClick={retry}>
              Retry
            </Button>
          )}
          {result.status === 'success' && (
            <Button onClick={onConfirm}>
              Add camera →
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

const StreamStat = ({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Video
  label: string
  value: string
  tone?: 'good' | 'warn'
}) => (
  <div className="flex flex-col gap-0.5">
    <p className="flex items-center gap-1 text-[11px] text-gray-500">
      <Icon size={10} />
      {label}
    </p>
    <p
      className={cn(
        'text-sm font-semibold',
        tone === 'good' && 'text-emerald-600 dark:text-emerald-400',
        tone === 'warn' && 'text-amber-600 dark:text-amber-400',
        !tone && 'text-gray-900 dark:text-gray-50',
      )}
    >
      {value}
    </p>
  </div>
)
