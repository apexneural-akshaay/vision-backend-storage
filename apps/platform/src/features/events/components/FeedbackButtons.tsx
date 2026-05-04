import { useState } from 'react'
import { Check, X, MessageSquare } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/cn'
import { Button } from '@/components/user-shared'
import { useEventsStore } from '@/stores/events.store'
import type { VisionEvent } from '@/types'

interface FeedbackButtonsProps {
  event: VisionEvent
}

export const FeedbackButtons = ({ event }: FeedbackButtonsProps) => {
  const setFeedback = useEventsStore(s => s.setFeedback)
  const [showNote, setShowNote] = useState(false)
  const [note, setNote] = useState(event.feedbackNote ?? '')

  const handleCorrect = () => {
    setFeedback(event.id, 'correct')
    toast.success('Marked as correct — thanks!')
  }

  const handleWrong = () => {
    setFeedback(event.id, 'wrong', note)
    setShowNote(true)
    toast.success('Marked as wrong — thanks for the feedback')
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
          Was this detection accurate?
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCorrect}
            className={cn(
              'flex-1 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors',
              event.feedback === 'correct'
                ? 'border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-emerald-300 hover:text-emerald-600',
            )}
          >
            <Check size={14} />
            Correct
          </button>
          <button
            type="button"
            onClick={() => setShowNote(s => !s)}
            className={cn(
              'flex-1 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors',
              event.feedback === 'wrong'
                ? 'border-red-400 bg-red-50 text-red-700 dark:border-red-700 dark:bg-red-950/40 dark:text-red-300'
                : 'border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-red-300 hover:text-red-600',
            )}
          >
            <X size={14} />
            Wrong
          </button>
        </div>
      </div>

      {(showNote || event.feedback === 'wrong') && (
        <div className="flex flex-col gap-2">
          <label
            htmlFor="feedback-note"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-400"
          >
            <MessageSquare size={12} />
            Optional note
          </label>
          <textarea
            id="feedback-note"
            value={note}
            onChange={e => setNote(e.target.value)}
            rows={3}
            placeholder="What made this wrong?"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <Button size="sm" onClick={handleWrong}>
            Submit feedback
          </Button>
        </div>
      )}
    </div>
  )
}
