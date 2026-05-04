import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Copy, Check, Loader2, Server } from 'lucide-react'
import { Dialog, Button, Input, Select } from '@/components/user-shared'
import { useHierarchyStore } from '@/stores/hierarchy.store'
import { useAuthStore } from '@/stores/user-auth.store'
import type { MacDevice } from '@/types'

interface PairMacDialogProps {
  open: boolean
  onClose: () => void
  defaultBranchId?: string
  onPaired?: (mac: MacDevice) => void
}

type State =
  | { kind: 'idle' }
  | { kind: 'waiting'; code: string }
  | { kind: 'paired'; macId: string }
  | { kind: 'naming'; macId: string }

const generateCode = () => {
  const n = Math.floor(Math.random() * 900_000 + 100_000)
  return String(n).slice(0, 3) + ' ' + String(n).slice(3)
}

export const PairMacDialog = ({ open, onClose, defaultBranchId, onPaired }: PairMacDialogProps) => {
  const pairMac = useHierarchyStore(s => s.pairMac)
  const updateMac = useHierarchyStore(s => s.updateMac)
  const branches = useHierarchyStore(s => s.branches)
  const userId = useAuthStore(s => s.user?.id ?? 'unknown')

  const [state, setState] = useState<State>({ kind: 'idle' })
  const [copied, setCopied] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [branchId, setBranchId] = useState<string>(defaultBranchId ?? branches[0]?.id ?? '')

  useEffect(() => {
    if (!open) {
      setState({ kind: 'idle' })
      setCopied(false)
      setDisplayName('')
      return
    }

    const code = generateCode()
    setState({ kind: 'waiting', code })
    setBranchId(defaultBranchId ?? branches[0]?.id ?? '')

    const delay = 8_000 + Math.random() * 7_000
    const t = window.setTimeout(() => {
      const branch = branches.find(b => b.id === (defaultBranchId ?? branches[0]?.id))
      const id = pairMac({
        branchId: branch?.id ?? 'br-unknown',
        regionId: branch?.regionId ?? 'reg-unknown',
        orgId: branch?.orgId ?? 'org-001',
        displayName: 'New Mac Mini',
        serialNumber: `C02${Math.random().toString(36).slice(-6).toUpperCase()}`,
        model: 'Mac Mini M2',
        status: 'online',
        ipAddress: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
        version: '2.5.0',
        cameraCount: 0,
        lastHeartbeat: new Date(),
        pairedAt: new Date(),
        pairedBy: userId,
        cpuUsage: 10,
        memoryUsage: 22,
        diskUsage: 15,
        inferenceEngine: 'CoreML',
        uptime: 0,
      })
      setState({ kind: 'paired', macId: id })
      setDisplayName('New Mac Mini')
    }, delay)

    return () => window.clearTimeout(t)
  }, [open, defaultBranchId, branches, pairMac, userId])

  const copyCode = () => {
    if (state.kind !== 'waiting') return
    navigator.clipboard.writeText(state.code.replace(' ', ''))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const confirmNaming = () => {
    if (state.kind !== 'paired' && state.kind !== 'naming') return
    const macId = state.macId
    const name = displayName.trim() || 'New Mac Mini'
    const branch = branches.find(b => b.id === branchId)
    updateMac(macId, {
      displayName: name,
      branchId: branchId || branch?.id || 'br-unknown',
      regionId: branch?.regionId || 'reg-unknown',
    })
    const mac = useHierarchyStore.getState().macs.find(m => m.id === macId)
    if (mac) onPaired?.(mac)
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} title="Pair Mac unit" size="md">
      {state.kind === 'waiting' && (
        <div className="flex flex-col items-center gap-5 py-2">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-500/15">
            <Server size={24} className="text-brand-600 dark:text-brand-400" />
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Run this command on your Mac
            </p>
            <p className="mt-2 font-mono text-4xl font-semibold tracking-[0.3em] text-gray-900 dark:text-gray-50">
              {state.code}
            </p>
          </div>

          <Button
            variant="secondary"
            size="sm"
            leftIcon={copied ? <Check size={14} /> : <Copy size={14} />}
            onClick={copyCode}
          >
            {copied ? 'Copied' : 'Copy code'}
          </Button>

          <div className="aspect-square w-40 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-800 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 p-4 flex items-center justify-center">
            <div className="grid grid-cols-8 grid-rows-8 gap-0.5">
              {Array.from({ length: 64 }).map((_, i) => (
                <span
                  key={i}
                  className={`h-1 w-1 ${
                    (i * 7 + state.code.charCodeAt(i % state.code.length)) % 3 === 0
                      ? 'bg-gray-900 dark:bg-gray-100'
                      : 'bg-transparent'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="w-full rounded-lg bg-gray-50 dark:bg-gray-950 px-3 py-2 text-xs text-gray-600 dark:text-gray-400">
            <p className="text-[11px] uppercase text-gray-400">Or run:</p>
            <p className="mt-1 font-mono">
              vision-agent pair {state.code.replace(' ', '')}
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Loader2 size={14} className="animate-spin" />
            Waiting for device…
          </div>
        </div>
      )}

      {(state.kind === 'paired' || state.kind === 'naming') && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col items-center gap-2 py-2 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white">
              <Check size={24} />
            </div>
            <p className="text-base font-semibold text-gray-900 dark:text-gray-50">
              Mac paired successfully
            </p>
            <p className="text-xs text-gray-500">Name it and assign to a branch</p>
          </div>

          <Input
            label="Display name"
            value={displayName}
            onChange={e => setDisplayName(e.target.value)}
            placeholder="Floor A Processing Unit"
            autoFocus
          />
          <Select
            label="Branch"
            value={branchId}
            onChange={e => setBranchId(e.target.value)}
            options={branches.map(b => ({ value: b.id, label: b.name }))}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Link to={`/app/macs/${state.macId}`} onClick={onClose}>
              <Button variant="ghost">View Mac</Button>
            </Link>
            <Button onClick={confirmNaming}>Save & continue</Button>
          </div>
        </div>
      )}
    </Dialog>
  )
}
