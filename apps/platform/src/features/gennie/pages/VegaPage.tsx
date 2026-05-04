import { useState, useRef, useEffect, useCallback } from 'react'
import { Sparkles, Plus, MessageSquare, Trash2, Lightbulb, FileText, X, PanelRightOpen } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/cn'
import { VegaChat } from '@/components/vega/VegaChat'
import { VegaDrawerInsights } from '@/components/vega/VegaDrawerInsights'
import { VegaDrawerDocuments } from '@/components/vega/VegaDrawerDocuments'
import { CanvasEmpty } from '@/components/vega/canvas/CanvasEmpty'
import { CanvasLoading } from '@/components/vega/canvas/CanvasLoading'
import { ChartCanvas } from '@/components/vega/canvas/ChartCanvas'
import { MetricsCanvas } from '@/components/vega/canvas/MetricsCanvas'
import { RiskCanvas } from '@/components/vega/canvas/RiskCanvas'
import { ReportCanvas } from '@/components/vega/canvas/ReportCanvas'
import { CanvasHistoryStrip } from '@/components/vega/canvas/CanvasHistoryStrip'
import { useVegaStore } from '@/stores/vega.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { formatRelative } from '@/lib/formatters'
import type { DrawerTab } from '@/stores/vega.store'
import type { CanvasOutput } from '@/types/vega'

const MIN_CHAT_W  = 300
const MAX_CHAT_W  = 700
const DEFAULT_W   = 420

function CanvasPanel({ output, loading }: { output: CanvasOutput | null; loading: boolean }) {
  if (loading)               return <CanvasLoading />
  if (!output)               return <CanvasEmpty />
  if (output.type === 'chart')   return <ChartCanvas   output={output} />
  if (output.type === 'metrics') return <MetricsCanvas output={output} />
  if (output.type === 'risk')    return <RiskCanvas    output={output} />
  if (output.type === 'report')  return <ReportCanvas  output={output} />
  return <CanvasEmpty />
}

const LEFT_TABS: { id: DrawerTab; label: string; icon: typeof Sparkles; badgeKey?: 'unread' }[] = [
  { id: 'chat',      label: 'Chat',      icon: MessageSquare },
  { id: 'insights',  label: 'Insights',  icon: Lightbulb, badgeKey: 'unread' },
  { id: 'documents', label: 'Documents', icon: FileText },
]

export const VegaPage = () => {
  const user               = useAuthStore(s => s.user)
  const conversations      = useVegaStore(s => s.conversations)
  const activeId           = useVegaStore(s => s.activeConversationId)
  const newConversation    = useVegaStore(s => s.newConversation)
  const selectConversation = useVegaStore(s => s.selectConversation)
  const clearConversations = useVegaStore(s => s.clearConversations)
  const canvasOutputs      = useVegaStore(s => s.canvasOutputs)
  const activeCanvasIndex  = useVegaStore(s => s.activeCanvasIndex)
  const setActiveCanvas    = useVegaStore(s => s.setActiveCanvas)
  const isThinking         = useVegaStore(s => s.isThinking)
  const insights           = useVegaStore(s => s.insights)
  const unreadCount        = insights.filter(i => !i.read).length

  const [leftTab,      setLeftTab]      = useState<DrawerTab>('chat')
  const [sidebarOpen,  setSidebarOpen]  = useState(true)
  const [canvasOpen,   setCanvasOpen]   = useState(false)
  const [chatWidth,    setChatWidth]    = useState(DEFAULT_W)

  // Drag state
  const dragging       = useRef(false)
  const dragStartX     = useRef(0)
  const dragStartW     = useRef(DEFAULT_W)
  const [isDragging, setIsDragging] = useState(false)

  // Auto-open canvas when first output arrives
  useEffect(() => {
    if (canvasOutputs.length > 0 && !canvasOpen) setCanvasOpen(true)
  }, [canvasOutputs.length]) // eslint-disable-line

  // Cursor + select lock during drag
  useEffect(() => {
    if (isDragging) {
      document.body.style.cursor     = 'col-resize'
      document.body.style.userSelect = 'none'
    } else {
      document.body.style.cursor     = ''
      document.body.style.userSelect = ''
    }
    return () => {
      document.body.style.cursor     = ''
      document.body.style.userSelect = ''
    }
  }, [isDragging])

  const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    dragging.current  = true
    dragStartX.current = e.clientX
    dragStartW.current = chatWidth
    setIsDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onDragMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return
    const delta = e.clientX - dragStartX.current
    setChatWidth(Math.max(MIN_CHAT_W, Math.min(MAX_CHAT_W, dragStartW.current + delta)))
  }, [])

  const onDragEnd = () => {
    dragging.current = false
    setIsDragging(false)
  }

  const activeOutput = activeCanvasIndex != null ? canvasOutputs[activeCanvasIndex] ?? null : null
  const showLoading  = isThinking && canvasOutputs.length === 0

  if (activeId && !conversations.some(c => c.id === activeId) && conversations.length > 0) {
    selectConversation(conversations[0].id)
  }

  const badges: Record<string, number> = { unread: unreadCount }

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">

      {/* ── LEFT PANEL (chat) ──────────────────────────────────────────────── */}
      <div
        className="flex shrink-0 flex-col md:flex-row border-r border-gray-200 dark:border-gray-800"
        style={{ width: canvasOpen ? chatWidth : '100%' }}
      >
        {/* Conversation history sidebar */}
        {sidebarOpen && (
          <aside className="hidden w-56 shrink-0 flex-col border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 md:flex">
            <div className="flex items-center justify-between border-b border-gray-200 px-3 py-3 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg"
                  style={{ background: 'linear-gradient(135deg, #8B5CF6, #6D28D9)' }}>
                  <Sparkles size={13} className="text-white" />
                </div>
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-50">Vega AI</span>
              </div>
              <button type="button" onClick={newConversation}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                title="New conversation">
                <Plus size={15} />
              </button>
            </div>

            <div className="px-3 py-2">
              <p className="text-[10px] uppercase tracking-wide text-gray-400">Conversations</p>
            </div>

            <nav className="flex-1 overflow-y-auto px-2 py-1">
              {conversations.length === 0 ? (
                <p className="py-6 text-center text-xs text-gray-400">No conversations yet</p>
              ) : (
                <ul className="flex flex-col gap-0.5">
                  {conversations.map(c => (
                    <li key={c.id}>
                      <button type="button" onClick={() => selectConversation(c.id)}
                        className={cn(
                          'flex w-full cursor-pointer items-start gap-2 rounded-lg px-2.5 py-2 text-left transition-colors',
                          c.id === activeId
                            ? 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300'
                            : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800',
                        )}>
                        <MessageSquare size={13} className="mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium">{c.title}</p>
                          <p className="text-[10px] opacity-60">
                            {c.messages.length} msgs · {formatRelative(c.updatedAt)}
                          </p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </nav>

            {conversations.length > 0 && (
              <div className="border-t border-gray-200 p-2 dark:border-gray-800">
                <button type="button"
                  onClick={() => { if (confirm('Clear all conversations?')) clearConversations() }}
                  className="flex w-full cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
                  <Trash2 size={12} /> Clear all
                </button>
              </div>
            )}
          </aside>
        )}

        {/* Tab panel */}
        <div className="flex min-w-0 flex-1 flex-col bg-white dark:bg-gray-900">
          {/* Tab bar */}
          <div className="flex items-center border-b border-gray-200 dark:border-gray-800">
            {LEFT_TABS.map(tab => {
              const Icon    = tab.icon
              const isActive = leftTab === tab.id
              const badge   = tab.badgeKey ? badges[tab.badgeKey] : 0
              return (
                <button key={tab.id} type="button" onClick={() => setLeftTab(tab.id)}
                  className={cn(
                    'relative flex flex-1 cursor-pointer items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors',
                    isActive
                      ? 'border-b-2 border-violet-500 text-violet-600 dark:text-violet-400'
                      : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300',
                  )}>
                  <Icon size={13} />
                  {tab.label}
                  {badge > 0 && (
                    <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                      {badge > 9 ? '9+' : badge}
                    </span>
                  )}
                </button>
              )
            })}

            {/* Canvas toggle button (when canvas is closed) */}
            {!canvasOpen && canvasOutputs.length > 0 && (
              <button type="button" onClick={() => setCanvasOpen(true)}
                className="flex shrink-0 cursor-pointer items-center gap-1 border-l border-gray-200 px-3 py-3 text-[11px] font-medium text-violet-600 hover:bg-violet-50 dark:border-gray-700 dark:text-violet-400 dark:hover:bg-violet-950/20"
                title="Show AI Canvas">
                <PanelRightOpen size={13} />
                <span className="hidden sm:inline">Canvas</span>
              </button>
            )}

            {!sidebarOpen && (
              <button type="button" onClick={() => setSidebarOpen(true)}
                className="shrink-0 border-l border-gray-200 px-3 text-[11px] text-violet-500 hover:text-violet-700 cursor-pointer dark:border-gray-700">
                History
              </button>
            )}
          </div>

          {/* Tab content */}
          <div className="min-h-0 flex-1 overflow-hidden">
            {leftTab === 'chat'      && <VegaChat conversationId={activeId} />}
            {leftTab === 'insights'  && <VegaDrawerInsights />}
            {leftTab === 'documents' && <VegaDrawerDocuments />}
          </div>
        </div>
      </div>

      {/* ── DRAG HANDLE ────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {canvasOpen && (
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            exit={{ opacity: 0, scaleX: 0 }}
            className={cn(
              'relative hidden w-1 shrink-0 cursor-col-resize md:flex',
              'items-center justify-center',
              'bg-gray-200 dark:bg-gray-800',
              'hover:bg-violet-400 dark:hover:bg-violet-600',
              'transition-colors duration-150',
              isDragging && 'bg-violet-500 dark:bg-violet-500',
            )}
            onPointerDown={onDragStart}
            onPointerMove={onDragMove}
            onPointerUp={onDragEnd}
            onPointerCancel={onDragEnd}
          >
            {/* Grip dots */}
            <div className="flex flex-col gap-[3px]">
              {[0, 1, 2, 3, 4].map(i => (
                <div key={i} className={cn(
                  'h-[3px] w-[3px] rounded-full transition-colors',
                  isDragging ? 'bg-white' : 'bg-gray-400 dark:bg-gray-600',
                )} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── RIGHT PANEL (canvas) ────────────────────────────────────────────── */}
      <AnimatePresence>
        {canvasOpen && (
          <motion.div
            key="canvas-panel"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            className="hidden min-w-0 flex-1 flex-col bg-gray-50 dark:bg-gray-900/30 md:flex"
          >
            {/* Canvas header */}
            <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-2.5 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
                  style={{ background: 'linear-gradient(135deg, #8B5CF6, #6D28D9)' }}>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M6 1L7.5 4.5L11 6L7.5 7.5L6 11L4.5 7.5L1 6L4.5 4.5L6 1Z" fill="white" fillOpacity="0.9" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-gray-900 dark:text-gray-50">
                    {activeOutput ? activeOutput.title : 'AI Canvas'}
                  </p>
                  <p className="truncate text-[10px] leading-none text-gray-400">
                    {activeOutput
                      ? `${activeOutput.type.charAt(0).toUpperCase() + activeOutput.type.slice(1)} · ${activeOutput.generatedAt}`
                      : `${user?.orgId ? 'Acme Retail Group · ' : ''}Ask Vega a question`
                    }
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {canvasOutputs.length > 0 && (
                  <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
                    {canvasOutputs.length} {canvasOutputs.length === 1 ? 'canvas' : 'canvases'}
                  </span>
                )}
                {/* Close canvas */}
                <button type="button" onClick={() => setCanvasOpen(false)}
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-300"
                  title="Close canvas">
                  <X size={13} />
                </button>
              </div>
            </div>

            {/* Canvas content */}
            <div className="min-h-0 flex-1 overflow-hidden">
              <CanvasPanel output={activeOutput} loading={showLoading} />
            </div>

            {/* History strip */}
            <CanvasHistoryStrip
              outputs={canvasOutputs}
              activeIndex={activeCanvasIndex}
              onSelect={setActiveCanvas}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
