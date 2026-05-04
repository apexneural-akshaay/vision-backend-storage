import { useRef, useState } from 'react'
import { FileText, Upload, Trash2, Loader2, CheckCircle2, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/cn'
import { useVegaStore } from '@/stores/vega.store'
import type { UploadedDoc } from '@/types/vega'

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1_048_576) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1_048_576).toFixed(1)} MB`
}

const TYPE_COLORS: Record<UploadedDoc['type'], string> = {
  pdf:  'text-red-500',
  csv:  'text-emerald-500',
  xlsx: 'text-green-600',
}

function DocCard({ doc }: { doc: UploadedDoc }) {
  const analyzeDocument = useVegaStore(s => s.analyzeDocument)
  const removeDocument  = useVegaStore(s => s.removeDocument)
  const sendMessage     = useVegaStore(s => s.sendMessage)
  const setDrawerTab    = useVegaStore(s => s.setDrawerTab)
  const openPanel       = useVegaStore(s => s.openPanel)

  const analyze = () => {
    analyzeDocument(doc.id)
    toast.success('Analysing document…')
  }

  const askVega = () => {
    openPanel()
    setDrawerTab('chat')
    sendMessage(`Summarise the key findings from ${doc.name}`)
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3.5 dark:border-gray-700 dark:bg-gray-900">
      <div className="flex items-start gap-2.5">
        <FileText size={18} className={cn('mt-0.5 shrink-0', TYPE_COLORS[doc.type])} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-gray-800 dark:text-gray-200">{doc.name}</p>
          <p className="text-[11px] text-gray-400">{formatBytes(doc.size)} · {doc.uploadedAt}</p>
        </div>
        <button
          type="button"
          onClick={() => removeDocument(doc.id)}
          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-red-500 dark:hover:bg-gray-800"
        >
          <Trash2 size={12} />
        </button>
      </div>

      {doc.status === 'done' && doc.analysisResult && (
        <p className="mt-2.5 text-[11px] leading-relaxed text-gray-500 dark:text-gray-400">
          {doc.analysisResult}
        </p>
      )}

      <div className="mt-2.5 flex gap-2">
        {doc.status === 'ready' && (
          <button
            type="button"
            onClick={analyze}
            className="flex cursor-pointer items-center gap-1 rounded-lg bg-violet-50 px-2.5 py-1 text-[11px] font-medium text-violet-700 transition-colors hover:bg-violet-100 dark:bg-violet-500/10 dark:text-violet-400"
          >
            <Sparkles size={11} />
            Analyse with Vega
          </button>
        )}
        {doc.status === 'analyzing' && (
          <span className="flex items-center gap-1.5 text-[11px] text-violet-500">
            <Loader2 size={11} className="animate-spin" />
            Analysing…
          </span>
        )}
        {doc.status === 'done' && (
          <>
            <span className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 size={11} />
              Analysed
            </span>
            <button
              type="button"
              onClick={askVega}
              className="flex cursor-pointer items-center gap-1 rounded-lg bg-gray-100 px-2 py-1 text-[11px] font-medium text-gray-600 transition-colors hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
            >
              Ask Vega →
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export const VegaDrawerDocuments = () => {
  const documents   = useVegaStore(s => s.documents)
  const addDocument = useVegaStore(s => s.addDocument)
  const inputRef    = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)

  const ingest = (files: FileList | null) => {
    if (!files) return
    Array.from(files).forEach(file => {
      const ext = file.name.split('.').pop()?.toLowerCase() as UploadedDoc['type']
      if (!['pdf', 'csv', 'xlsx'].includes(ext)) {
        toast.error(`${file.name}: only PDF, CSV, or XLSX supported`)
        return
      }
      addDocument({ name: file.name, size: file.size, type: ext, status: 'ready' })
      toast.success(`${file.name} uploaded`)
    })
  }

  return (
    <div className="flex h-full flex-col gap-0">
      {/* Upload area */}
      <div className="p-3 border-b border-gray-100 dark:border-gray-800">
        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); ingest(e.dataTransfer.files) }}
          onClick={() => inputRef.current?.click()}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed py-5 transition-colors',
            dragOver
              ? 'border-violet-400 bg-violet-50 dark:border-violet-600 dark:bg-violet-950/20'
              : 'border-gray-300 bg-gray-50 hover:border-violet-300 hover:bg-violet-50/50 dark:border-gray-700 dark:bg-gray-900/50',
          )}
        >
          <Upload size={18} className="text-gray-400" />
          <div className="text-center">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Drop files here or click to upload</p>
            <p className="text-[11px] text-gray-400">PDF, CSV, XLSX · Vega will analyse and answer questions</p>
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.csv,.xlsx"
          className="hidden"
          onChange={e => { ingest(e.target.files); e.target.value = '' }}
        />
      </div>

      {/* Doc list */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        {documents.length === 0 ? (
          <p className="py-8 text-center text-xs text-gray-400">No documents uploaded yet</p>
        ) : (
          <div className="flex flex-col gap-2">
            {documents.map(d => <DocCard key={d.id} doc={d} />)}
          </div>
        )}
      </div>
    </div>
  )
}
