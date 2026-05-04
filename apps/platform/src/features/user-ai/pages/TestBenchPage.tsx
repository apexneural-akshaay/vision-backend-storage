import { useState, useRef, useCallback, useMemo, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Upload, Play, ChevronDown, CheckCircle2, XCircle,
  AlertTriangle, SlidersHorizontal, FlaskConical, Clock,
  BarChart2, Trash2, Info, Sparkles, Rocket, Camera as CameraIcon,
} from 'lucide-react'
import { Button, Card, CardHeader, CardTitle, CardBody } from '@/components/user-shared'
import { useModelsStore } from '@/stores/models.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { useCamerasStore } from '@/stores/cameras.store'
import { useRoleScope } from '@/hooks/useRoleScope'
import type { AIModel, TestRun, TestDetection } from '@/types'

// Generates a data-URL SVG that simulates a CCTV camera feed
function makeCameraFeedDataUrl(cameraName: string, channel: number): string {
  const now = new Date()
  const ts = now.toLocaleTimeString('en-GB', { hour12: false })
  const date = now.toLocaleDateString('en-GB').replace(/\//g, '-')
  const svg = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" font-family="monospace">
  <rect width="640" height="360" fill="#0c0c0e"/>
  <!-- Grid lines -->
  <g stroke="#1a1a2e" stroke-width="1" opacity="0.6">
    ${Array.from({ length: 9 }, (_, i) => `<line x1="${(i + 1) * 64}" y1="0" x2="${(i + 1) * 64}" y2="360"/>`).join('')}
    ${Array.from({ length: 5 }, (_, i) => `<line x1="0" y1="${(i + 1) * 60}" x2="640" y2="${(i + 1) * 60}"/>`).join('')}
  </g>
  <!-- Scan-line effect -->
  ${Array.from({ length: 45 }, (_, i) => `<rect x="0" y="${i * 8}" width="640" height="1" fill="#000" opacity="0.18"/>`).join('')}
  <!-- Center silhouette (person) -->
  <ellipse cx="320" cy="195" rx="18" ry="22" fill="#1e2a1e" opacity="0.7"/>
  <rect x="303" y="217" width="34" height="48" rx="4" fill="#1e2a1e" opacity="0.7"/>
  <rect x="303" y="265" width="14" height="30" rx="3" fill="#1e2a1e" opacity="0.6"/>
  <rect x="323" y="265" width="14" height="30" rx="3" fill="#1e2a1e" opacity="0.6"/>
  <!-- Corner brackets -->
  <path d="M20 20 L20 40 M20 20 L40 20" stroke="#00ff88" stroke-width="2.5" fill="none"/>
  <path d="M620 20 L620 40 M620 20 L600 20" stroke="#00ff88" stroke-width="2.5" fill="none"/>
  <path d="M20 340 L20 320 M20 340 L40 340" stroke="#00ff88" stroke-width="2.5" fill="none"/>
  <path d="M620 340 L620 320 M620 340 L600 340" stroke="#00ff88" stroke-width="2.5" fill="none"/>
  <!-- LIVE badge -->
  <rect x="20" y="14" width="42" height="16" rx="3" fill="#ef4444" opacity="0.9"/>
  <text x="41" y="25" font-size="9" fill="white" text-anchor="middle" font-weight="bold">LIVE</text>
  <!-- Camera name -->
  <text x="72" y="25" font-size="10" fill="#00ff88" opacity="0.9">${cameraName.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>
  <!-- Channel -->
  <text x="20" y="345" font-size="9" fill="#00ff88" opacity="0.7">CH${String(channel).padStart(2, '0')}</text>
  <!-- Timestamp -->
  <text x="620" y="345" font-size="9" fill="#00ff88" opacity="0.7" text-anchor="end">${date} ${ts}</text>
  <!-- REC indicator -->
  <circle cx="606" cy="20" r="5" fill="#ef4444" opacity="0.85"/>
  <text x="596" y="24" font-size="9" fill="#ef4444" text-anchor="end" opacity="0.85">REC</text>
  <!-- Center reticle -->
  <circle cx="320" cy="180" r="30" fill="none" stroke="#00ff88" stroke-width="1" opacity="0.25" stroke-dasharray="4 4"/>
  <line x1="320" y1="148" x2="320" y2="156" stroke="#00ff88" stroke-width="1.5" opacity="0.4"/>
  <line x1="320" y1="204" x2="320" y2="212" stroke="#00ff88" stroke-width="1.5" opacity="0.4"/>
  <line x1="288" y1="180" x2="296" y2="180" stroke="#00ff88" stroke-width="1.5" opacity="0.4"/>
  <line x1="344" y1="180" x2="352" y2="180" stroke="#00ff88" stroke-width="1.5" opacity="0.4"/>
</svg>`
  return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`
}

const BBOX_COLORS = {
  violation: '#EF4444',
  compliant: '#10B981',
}

export const TestBenchPage = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const navState = (location.state ?? {}) as { modelId?: string; macId?: string; cameraId?: string }
  const fromDeploy = !!(navState.modelId && navState.cameraId)

  const allModels = useModelsStore(s => s.models)
  const models = useMemo(() => allModels.filter(m => m.status === 'active' || m.status === 'available'), [allModels])
  const testRuns = useModelsStore(s => s.testRuns)
  const saveTestRun = useModelsStore(s => s.saveTestRun)
  const clearTestRuns = useModelsStore(s => s.clearTestRuns)
  const user = useAuthStore(s => s.user)
  const allCameras = useCamerasStore(s => s.cameras)
  const { macs } = useRoleScope()

  const [selectedModelId, setSelectedModelId] = useState<string>(navState.modelId ?? models[0]?.id ?? '')
  const [selectedMacId, setSelectedMacId] = useState<string>(navState.macId ?? macs[0]?.id ?? '')
  const [selectedCameraId, setSelectedCameraId] = useState<string>(navState.cameraId ?? '')

  const camerasForMac = useMemo(
    () => allCameras.filter(c => c.macId === selectedMacId),
    [allCameras, selectedMacId],
  )
  const effectiveCameraId = selectedCameraId || camerasForMac[0]?.id || ''
  const [threshold, setThreshold] = useState(50)
  const [mediaFile, setMediaFile] = useState<string | null>(null)
  const [mediaName, setMediaName] = useState<string>('')
  const [isDragging, setIsDragging] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [activeRun, setActiveRun] = useState<TestRun | null>(testRuns[0] ?? null)
  const fileRef = useRef<HTMLInputElement>(null)

  const selectedModel = models.find(m => m.id === selectedModelId)
  const selectedCamera = allCameras.find(c => c.id === effectiveCameraId)

  // Auto-load camera feed simulation when arriving from deploy dialog
  useEffect(() => {
    if (fromDeploy && navState.cameraId) {
      const cam = allCameras.find(c => c.id === navState.cameraId)
      if (cam) {
        setMediaFile(makeCameraFeedDataUrl(cam.name, cam.channelNumber))
        setMediaName(`${cam.name} — Live Feed`)
        setActiveRun(null)
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleFile = (file: File) => {
    const url = URL.createObjectURL(file)
    setMediaFile(url)
    setMediaName(file.name)
    setActiveRun(null)
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file && (file.type.startsWith('image/') || file.type.startsWith('video/'))) {
      handleFile(file)
    }
  }, [])

  const runTest = async () => {
    if (!selectedModel) return
    setIsRunning(true)
    await new Promise(r => setTimeout(r, 1800))

    const mockRun = generateMockTestRun(selectedModel, threshold, mediaName || 'sample-scene.jpg', testRuns.length + 1, user?.name ?? 'Demo User')
    saveTestRun(mockRun)
    setActiveRun(mockRun)
    setIsRunning(false)
  }

  return (
    <div>
      <div className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-4 md:px-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-50">Test Bench</h1>
            <p className="mt-0.5 text-sm text-gray-500">
              Run AI models against sample images or video to validate before deploying.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 dark:border-brand-800 dark:bg-brand-500/10 dark:text-brand-300">
            <Sparkles size={11} />
            NEW
          </span>
        </div>
      </div>

      {/* Deploy-context banner */}
      {fromDeploy && selectedCamera && selectedModel && (
        <div className="mx-4 mt-4 flex items-center gap-3 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 dark:border-brand-800 dark:bg-brand-900/20 md:mx-6">
          <CameraIcon size={15} className="shrink-0 text-brand-600 dark:text-brand-400" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-brand-800 dark:text-brand-200">
              Testing <span className="font-bold">{selectedModel.name}</span> on{' '}
              <span className="font-bold">{selectedCamera.name}</span> feed
            </p>
            <p className="text-[10px] text-brand-600 dark:text-brand-400">
              Run the test below to validate detection before deploying
            </p>
          </div>
          <Button
            size="sm"
            leftIcon={<Rocket size={12} />}
            onClick={() => navigate('/app/ai/deployments')}
          >
            Deploy Now
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-3 md:gap-6 md:p-6">
        {/* Left: Setup panel */}
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>
                <SlidersHorizontal size={14} className="mr-1.5 inline text-brand-500" />
                Setup
              </CardTitle>
            </CardHeader>
            <CardBody>
              {/* Model selector */}
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                    Model
                  </label>
                  <div className="relative">
                    <select
                      value={selectedModelId}
                      onChange={e => setSelectedModelId(e.target.value)}
                      className="w-full cursor-pointer appearance-none rounded-lg border border-gray-200 bg-white px-3 py-2 pr-8 text-sm text-gray-900 focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-50"
                    >
                      {models.map(m => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  </div>
                </div>

                {selectedModel && (
                  <div className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                    <p className="font-medium text-gray-900 dark:text-gray-50">{selectedModel.name}</p>
                    <p className="mt-0.5">{selectedModel.accuracy}% accuracy · {selectedModel.inferenceSpeed}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {selectedModel.detects.slice(0, 3).map(d => (
                        <span key={d} className="rounded bg-white px-1.5 py-0.5 text-[10px] border border-gray-200 dark:bg-gray-700 dark:border-gray-600">{d}</span>
                      ))}
                    </div>
                  </div>
                )}

                <hr className="border-gray-100 dark:border-gray-800" />

                {/* MAC unit selector */}
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                    MAC Unit
                  </label>
                  <div className="relative">
                    <select
                      value={selectedMacId}
                      onChange={e => { setSelectedMacId(e.target.value); setSelectedCameraId('') }}
                      className="w-full cursor-pointer appearance-none rounded-lg border border-gray-200 bg-white px-3 py-2 pr-8 text-sm text-gray-900 focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-50"
                    >
                      {macs.length === 0 && <option value="">No MACs available</option>}
                      {macs.map(m => (
                        <option key={m.id} value={m.id}>{m.displayName}</option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  </div>
                </div>

                {/* Camera selector */}
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">
                    Camera
                  </label>
                  <div className="relative">
                    <select
                      value={effectiveCameraId}
                      onChange={e => setSelectedCameraId(e.target.value)}
                      disabled={camerasForMac.length === 0}
                      className="w-full cursor-pointer appearance-none rounded-lg border border-gray-200 bg-white px-3 py-2 pr-8 text-sm text-gray-900 focus:border-brand-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-50"
                    >
                      {camerasForMac.length === 0
                        ? <option value="">No cameras on this MAC</option>
                        : camerasForMac.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))
                      }
                    </select>
                    <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  </div>
                </div>

                {/* Confidence threshold */}
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      Confidence threshold
                    </label>
                    <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">{threshold}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={95}
                    step={5}
                    value={threshold}
                    onChange={e => setThreshold(Number(e.target.value))}
                    className="w-full cursor-pointer accent-brand-600"
                  />
                  <div className="flex justify-between text-[10px] text-gray-400">
                    <span>More detections</span>
                    <span>Higher precision</span>
                  </div>
                </div>
              </div>

              {/* Run history — inline to avoid dead space between cards */}
              {testRuns.length > 0 && (
                <>
                  <hr className="border-gray-100 dark:border-gray-800" />
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-medium text-gray-700 dark:text-gray-300">
                      <Clock size={13} className="text-gray-400" />
                      Run history
                    </span>
                    <button
                      onClick={clearTestRuns}
                      className="cursor-pointer text-[11px] text-gray-400 hover:text-red-500 transition-colors"
                    >
                      Clear
                    </button>
                  </div>
                  <ul className="-mx-4 divide-y divide-gray-100 dark:divide-gray-800">
                    {testRuns.slice(0, 8).map(run => (
                      <li key={run.id}>
                        <button
                          onClick={() => setActiveRun(run)}
                          className={`flex w-full cursor-pointer items-start justify-between gap-2 px-4 py-2.5 text-left text-xs hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                            activeRun?.id === run.id ? 'bg-brand-50 dark:bg-brand-950/30' : ''
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-gray-900 dark:text-gray-50">
                              #{run.runNumber} · {run.modelName.split(' ').slice(0, 2).join(' ')}
                            </p>
                            <p className="text-gray-400">{run.mediaName}</p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className={`font-semibold ${run.results.complianceRate >= 80 ? 'text-green-600' : run.results.complianceRate >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                              {run.results.complianceRate.toFixed(0)}%
                            </p>
                            <p className="text-gray-400">{run.results.totalDetections} det.</p>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Center: Canvas */}
        <div className="flex flex-col gap-4">
          {/* Upload / Canvas */}
          <div
            className={`relative overflow-hidden rounded-xl border-2 transition-colors ${
              isDragging
                ? 'border-brand-400 bg-brand-50 dark:bg-brand-950/30'
                : 'border-dashed border-gray-300 bg-white dark:border-gray-700 dark:bg-gray-900'
            }`}
            style={{ aspectRatio: '16/9' }}
            onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            {mediaFile ? (
              <>
                <img
                  src={mediaFile}
                  alt="Test media"
                  className="h-full w-full object-contain"
                />
                {/* Bounding boxes overlay */}
                {activeRun && (
                  <BBoxOverlay
                    detections={activeRun.results.detections.filter(d => d.confidence >= threshold)}
                  />
                )}
                {isRunning && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <p className="mt-3 text-sm font-medium text-white">Running inference…</p>
                  </div>
                )}
              </>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                  <Upload size={20} className="text-gray-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Drop an image or video here
                  </p>
                  <p className="mt-0.5 text-xs text-gray-400">or click to browse</p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => fileRef.current?.click()}
                >
                  Browse files
                </Button>
              </div>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*,video/*"
              className="hidden"
              onChange={e => {
                const f = e.target.files?.[0]
                if (f) handleFile(f)
              }}
            />
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            {mediaFile && (
              <button
                onClick={() => { setMediaFile(null); setMediaName(''); setActiveRun(null) }}
                className="cursor-pointer rounded-lg border border-gray-200 bg-white p-2 text-gray-400 hover:text-red-500 dark:border-gray-700 dark:bg-gray-900 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            )}
            <Button
              className="flex-1"
              onClick={runTest}
              disabled={!mediaFile || isRunning || !selectedModelId}
              leftIcon={isRunning
                ? <span className="h-3.5 w-3.5 animate-spin rounded-full border border-white border-t-transparent" />
                : <Play size={14} />
              }
            >
              {isRunning ? 'Running…' : 'Run Test'}
            </Button>
            {mediaFile && (
              <button
                onClick={() => fileRef.current?.click()}
                className="cursor-pointer rounded-lg border border-gray-200 bg-white p-2 text-gray-400 hover:text-gray-700 dark:border-gray-700 dark:bg-gray-900 transition-colors"
              >
                <Upload size={16} />
              </button>
            )}
          </div>

          {/* Detection legend */}
          {activeRun && (
            <div className="flex flex-wrap gap-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: BBOX_COLORS.violation }} />
                Violation
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: BBOX_COLORS.compliant }} />
                Compliant
              </span>
              <span className="ml-auto text-gray-400">
                {activeRun.results.detections.filter(d => d.confidence >= threshold).length} shown (≥{threshold}%)
              </span>
            </div>
          )}
        </div>

        {/* Right: Results */}
        <div className="flex flex-col gap-4">
          {activeRun ? (
            <>
              {/* Summary stats */}
              <Card>
                <CardHeader>
                  <CardTitle>
                    <BarChart2 size={14} className="mr-1.5 inline text-brand-500" />
                    Run #{activeRun.runNumber} Results
                  </CardTitle>
                </CardHeader>
                <CardBody>
                  <div className="grid grid-cols-2 gap-3">
                    <ResultStat
                      label="Compliance"
                      value={`${activeRun.results.complianceRate.toFixed(1)}%`}
                      color={activeRun.results.complianceRate >= 80 ? 'green' : activeRun.results.complianceRate >= 50 ? 'amber' : 'red'}
                    />
                    <ResultStat label="Detections" value={activeRun.results.totalDetections.toString()} color="blue" />
                    <ResultStat label="Violations" value={activeRun.results.violations.toString()} color={activeRun.results.violations > 0 ? 'red' : 'green'} />
                    <ResultStat label="Avg Conf." value={`${activeRun.results.avgConfidence.toFixed(1)}%`} color="gray" />
                  </div>

                  {/* Compliance bar */}
                  <div className="mt-3">
                    <div className="h-2.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                      <div
                        className={`h-full rounded-full transition-all ${
                          activeRun.results.complianceRate >= 80 ? 'bg-green-500' :
                          activeRun.results.complianceRate >= 50 ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${activeRun.results.complianceRate}%` }}
                      />
                    </div>
                  </div>
                </CardBody>
              </Card>

              {/* Zone results */}
              {activeRun.results.zoneResults.length > 0 && (
                <Card>
                  <CardHeader><CardTitle>By Zone</CardTitle></CardHeader>
                  <CardBody className="!p-0">
                    <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                      {activeRun.results.zoneResults.map(z => (
                        <li key={z.zoneId} className="flex items-center justify-between px-4 py-2.5 text-xs">
                          <span className="font-medium text-gray-900 dark:text-gray-50">{z.zoneName}</span>
                          <div className="flex items-center gap-2 text-gray-500">
                            <span>{z.detections} det.</span>
                            <span className={`font-semibold ${z.complianceRate >= 80 ? 'text-green-600' : z.complianceRate >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                              {z.complianceRate.toFixed(0)}%
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </CardBody>
                </Card>
              )}

              {/* Detections list */}
              <Card>
                <CardHeader><CardTitle>Detections</CardTitle></CardHeader>
                <CardBody className="!p-0">
                  <ul className="max-h-52 divide-y divide-gray-100 overflow-y-auto dark:divide-gray-800">
                    {activeRun.results.detections
                      .filter(d => d.confidence >= threshold)
                      .map(d => (
                        <li key={d.id} className="flex items-center gap-3 px-4 py-2 text-xs">
                          {d.isViolation
                            ? <XCircle size={13} className="shrink-0 text-red-500" />
                            : <CheckCircle2 size={13} className="shrink-0 text-green-500" />
                          }
                          <span className="flex-1 truncate text-gray-900 dark:text-gray-50">{d.label}</span>
                          {d.inZone && <span className="shrink-0 text-gray-400">{d.inZone}</span>}
                          <span className={`shrink-0 font-medium tabular-nums ${d.confidence >= 90 ? 'text-green-600' : d.confidence >= 70 ? 'text-amber-600' : 'text-red-600'}`}>
                            {d.confidence}%
                          </span>
                        </li>
                      ))
                    }
                  </ul>
                </CardBody>
              </Card>

              {/* Recommendations */}
              {activeRun.results.recommendations.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>
                      <Info size={14} className="mr-1.5 inline text-brand-500" />
                      Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardBody>
                    <ul className="space-y-2">
                      {activeRun.results.recommendations.map((r, i) => (
                        <li key={i} className="flex gap-2 text-xs text-gray-600 dark:text-gray-400">
                          <AlertTriangle size={12} className="mt-0.5 shrink-0 text-amber-500" />
                          {r}
                        </li>
                      ))}
                    </ul>
                  </CardBody>
                </Card>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-gray-200 py-12 text-center dark:border-gray-800">
              <FlaskConical size={28} className="text-gray-300 dark:text-gray-600" />
              <p className="text-sm text-gray-500">Results will appear here after running a test.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const BBoxOverlay = ({ detections }: { detections: TestDetection[] }) => (
  <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1 1" preserveAspectRatio="none">
    {detections.map(d => (
      <g key={d.id}>
        <rect
          x={d.bbox.x}
          y={d.bbox.y}
          width={d.bbox.w}
          height={d.bbox.h}
          fill="none"
          stroke={d.isViolation ? BBOX_COLORS.violation : BBOX_COLORS.compliant}
          strokeWidth={0.004}
          strokeDasharray={d.isViolation ? undefined : '0.012 0.006'}
        />
        <rect
          x={d.bbox.x}
          y={d.bbox.y - 0.04}
          width={Math.max(d.bbox.w, 0.12)}
          height={0.04}
          fill={d.isViolation ? BBOX_COLORS.violation : BBOX_COLORS.compliant}
          fillOpacity={0.85}
        />
        <text
          x={d.bbox.x + 0.005}
          y={d.bbox.y - 0.012}
          fontSize={0.025}
          fill="white"
          fontFamily="monospace"
        >
          {d.label} {d.confidence}%
        </text>
      </g>
    ))}
  </svg>
)

const ResultStat = ({ label, value, color }: { label: string; value: string; color: string }) => {
  const colorMap: Record<string, string> = {
    green: 'text-green-600 dark:text-green-400',
    red: 'text-red-600 dark:text-red-400',
    amber: 'text-amber-600 dark:text-amber-400',
    blue: 'text-brand-600 dark:text-brand-400',
    gray: 'text-gray-700 dark:text-gray-300',
  }
  return (
    <div className="rounded-lg bg-gray-50 px-3 py-2 text-center dark:bg-gray-800">
      <p className="text-[10px] uppercase tracking-wider text-gray-500">{label}</p>
      <p className={`mt-0.5 text-base font-bold ${colorMap[color]}`}>{value}</p>
    </div>
  )
}

function generateMockTestRun(model: AIModel, threshold: number, mediaName: string, runNumber: number, ranBy: string): TestRun {
  const seed = model.id.charCodeAt(model.id.length - 1)
  const totalDetections = 5 + (seed % 7)
  const violations = Math.floor(totalDetections * (0.2 + (seed % 5) * 0.08))
  const compliant = totalDetections - violations
  const complianceRate = (compliant / totalDetections) * 100
  const avgConfidence = 82 + (seed % 15)

  const detections: TestDetection[] = Array.from({ length: totalDetections }, (_, i) => {
    const isViolation = i < violations
    const conf = threshold + Math.floor(Math.random() * (95 - threshold))
    return {
      id: `d${i}`,
      label: isViolation ? model.detects.find(d => d.startsWith('No') || d.includes('Violation') || d.includes('Near')) ?? model.detects[0] : model.detects.find(d => !d.startsWith('No') && !d.includes('Violation')) ?? model.detects[0],
      confidence: conf,
      bbox: { x: 0.05 + (i * 0.15) % 0.8, y: 0.15 + (i * 0.12) % 0.6, w: 0.1 + (i % 3) * 0.02, h: 0.2 + (i % 4) * 0.02 },
      isViolation,
      wouldFire: isViolation && conf >= threshold,
    }
  })

  return {
    id: `run-${Date.now()}`,
    runNumber,
    modelId: model.id,
    modelName: model.name,
    mediaType: 'image',
    mediaName,
    zones: [],
    confidenceThreshold: threshold,
    results: {
      totalDetections,
      violations,
      compliant,
      complianceRate,
      avgConfidence,
      detections,
      zoneResults: [],
      recommendations: violations > 0
        ? [`${violations} violation${violations > 1 ? 's' : ''} detected. Review areas with non-compliant personnel.`]
        : ['No violations detected at this threshold. Model is performing well.'],
    },
    ranAt: new Date(),
    ranBy,
  }
}
