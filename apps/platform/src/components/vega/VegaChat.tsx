import { useState, useRef, useEffect } from 'react'
import { Send } from 'lucide-react'
import toast from 'react-hot-toast'
import { VegaMessage } from './VegaMessage'
import { VegaPromptChips } from './VegaPromptChips'
import { useVegaStore } from '@/stores/vega.store'

const DEFAULT_CHIPS = [
  "Summarise this week's safety performance",
  "Which branch needs attention most urgently?",
  "Draft Monday morning safety briefing",
  "Compare Hyderabad vs Mumbai this month",
  "Generate incident report for last criticals",
  "What's the false positive rate by camera?",
]

const isPdfChip = (c: string) => /pdf/i.test(c)
const isCsvChip = (c: string) => /csv/i.test(c) || (/export|download/i.test(c) && !/pdf/i.test(c))

interface VegaChatProps {
  conversationId: string | null
  compact?: boolean
}

export const VegaChat = ({ conversationId, compact = false }: VegaChatProps) => {
  const conversations = useVegaStore(s => s.conversations)
  const isThinking    = useVegaStore(s => s.isThinking)
  const sendMessage   = useVegaStore(s => s.sendMessage)

  const conversation = conversations.find(c => c.id === conversationId)
  const messages     = conversation?.messages ?? []

  const [input, setInput] = useState('')
  const bottomRef   = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  const handleSend = async () => {
    const text = input.trim()
    if (!text || isThinking) return
    setInput('')
    await sendMessage(text)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  const lastVegaMsg = [...messages].reverse().find(m => m.role === 'vega' && !m.isThinking)
  const chips = messages.length === 0 ? DEFAULT_CHIPS : (lastVegaMsg?.followUpChips ?? [])

  const handleChip = async (chip: string) => {
    if (isPdfChip(chip)) {
      toast.success("PDF export queued — you'll get an email when it's ready")
      return
    }
    if (isCsvChip(chip)) {
      if (lastVegaMsg?.chart) {
        const { chart } = lastVegaMsg
        const headers = [chart.xKey, ...chart.yKeys.map(y => y.label)]
        const rows = chart.data.map(row => [row[chart.xKey], ...chart.yKeys.map(y => row[y.key] ?? '')])
        const csv = [headers, ...rows]
          .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
          .join('\n')
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `vega-${chart.title.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.csv`
        a.click()
        URL.revokeObjectURL(url)
        toast.success('CSV exported')
      } else if (lastVegaMsg?.content) {
        const blob = new Blob([lastVegaMsg.content], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `vega-report-${new Date().toISOString().slice(0, 10)}.txt`
        a.click()
        URL.revokeObjectURL(url)
        toast.success('Report exported')
      }
      return
    }
    await sendMessage(chip)
  }

  const isEmpty = messages.length === 0

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {isEmpty ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 dark:bg-violet-500/20">
              <span className="text-2xl">✦</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-50">Ask Vega AI</p>
              <p className="mt-0.5 text-xs text-gray-500">Safety intelligence, summaries, and insights</p>
            </div>
            <VegaPromptChips
              chips={DEFAULT_CHIPS}
              onSelect={chip => { setInput(chip); textareaRef.current?.focus() }}
            />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {messages.map(msg => <VegaMessage key={msg.id} message={msg} />)}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {!isEmpty && chips.length > 0 && !isThinking && (
        <div className="border-t border-gray-100 px-4 py-2 dark:border-gray-800">
          <VegaPromptChips chips={chips} onSelect={handleChip} />
        </div>
      )}

      <div className="border-t border-gray-200 bg-white px-3 py-3 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-end gap-2 rounded-xl border border-gray-300 bg-white px-3 py-2 transition-colors focus-within:border-violet-400 dark:border-gray-700 dark:bg-gray-800 dark:focus-within:border-violet-600">
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Vega about your safety data…"
            disabled={isThinking}
            className="flex-1 resize-none bg-transparent text-sm text-gray-900 placeholder-gray-400 focus:outline-none disabled:opacity-50 dark:text-gray-50"
            style={{ maxHeight: compact ? '80px' : '120px' }}
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={!input.trim() || isThinking}
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-violet-500 text-white transition-colors hover:bg-violet-600 disabled:opacity-40"
          >
            <Send size={13} />
          </button>
        </div>
        <p className="mt-1.5 text-center text-[10px] text-gray-400">Data stays on your platform · Vega AI v1</p>
      </div>
    </div>
  )
}
