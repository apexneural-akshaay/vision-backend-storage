export type CanvasOutputType = 'chart' | 'metrics' | 'risk' | 'report'

export interface ChartOutput {
  type: 'chart'
  chartType: 'bar' | 'line' | 'area'
  title: string
  subtitle?: string
  data: Record<string, string | number>[]
  xKey: string
  yKeys: { key: string; color: string; label: string }[]
  narrative: string
  generatedAt: string
}

export interface MetricItem {
  label: string
  value: string | number
  unit?: string
  trend?: number
  status?: 'good' | 'warning' | 'critical'
}

export interface MetricsOutput {
  type: 'metrics'
  title: string
  subtitle?: string
  metrics: MetricItem[]
  summary: string
  generatedAt: string
}

export interface ZoneRisk {
  name: string
  risk: number
  alerts: number
  trend: 'up' | 'down' | 'flat'
}

export interface RiskOutput {
  type: 'risk'
  title: string
  zones: ZoneRisk[]
  overallRisk: number
  narrative: string
  generatedAt: string
}

export interface ReportSection {
  title: string
  content: string
  status: 'ok' | 'warning' | 'critical'
}

export interface ReportOutput {
  type: 'report'
  title: string
  subtitle?: string
  score: number
  sections: ReportSection[]
  actions: string[]
  generatedAt: string
}

export type CanvasOutput = ChartOutput | MetricsOutput | RiskOutput | ReportOutput

export type InsightSeverity = 'critical' | 'warning' | 'info'

export interface Insight {
  id: string
  title: string
  body: string
  severity: InsightSeverity
  category: 'compliance' | 'alert' | 'performance' | 'system'
  timestamp: string
  read: boolean
  actionLabel?: string
  actionQuery?: string
}

export interface UploadedDoc {
  id: string
  name: string
  size: number
  type: 'pdf' | 'csv' | 'xlsx'
  status: 'ready' | 'analyzing' | 'done'
  uploadedAt: string
  analysisResult?: string
}
