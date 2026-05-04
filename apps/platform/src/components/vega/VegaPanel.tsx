import { useEffect, useState, useRef } from 'react'
import { Sparkles, X, Plus, MessageSquare, Lightbulb, FileText } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/cn'
import { VegaChat } from './VegaChat'
import { VegaDrawerInsights } from './VegaDrawerInsights'
import { VegaDrawerDocuments } from './VegaDrawerDocuments'
import { useVegaStore } from '@/stores/vega.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { can } from '@/lib/roleGuard'

const POS_KEY = 'vp_vega_btn_pos'
const defaultPos = () => ({
  x: window.innerWidth  - 72,
  y: window.innerHeight - 90,
})

export const VegaPanel = () => {
  const user = useAuthStore(s => s.user)
  if (!can(user?.role, 'use_vega')) return null
  return <VegaPanelInner />
}

const VegaPanelInner = () => {
  const isPanelOpen           = useVegaStore(s => s.isPanelOpen)
  const activeConversationId  = useVegaStore(s => s.activeConversationId)
  const conversations         = useVegaStore(s => s.conversations)
  const openPanel             = useVegaStore(s => s.openPanel)
  const closePanel            = useVegaStore(s => s.closePanel)
  const newConversation       = useVegaStore(s => s.newConversation)
  const selectConversation    = useVegaStore(s => s.selectConversation)
  const drawerTab             = useVegaStore(s => s.drawerTab)
  const setDrawerTab          = useVegaStore(s => s.setDrawerTab)
  const insights              = useVegaStore(s => s.insights)
  const unreadCount           = insights.filter(i => !i.read).length

  // Draggable button state
  const [pos, setPos] = useState<{ x: number; y: number }>(() => {
    try {
      const saved = localStorage.getItem(POS_KEY)
      if (saved) return JSON.parse(saved)
    } catch {}
    return defaultPos()
  })
  const [isDragging, setIsDragging] = useState(false)
  const dragOrigin = useRef({ ox: 0, oy: 0 })
  const hasMoved   = useRef(false)

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    hasMoved.current = false
    setIsDragging(true)
    dragOrigin.current = { ox: e.clientX - pos.x, oy: e.clientY - pos.y }
    e.currentTarget.setPointerCapture(e.pointerId)
    e.preventDefault()
  }
  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isDragging) return
    hasMoved.current = true
    const x = Math.max(0, Math.min(window.innerWidth  - 52, e.clientX - dragOrigin.current.ox))
    const y = Math.max(0, Math.min(window.innerHeight - 52, e.clientY - dragOrigin.current.oy))
    setPos({ x, y })
    localStorage.setItem(POS_KEY, JSON.stringify({ x, y }))
  }
  const onPointerUp = () => {
    setIsDragging(false)
    if (!hasMoved.current) openPanel()
  }

  // Keyboard shortcut ⌘G / Ctrl+G
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'g') {
        e.preventDefault()
        isPanelOpen ? closePanel() : openPanel()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isPanelOpen, openPanel, closePanel])

  const TABS = [
    { id: 'chat'      as const, label: 'Chat',      icon: MessageSquare },
    { id: 'insights'  as const, label: 'Insights',  icon: Lightbulb,  badge: unreadCount },
    { id: 'documents' as const, label: 'Documents', icon: FileText },
  ]

  return (
    <>
      {/* Draggable floating trigger */}
      <AnimatePresence>
        {!isPanelOpen && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            style={{ position: 'fixed', left: pos.x, top: pos.y, zIndex: 40 }}
          >
            {/* Pulse ring */}
            {unreadCount > 0 && (
              <span className="absolute inset-0 rounded-full animate-ping opacity-30" style={{ background: 'rgba(139,92,246,0.5)' }} />
            )}
            <button
              type="button"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              className={cn(
                'flex h-[52px] w-[52px] items-center justify-center rounded-full shadow-lg',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400',
                isDragging ? 'cursor-grabbing scale-110 shadow-2xl' : 'cursor-grab hover:scale-105 hover:shadow-xl',
                'transition-shadow',
              )}
              style={{
                background: 'linear-gradient(135deg, #8B5CF6, #6D28D9)',
                transition: isDragging ? 'none' : 'transform 0.15s ease, box-shadow 0.15s ease',
              }}
              aria-label="Ask Vega AI (⌘G)"
              title="Vega AI  ⌘G"
            >
              <Sparkles size={22} className="text-white" />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop on mobile */}
      <AnimatePresence>
        {isPanelOpen && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/20 md:hidden"
            onClick={closePanel}
          />
        )}
      </AnimatePresence>

      {/* Side panel */}
      <motion.div
        initial={false}
        animate={{ x: isPanelOpen ? 0 : '100%' }}
        transition={{ type: 'spring', stiffness: 380, damping: 36 }}
        className={cn(
          'fixed bottom-0 right-0 top-0 z-50 flex flex-col bg-white shadow-2xl dark:bg-gray-900',
          'w-full md:w-[400px]',
          'border-l border-violet-200/60 dark:border-violet-800/40',
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: 'linear-gradient(135deg, #8B5CF6, #6D28D9)' }}>
              <Sparkles size={15} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-50">Vega AI</p>
              <p className="text-[10px] text-gray-400">Safety Intelligence</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {drawerTab === 'chat' && (
              <button
                type="button"
                onClick={newConversation}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-300"
                title="New conversation"
              >
                <Plus size={16} />
              </button>
            )}
            <button
              type="button"
              onClick={closePanel}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-300"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-800">
          {TABS.map(tab => {
            const Icon    = tab.icon
            const isActive = drawerTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDrawerTab(tab.id)}
                className={cn(
                  'relative flex flex-1 cursor-pointer items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors',
                  isActive
                    ? 'border-b-2 border-violet-500 text-violet-600 dark:text-violet-400'
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300',
                )}
              >
                <Icon size={13} />
                {tab.label}
                {tab.badge != null && tab.badge > 0 && (
                  <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {tab.badge > 9 ? '9+' : tab.badge}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Conversation strip (chat tab, >1 conversations) */}
        {drawerTab === 'chat' && conversations.length > 1 && (
          <div className="border-b border-gray-100 px-2 py-1.5 dark:border-gray-800">
            <div className="flex gap-1 overflow-x-auto">
              {conversations.slice(0, 5).map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => selectConversation(c.id)}
                  className={cn(
                    'flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] whitespace-nowrap transition-colors',
                    c.id === activeConversationId
                      ? 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300'
                      : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800',
                  )}
                >
                  <MessageSquare size={10} />
                  {c.title.slice(0, 22)}{c.title.length > 22 ? '…' : ''}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Tab content */}
        <div className="min-h-0 flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={drawerTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              {drawerTab === 'chat'      && <VegaChat conversationId={activeConversationId} compact />}
              {drawerTab === 'insights'  && <VegaDrawerInsights />}
              {drawerTab === 'documents' && <VegaDrawerDocuments />}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </>
  )
}
