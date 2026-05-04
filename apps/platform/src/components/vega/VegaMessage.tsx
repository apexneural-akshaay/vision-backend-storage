import { Sparkles } from 'lucide-react'
import { cn } from '@/lib/cn'
import { VegaTypingIndicator } from './VegaTypingIndicator'
import { VegaChartBlock } from './VegaChartBlock'
import type { VegaMessage as VegaMessageType } from '@/stores/vega.store'

// Simple markdown renderer for bold, lists, headers, tables
const renderContent = (content: string): React.ReactNode => {
  const lines = content.split('\n')
  const elements: React.ReactNode[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (line.startsWith('## ')) {
      elements.push(<h3 key={i} className="mb-1 mt-3 text-sm font-semibold text-gray-900 dark:text-gray-50 first:mt-0">{line.slice(3)}</h3>)
    } else if (line.startsWith('### ')) {
      elements.push(<h4 key={i} className="mb-1 mt-2 text-xs font-semibold uppercase tracking-wide text-gray-500">{line.slice(4)}</h4>)
    } else if (line.startsWith('---')) {
      elements.push(<hr key={i} className="my-2 border-gray-200 dark:border-gray-700" />)
    } else if (line.startsWith('- ') || line.startsWith('  → ')) {
      const text = line.replace(/^-\s+/, '').replace(/^  → /, '')
      elements.push(
        <li key={i} className="ml-3 text-xs leading-relaxed text-gray-700 dark:text-gray-300 list-disc">
          {renderInline(text)}
        </li>
      )
    } else if (/^\d+\.\s/.test(line)) {
      const text = line.replace(/^\d+\.\s+/, '')
      elements.push(
        <li key={i} className="ml-3 text-xs leading-relaxed text-gray-700 dark:text-gray-300 list-decimal">
          {renderInline(text)}
        </li>
      )
    } else if (line.startsWith('|')) {
      // table row
      const cells = line.split('|').filter(c => c.trim() !== '' && !c.match(/^[-\s]+$/))
      if (cells.length > 0 && !cells.every(c => /^[-\s:]+$/.test(c))) {
        elements.push(
          <tr key={i} className="border-b border-gray-200 dark:border-gray-700">
            {cells.map((cell, ci) => (
              <td key={ci} className="px-2 py-1 text-xs text-gray-700 dark:text-gray-300">{renderInline(cell.trim())}</td>
            ))}
          </tr>
        )
      }
    } else if (line.trim() === '') {
      // skip blank lines
    } else {
      elements.push(
        <p key={i} className="text-xs leading-relaxed text-gray-700 dark:text-gray-300">
          {renderInline(line)}
        </p>
      )
    }
    i++
  }

  // Wrap consecutive <tr> in a table
  const result: React.ReactNode[] = []
  let tableRows: React.ReactNode[] = []
  elements.forEach((el, idx) => {
    if ((el as React.ReactElement)?.type === 'tr') {
      tableRows.push(el)
    } else {
      if (tableRows.length > 0) {
        result.push(
          <div key={`tbl-${idx}`} className="my-2 overflow-x-auto rounded border border-gray-200 dark:border-gray-700">
            <table className="w-full">
              <tbody>{tableRows}</tbody>
            </table>
          </div>
        )
        tableRows = []
      }
      result.push(el)
    }
  })
  if (tableRows.length > 0) {
    result.push(
      <div key="tbl-end" className="my-2 overflow-x-auto rounded border border-gray-200 dark:border-gray-700">
        <table className="w-full"><tbody>{tableRows}</tbody></table>
      </div>
    )
  }
  return result
}

const renderInline = (text: string): React.ReactNode => {
  // Bold **text**
  const parts = text.split(/(\*\*[^*]+\*\*)/)
  return parts.map((p, i) =>
    p.startsWith('**') && p.endsWith('**')
      ? <strong key={i} className="font-semibold text-gray-900 dark:text-gray-100">{p.slice(2, -2)}</strong>
      : p
  )
}

interface VegaMessageProps {
  message: VegaMessageType
}

export const VegaMessage = ({ message }: VegaMessageProps) => {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-brand-500 px-3.5 py-2.5 text-xs text-white">
          {message.content}
        </div>
      </div>
    )
  }

  if (message.isThinking) {
    return (
      <div className="flex items-start gap-2.5">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-100 dark:bg-violet-500/20">
          <Sparkles size={13} className="text-violet-500" />
        </div>
        <div className="rounded-2xl rounded-tl-sm border border-violet-200 bg-white px-3.5 py-2.5 dark:border-violet-800/50 dark:bg-gray-800">
          <VegaTypingIndicator />
        </div>
      </div>
    )
  }

  const isReport = message.responseType === 'report'
  return (
    <div className="flex items-start gap-2.5">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-100 dark:bg-violet-500/20">
        <Sparkles size={13} className="text-violet-500" />
      </div>
      <div className={cn(
        'max-w-[88%] rounded-2xl rounded-tl-sm border px-3.5 py-3 text-xs',
        isReport
          ? 'border-violet-200 bg-violet-50 dark:border-violet-800/50 dark:bg-violet-950/30'
          : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800',
      )}>
        <div className="flex flex-col gap-1">
          {renderContent(message.content)}
        </div>
        {message.chart && <VegaChartBlock chart={message.chart} />}
      </div>
    </div>
  )
}
