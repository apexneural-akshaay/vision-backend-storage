import { useState } from 'react'
import { ArrowRight, Check, MonitorSmartphone } from 'lucide-react'
import { Button } from '@/components/user-shared'
import { PairMacDialog } from '@/features/macs/components/PairMacDialog'
import type { MacDevice } from '@/types'

interface MacPairingStepProps {
  branchId: string
  onNext: (macId: string | null) => void
  onSkip: () => void
}

export const MacPairingStep = ({ branchId, onNext, onSkip }: MacPairingStepProps) => {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [pairedMac, setPairedMac] = useState<MacDevice | null>(null)

  const handlePaired = (mac: MacDevice) => {
    setPairedMac(mac)
    setDialogOpen(false)
  }

  return (
    <>
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-50">
            Pair your first Mac
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Vision Platform runs AI analysis on a Mac Mini at your branch. You can pair up to 16
            cameras per Mac.
          </p>
        </div>

        {pairedMac ? (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 dark:border-emerald-800 dark:bg-emerald-950/30">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
              <Check size={16} />
            </div>
            <div>
              <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                {pairedMac.displayName} paired
              </p>
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                {pairedMac.model} · Ready for cameras
              </p>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setDialogOpen(true)}
            className="flex items-center gap-3 rounded-xl border border-gray-200 p-4 text-left cursor-pointer hover:border-brand-300 hover:bg-brand-50/30 dark:border-gray-800 dark:hover:border-brand-500/40 dark:hover:bg-brand-500/5"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
              <MonitorSmartphone size={18} className="text-gray-700 dark:text-gray-200" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                Start pairing
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Get a 6-digit code to enter on your Mac
              </p>
            </div>
            <ArrowRight size={16} className="text-gray-400" />
          </button>
        )}

        <div className="flex flex-col gap-2 pt-2 md:flex-row-reverse md:gap-3">
          <Button
            onClick={() => onNext(pairedMac?.id ?? null)}
            size="lg"
            rightIcon={<ArrowRight size={16} />}
            fullWidth
            className="md:flex-1"
          >
            Continue
          </Button>
          <Button
            variant="ghost"
            onClick={onSkip}
            size="lg"
            fullWidth
            className="md:flex-1"
          >
            Skip for now
          </Button>
        </div>
      </div>

      <PairMacDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        defaultBranchId={branchId}
        onPaired={handlePaired}
      />
    </>
  )
}
