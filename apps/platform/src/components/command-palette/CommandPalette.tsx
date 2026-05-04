import { useEffect, useMemo, useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  LayoutDashboard,
  Video,
  Camera as CameraIcon,
  MonitorSmartphone,
  Store,
  Zap,
  Bell,
  BarChart3,
  Settings as Cog,
  Plus,
  Download,
  Clock,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import { useUIStore } from '@/stores/user-ui.store'
import { useEventsStore } from '@/stores/events.store'
import { useAuthStore } from '@/stores/user-auth.store'
import { useRoleScope } from '@/hooks/useRoleScope'
import { can } from '@/lib/roleGuard'

interface CommandItem {
  id: string
  label: string
  hint?: string
  icon: LucideIcon
  section: 'Pages' | 'Macs' | 'Branches' | 'Actions' | 'Recent'
  action: () => void
}

export const CommandPalette = () => {
  const open = useUIStore(s => s.commandPaletteOpen)
  const setOpen = useUIStore(s => s.setCommandPaletteOpen)
  const events = useEventsStore(s => s.events)
  const user = useAuthStore(s => s.user)
  const { macs, branches } = useRoleScope()
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
      setTimeout(() => inputRef.current?.focus(), 10)
    }
  }, [open])

  const go = (path: string) => {
    setOpen(false)
    navigate(path)
  }

  const allItems: CommandItem[] = useMemo(() => {
    if (!user) return []

    const pages: CommandItem[] = []
    if (user.role === 'Owner' || user.role === 'RegionManager') {
      pages.push({ id: 'p-overview', label: 'Overview', icon: LayoutDashboard, section: 'Pages', action: () => go('/app/overview') })
    }
    pages.push(
      { id: 'p-live', label: 'Live', icon: Video, section: 'Pages', action: () => go('/app/live') },
      { id: 'p-macs', label: 'Mac Units', icon: MonitorSmartphone, section: 'Pages', action: () => go('/app/macs') },
      { id: 'p-devices', label: 'Cameras', icon: CameraIcon, section: 'Pages', action: () => go('/app/devices') },
      { id: 'p-events', label: 'Events', icon: Zap, section: 'Pages', action: () => go('/app/events') },
      { id: 'p-alerts', label: 'Alerts', icon: Bell, section: 'Pages', action: () => go('/app/alerts') },
    )
    if (user.role !== 'Monitor') {
      pages.push({ id: 'p-reports', label: 'Reports', icon: BarChart3, section: 'Pages', action: () => go('/app/reports') })
    }
    pages.push({ id: 'p-settings', label: 'Settings', icon: Cog, section: 'Pages', action: () => go('/app/settings') })

    const macItems: CommandItem[] = macs.map(m => ({
      id: `m-${m.id}`,
      label: m.displayName,
      hint: branches.find(b => b.id === m.branchId)?.name,
      icon: MonitorSmartphone,
      section: 'Macs',
      action: () => go(`/app/macs/${m.id}`),
    }))

    const branchItems: CommandItem[] = branches.map(b => ({
      id: `b-${b.id}`,
      label: b.name,
      hint: b.address,
      icon: Store,
      section: 'Branches',
      action: () => go('/app/macs'),
    }))

    const actions: CommandItem[] = []
    if (can(user.role, 'manage_cameras')) {
      actions.push({
        id: 'a-add-camera',
        label: 'Add camera',
        hint: 'RTSP · NVR · Scan',
        icon: Plus,
        section: 'Actions',
        action: () => go('/app/devices'),
      })
    }
    if (can(user.role, 'manage_macs')) {
      actions.push({
        id: 'a-pair-mac',
        label: 'Pair Mac unit',
        icon: Plus,
        section: 'Actions',
        action: () => go('/app/macs'),
      })
    }
    if (user.role !== 'Monitor') {
      actions.push({
        id: 'a-export',
        label: 'Export report',
        icon: Download,
        section: 'Actions',
        action: () => go('/app/reports'),
      })
    }

    const recent: CommandItem[] = events.slice(0, 5).map(e => ({
      id: `r-${e.id}`,
      label: `${e.type.replace(/_/g, ' ')} — ${e.cameraName}`,
      hint: e.zoneName,
      icon: Clock,
      section: 'Recent',
      action: () => go(`/app/events/${e.id}`),
    }))

    return [...pages, ...macItems, ...branchItems, ...actions, ...recent]
  }, [user, macs, branches, events])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return allItems
    return allItems.filter(
      it =>
        it.label.toLowerCase().includes(q) ||
        (it.hint ?? '').toLowerCase().includes(q),
    )
  }, [allItems, query])

  const grouped = useMemo(() => {
    const by: Record<string, CommandItem[]> = {}
    filtered.forEach(it => {
      by[it.section] = by[it.section] ?? []
      by[it.section].push(it)
    })
    return by
  }, [filtered])

  useEffect(() => { setActive(0) }, [query])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); setOpen(false) }
      else if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => Math.min(a + 1, filtered.length - 1)) }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(a - 1, 0)) }
      else if (e.key === 'Enter') { e.preventDefault(); filtered[active]?.action() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, filtered, active, setOpen])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[10vh]">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-elevated dark:border-gray-800 dark:bg-gray-900"
      >
        <div className="flex items-center gap-3 border-b border-gray-200 dark:border-gray-800 px-4 py-3">
          <Search size={18} className="text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={true}
            aria-controls="cmdk-list"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search pages, Macs, branches, actions…"
            className="flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400 dark:text-gray-50"
          />
          <kbd className="hidden rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs text-gray-500 dark:bg-gray-800 md:inline-block">
            Esc
          </kbd>
        </div>

        <ul id="cmdk-list" className="max-h-[60vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <li className="px-3 py-8 text-center text-sm text-gray-500">No matches</li>
          ) : (
            Object.entries(grouped).map(([section, items]) => (
              <li key={section}>
                <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  {section}
                </p>
                <ul>
                  {items.map(it => {
                    const flatIdx = filtered.indexOf(it)
                    const isActive = flatIdx === active
                    const Icon = it.icon
                    return (
                      <li key={it.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActive(flatIdx)}
                          onClick={it.action}
                          className={cn(
                            'flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                            isActive
                              ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
                              : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800',
                          )}
                        >
                          <Icon size={14} className="shrink-0" />
                          <span className="flex-1 truncate font-medium">{it.label}</span>
                          {it.hint && (
                            <span className="truncate text-xs text-gray-400">{it.hint}</span>
                          )}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </li>
            ))
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 px-4 py-2 text-[11px] text-gray-500">
          <span>↑↓ navigate · ↵ select · Esc close</span>
          <span>{filtered.length} result{filtered.length === 1 ? '' : 's'}</span>
        </div>
      </div>
    </div>,
    document.body,
  )
}
