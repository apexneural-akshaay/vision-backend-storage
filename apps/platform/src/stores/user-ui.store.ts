import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Theme = 'light' | 'dark'

interface UIState {
  theme: Theme
  sidebarCollapsed: boolean
  commandPaletteOpen: boolean
  notificationPanelOpen: boolean

  // Per-branch Mac preference (selected Mac tab)
  selectedMacByBranch: Record<string, string> // branchId -> macId

  toggleTheme: () => void
  setTheme: (t: Theme) => void
  toggleSidebar: () => void
  setCommandPaletteOpen: (open: boolean) => void
  setNotificationPanelOpen: (open: boolean) => void
  setSelectedMacForBranch: (branchId: string, macId: string) => void
}

const applyTheme = (theme: Theme) => {
  const root = document.documentElement
  if (theme === 'dark') root.classList.add('dark')
  else root.classList.remove('dark')
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      sidebarCollapsed: false,
      commandPaletteOpen: false,
      notificationPanelOpen: false,
      selectedMacByBranch: {},

      toggleTheme: () => {
        const next: Theme = get().theme === 'light' ? 'dark' : 'light'
        applyTheme(next)
        set({ theme: next })
      },
      setTheme: t => {
        applyTheme(t)
        set({ theme: t })
      },
      toggleSidebar: () => set(s => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setCommandPaletteOpen: open => set({ commandPaletteOpen: open }),
      setNotificationPanelOpen: open => set({ notificationPanelOpen: open }),
      setSelectedMacForBranch: (branchId, macId) =>
        set(s => ({ selectedMacByBranch: { ...s.selectedMacByBranch, [branchId]: macId } })),
    }),
    {
      name: 'vp_ui_v2',
      partialize: s => ({
        theme: s.theme,
        sidebarCollapsed: s.sidebarCollapsed,
        selectedMacByBranch: s.selectedMacByBranch,
      }),
      onRehydrateStorage: () => state => {
        if (state) applyTheme(state.theme)
      },
    },
  ),
)
