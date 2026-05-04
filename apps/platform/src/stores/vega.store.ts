import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { matchResponse, type VegaChart } from '@/data/mock/vega-responses.mock'
import type { CanvasOutput, Insight, UploadedDoc } from '@/types/vega'

export interface VegaMessage {
  id: string
  role: 'user' | 'vega'
  content: string
  responseType: 'text' | 'table' | 'report'
  timestamp: Date
  isThinking?: boolean
  chart?: VegaChart
  followUpChips?: string[]
}

export interface VegaConversation {
  id: string
  title: string
  messages: VegaMessage[]
  createdAt: Date
  updatedAt: Date
  context?: string
}

export type DrawerTab = 'chat' | 'insights' | 'documents'

const INITIAL_INSIGHTS: Insight[] = [
  {
    id: 'ins-1',
    title: 'BKC Stockroom Unit offline — AI monitoring down',
    body: 'The Mac unit at BKC Store has been offline since 21 Apr 21:48. No cameras in this branch are being processed. 43 alerts are queued with no detection capability.',
    severity: 'critical',
    category: 'system',
    timestamp: '22 Apr 2026, 09:14',
    read: false,
    actionLabel: 'Analyse impact',
    actionQuery: 'Which branch needs attention most urgently?',
  },
  {
    id: 'ins-2',
    title: 'Repeat PPE violations at Banjara Hills',
    body: '3 PPE violations detected at Stock Room Entry in the last 24 hours. This pattern suggests a systemic compliance issue at this entry point.',
    severity: 'critical',
    category: 'compliance',
    timestamp: '22 Apr 2026, 08:30',
    read: false,
    actionLabel: 'Draft corrective plan',
    actionQuery: 'Draft corrective action plan for Banjara Hills PPE violations',
  },
  {
    id: 'ins-3',
    title: 'Mumbai response time 2.3× slower than Hyderabad',
    body: 'Average alert response time in Mumbai is 28 min vs 12 min in Hyderabad. This gap has widened over the last 2 weeks.',
    severity: 'warning',
    category: 'performance',
    timestamp: '22 Apr 2026, 07:00',
    read: false,
    actionLabel: 'Compare regions',
    actionQuery: 'Compare Hyderabad vs Mumbai this month',
  },
  {
    id: 'ins-4',
    title: 'Entry Zone false positive rate at 34%',
    body: 'Entry Zone is triggering false alerts at 34% rate — likely due to lighting changes between 6–8 AM. Sensitivity adjustment recommended.',
    severity: 'warning',
    category: 'performance',
    timestamp: '21 Apr 2026, 17:45',
    read: true,
    actionLabel: 'View analysis',
    actionQuery: 'What is the false positive rate by camera?',
  },
  {
    id: 'ins-5',
    title: 'Compliance dropped 3% week-over-week',
    body: 'Organisation-wide compliance fell from 47% to 44% this week. Primary driver is BKC Store declining from 52% to 44%.',
    severity: 'warning',
    category: 'compliance',
    timestamp: '21 Apr 2026, 09:00',
    read: true,
    actionLabel: 'Show trend',
    actionQuery: 'Show 30-day compliance trend',
  },
  {
    id: 'ins-6',
    title: 'Andheri West improved 18% in response time',
    body: 'Alert response time at Andheri West improved from 21 min to 17 min this week — the only branch showing improvement.',
    severity: 'info',
    category: 'performance',
    timestamp: '21 Apr 2026, 09:00',
    read: true,
  },
]

const INITIAL_DOCUMENTS: UploadedDoc[] = [
  {
    id: 'doc-1',
    name: 'Safety_Audit_Q1_2026.pdf',
    size: 1_240_000,
    type: 'pdf',
    status: 'done',
    uploadedAt: '18 Apr 2026',
    analysisResult: 'Q1 2026 audit found 12 compliance gaps across 3 branches. Banjara Hills had the most citations (5). Overall compliance target of 85% was missed by 18 points.',
  },
  {
    id: 'doc-2',
    name: 'incident_log_march_2026.csv',
    size: 48_000,
    type: 'csv',
    status: 'done',
    uploadedAt: '15 Apr 2026',
    analysisResult: 'March 2026 saw 28 incidents — 11 PPE violations, 9 zone intrusions, 8 camera offline events. Average resolution time: 4.2 hours.',
  },
  {
    id: 'doc-3',
    name: 'OSHA_Guidelines_2026.pdf',
    size: 3_100_000,
    type: 'pdf',
    status: 'ready',
    uploadedAt: '10 Apr 2026',
  },
]

interface VegaState {
  // Chat
  conversations: VegaConversation[]
  activeConversationId: string | null
  isPanelOpen: boolean
  isThinking: boolean
  panelContext?: string
  drawerTab: DrawerTab

  // Canvas
  canvasOutputs: CanvasOutput[]
  activeCanvasIndex: number | null

  // Insights
  insights: Insight[]

  // Documents
  documents: UploadedDoc[]

  // Chat actions
  openPanel: (context?: string) => void
  closePanel: () => void
  setDrawerTab: (tab: DrawerTab) => void
  newConversation: () => void
  selectConversation: (id: string) => void
  sendMessage: (content: string) => Promise<void>
  clearConversations: () => void

  // Canvas actions
  setActiveCanvas: (index: number) => void
  clearCanvas: () => void

  // Insight actions
  markInsightRead: (id: string) => void
  markAllInsightsRead: () => void

  // Document actions
  addDocument: (doc: Omit<UploadedDoc, 'id' | 'uploadedAt'>) => void
  analyzeDocument: (id: string) => Promise<void>
  removeDocument: (id: string) => void
}

const makeId = () => Math.random().toString(36).slice(2, 10)

const makeConversation = (context?: string): VegaConversation => ({
  id: makeId(),
  title: 'New conversation',
  messages: [],
  createdAt: new Date(),
  updatedAt: new Date(),
  context,
})

export const useVegaStore = create<VegaState>()(
  persist(
    (set, get) => ({
      conversations: [],
      activeConversationId: null,
      isPanelOpen: false,
      isThinking: false,
      drawerTab: 'chat',
      canvasOutputs: [],
      activeCanvasIndex: null,
      insights: INITIAL_INSIGHTS,
      documents: INITIAL_DOCUMENTS,

      openPanel: (context) => {
        const { conversations, activeConversationId } = get()
        if (!activeConversationId || conversations.length === 0) {
          const conv = makeConversation(context)
          set({ conversations: [conv, ...conversations], activeConversationId: conv.id, isPanelOpen: true, panelContext: context })
        } else {
          set({ isPanelOpen: true, panelContext: context })
        }
      },

      closePanel: () => set({ isPanelOpen: false }),

      setDrawerTab: (tab) => set({ drawerTab: tab }),

      newConversation: () => {
        const conv = makeConversation()
        set(s => ({ conversations: [conv, ...s.conversations], activeConversationId: conv.id }))
      },

      selectConversation: (id) => set({ activeConversationId: id }),

      sendMessage: async (content: string) => {
        const { activeConversationId } = get()
        let convId = activeConversationId

        if (!convId) {
          const conv = makeConversation()
          convId = conv.id
          set(s => ({ conversations: [conv, ...s.conversations], activeConversationId: conv.id }))
        }

        const userMsg: VegaMessage = {
          id: makeId(),
          role: 'user',
          content,
          responseType: 'text',
          timestamp: new Date(),
        }

        const thinkingMsg: VegaMessage = {
          id: makeId(),
          role: 'vega',
          content: '',
          responseType: 'text',
          timestamp: new Date(),
          isThinking: true,
        }

        set(s => ({
          isThinking: true,
          conversations: s.conversations.map(c =>
            c.id !== convId ? c : {
              ...c,
              title: c.messages.length === 0 ? content.slice(0, 40) : c.title,
              messages: [...c.messages, userMsg, thinkingMsg],
              updatedAt: new Date(),
            },
          ),
        }))

        const response = matchResponse(content)
        await new Promise(r => setTimeout(r, response.thinkingDuration))

        const vegaMsg: VegaMessage = {
          id: makeId(),
          role: 'vega',
          content: response.content,
          responseType: response.responseType,
          timestamp: new Date(),
          chart: response.chart,
          followUpChips: response.followUpChips,
        }

        set(s => {
          const nextOutputs = response.canvasOutput
            ? [...s.canvasOutputs, response.canvasOutput]
            : s.canvasOutputs

          return {
            isThinking: false,
            canvasOutputs: nextOutputs,
            activeCanvasIndex: response.canvasOutput ? nextOutputs.length - 1 : s.activeCanvasIndex,
            conversations: s.conversations.map(c =>
              c.id !== convId ? c : {
                ...c,
                messages: [...c.messages.filter(m => !m.isThinking), vegaMsg],
                updatedAt: new Date(),
              },
            ),
          }
        })
      },

      clearConversations: () => set({ conversations: [], activeConversationId: null, canvasOutputs: [], activeCanvasIndex: null }),

      setActiveCanvas: (index) => set({ activeCanvasIndex: index }),

      clearCanvas: () => set({ canvasOutputs: [], activeCanvasIndex: null }),

      markInsightRead: (id) =>
        set(s => ({ insights: s.insights.map(i => i.id === id ? { ...i, read: true } : i) })),

      markAllInsightsRead: () =>
        set(s => ({ insights: s.insights.map(i => ({ ...i, read: true })) })),

      addDocument: (doc) => {
        const now = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        const newDoc: UploadedDoc = { ...doc, id: makeId(), uploadedAt: now }
        set(s => ({ documents: [newDoc, ...s.documents] }))
      },

      analyzeDocument: async (id) => {
        set(s => ({
          documents: s.documents.map(d => d.id === id ? { ...d, status: 'analyzing' } : d),
        }))
        await new Promise(r => setTimeout(r, 2800))
        set(s => ({
          documents: s.documents.map(d =>
            d.id === id
              ? { ...d, status: 'done', analysisResult: 'Vega has analysed this document and found relevant safety data. Ask Vega to summarise key findings or compare against current performance.' }
              : d,
          ),
        }))
      },

      removeDocument: (id) =>
        set(s => ({ documents: s.documents.filter(d => d.id !== id) })),
    }),
    {
      name: 'vp_vega_v2',
      partialize: s => ({
        conversations: s.conversations,
        activeConversationId: s.activeConversationId,
        canvasOutputs: s.canvasOutputs,
        activeCanvasIndex: s.activeCanvasIndex,
        insights: s.insights,
        documents: s.documents,
      }),
    },
  ),
)
