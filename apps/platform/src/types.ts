// Vision Platform — shared domain types (v2: org hierarchy + 4 roles)

// ─── Auth & Roles ──────────────────────────────────────────────────
export type UserRole = 'Owner' | 'RegionManager' | 'StoreManager' | 'Monitor'

export type Action =
  | 'view_all'
  | 'view_region'
  | 'view_branch'
  | 'manage_org'
  | 'manage_regions'
  | 'manage_branches'
  | 'manage_macs'
  | 'manage_cameras'
  | 'manage_zones'
  | 'ack_alerts'
  | 'export'
  | 'manage_api_keys'
  | 'use_vega'

export interface User {
  id: string
  orgId: string
  name: string
  email: string
  phone?: string
  role: UserRole
  regionId?: string // set for RegionManager
  branchId?: string // set for StoreManager + Monitor
  avatar?: string
  jobTitle?: string
  lastLogin: Date
}

// ─── Org Hierarchy ─────────────────────────────────────────────────
export type Industry = 'retail' | 'manufacturing' | 'warehouse' | 'other'

export interface Organization {
  id: string
  name: string
  industry: Industry
  logoUrl?: string
  createdAt: Date
}

export interface Region {
  id: string
  orgId: string
  name: string
  managerId?: string
}

export interface Branch {
  id: string
  regionId: string
  orgId: string
  name: string
  address: string
  managerId?: string
}

// ─── Mac (Edge Device) ─────────────────────────────────────────────
export type MacModel = 'Mac Mini M2' | 'Mac Mini M1' | 'Mac Mini Intel'
export type MacStatus = 'online' | 'offline' | 'degraded'
export type InferenceEngine = 'CoreML' | 'ONNX'

export interface MacDevice {
  id: string
  branchId: string
  regionId: string
  orgId: string
  displayName: string
  serialNumber: string
  model: MacModel
  status: MacStatus
  ipAddress: string
  version: string
  cameraCount: number
  lastHeartbeat: Date
  pairedAt: Date
  pairedBy: string
  cpuUsage: number
  memoryUsage: number
  diskUsage: number
  inferenceEngine: InferenceEngine
  uptime: number // seconds
}

// ─── Cameras ───────────────────────────────────────────────────────
export type CameraSourceType = 'rtsp' | 'nvr' | 'scan'
export type CameraStatus = 'online' | 'offline' | 'degraded'
export type CameraResolution = '720p' | '1080p' | '4K'

export interface Camera {
  id: string
  macId: string
  branchId: string
  regionId: string
  orgId: string
  channelNumber: number // 1–16
  name: string
  sourceType: CameraSourceType
  streamUrl: string
  status: CameraStatus
  lastSeen: Date
  resolution: CameraResolution
  fps: number
  thumbnailUrl: string
  zones: string[]
  ptzEnabled: boolean
  pipelineIds?: string[]
  // Physical installation info
  floor?: string        // e.g. "Ground Floor", "First Floor", "Basement"
  cameraTag?: string    // Physical label e.g. "CAM-01", "BH-G-001"
  mountAngle?: number   // 0–359° compass direction the camera faces
  viewAngle?: number    // Lens field of view in degrees e.g. 90, 120, 140
  coverageArea?: string // Text description e.g. "Main entrance lobby, 12m × 6m"
}

// ─── Zones ─────────────────────────────────────────────────────────
export type PPEType = 'hard_hat' | 'vest' | 'glasses' | 'gloves'
export type ZoneSensitivity = 'low' | 'medium' | 'high'

export interface ZonePoint {
  x: number
  y: number
}

export interface ZoneRule {
  ppeRequired: PPEType[]
  sensitivity: ZoneSensitivity
  alertAfterViolations: number
  withinMinutes: number
}

export interface Zone {
  id: string
  cameraId: string
  name: string
  points: ZonePoint[]
  color: string
  rules: ZoneRule
}

// ─── Alerts & Notifications ────────────────────────────────────────
export type AlertType =
  | 'camera_offline'
  | 'camera_stream_degraded'
  | 'ppe_violation'
  | 'zone_intrusion'
  | 'edge_device_offline' // Mac offline
  | 'mac_high_cpu'
  | 'mac_high_memory'
  | 'storage_low'
  | 'license_expiring'
  | 'loitering'
  | 'fire_smoke'
  | 'crowd_density'
  | 'perimeter_breach'
  | 'vehicle_detected'
  | 'fall_detected'
  | 'tailgating'
  | 'wrong_direction'
  | 'manual_sos'

export type AlertSeverity = 'critical' | 'warning' | 'info'
export type AlertStatus = 'active' | 'acknowledged' | 'resolved'

export interface Alert {
  id: string
  type: AlertType
  severity: AlertSeverity
  title: string
  message: string
  description?: string  // richer multi-line detail shown in alert detail view
  orgId: string
  regionId?: string
  branchId?: string
  macId?: string
  cameraId?: string
  cameraName?: string
  zoneId?: string
  zoneName?: string
  eventId?: string
  timestamp: Date
  status: AlertStatus
  acknowledgedAt?: Date
  acknowledgedBy?: string
  resolvedAt?: Date
}

export interface ChannelDeliveryState {
  sent: boolean
  sentAt?: Date
  failed?: boolean
}

export interface NotificationItem {
  id: string
  alert: Alert
  read: boolean
  createdAt: Date
  channels: {
    inApp: true
    whatsapp?: ChannelDeliveryState
    email?: ChannelDeliveryState
    push?: { sent: boolean }
  }
}

// ─── Incidents ─────────────────────────────────────────────────────
export type IncidentStatus = 'open' | 'in_progress' | 'closed'
export type IncidentSeverity = 'minor' | 'moderate' | 'serious' | 'critical'

export type IncidentActionType =
  | 'verbal_warning'
  | 'ppe_provided'
  | 'area_cordoned'
  | 'worker_removed'
  | 'complied_immediately'
  | 'refused_escalated'
  | 'could_not_identify'
  | 'formal_warning'
  | 'other'

export interface IncidentAction {
  id: string
  actionType: IncidentActionType
  note?: string
  takenBy: string // user id
  takenByName: string
  takenAt: Date
}

export interface Incident {
  id: string
  title: string
  description: string
  severity: IncidentSeverity
  status: IncidentStatus

  // Origin — an incident comes from an alert or event (or is created ad-hoc)
  sourceAlertId?: string
  sourceEventId?: string

  // Scope
  orgId: string
  regionId: string
  branchId: string
  macId?: string
  cameraId?: string
  cameraName?: string
  zoneName?: string

  // Workers involved
  workerIdentifier?: string

  // Follow-up
  followUpRequired: boolean
  followUpDueAt?: Date

  // Attachments (mock — URLs only)
  attachments: string[]

  // Actions trail (closes the compliance loop)
  actions: IncidentAction[]

  createdBy: string
  createdByName: string
  createdAt: Date
  closedAt?: Date
  closedBy?: string
}

// ─── Events ────────────────────────────────────────────────────────
export type EventType =
  | 'ppe_violation'
  | 'zone_intrusion'
  | 'person_detected'
  | 'vehicle_detected'

export type EventFeedback = 'correct' | 'wrong'

export interface VisionEvent {
  id: string
  type: EventType
  severity: AlertSeverity
  orgId: string
  regionId: string
  branchId: string
  macId: string
  cameraId: string
  cameraName: string
  zoneId?: string
  zoneName?: string
  timestamp: Date
  thumbnailUrl: string
  confidence: number
  feedback?: EventFeedback
  feedbackNote?: string
  detectedObjects: string[]
  missingPPE?: PPEType[]
}

// ─── Team ──────────────────────────────────────────────────────────
export interface TeamMember {
  id: string
  name: string
  email: string
  role: UserRole
  regionId?: string
  branchId?: string
  joinedAt: Date
  lastLogin?: Date
  status: 'active' | 'pending'
}

// ─── Settings: Notification Channels ───────────────────────────────
export interface WhatsAppChannelConfig {
  enabled: boolean
  phoneNumbers: string[]
  enabledSeverities: AlertSeverity[]
  dailySummaryEnabled: boolean
  dailySummaryTime: string
}

export interface EmailChannelConfig {
  enabled: boolean
  emailAddresses: string[]
  enabledSeverities: AlertSeverity[]
}

export interface PushChannelConfig {
  enabled: boolean
  permissionGranted: boolean
  enabledSeverities: AlertSeverity[]
}

export interface NotificationChannelSettings {
  whatsapp: WhatsAppChannelConfig
  email: EmailChannelConfig
  push: PushChannelConfig
}

// ─── Retention ─────────────────────────────────────────────────────
export interface RetentionConfig {
  retentionDays: 7 | 14 | 30 | 60 | 90 | 180
  storageUsedPercent: number
  storageUsedGb: number
  storageTotalGb: number
}

// ─── API Keys ──────────────────────────────────────────────────────
export interface ApiKey {
  id: string
  name: string
  prefix: string
  key?: string
  createdAt: Date
  lastUsedAt?: Date
  revoked?: boolean
}

// ─── Pipelines & Plans ─────────────────────────────────────────────
export type PipelineCategory = 'safety' | 'security' | 'analytics'

export interface Pipeline {
  id: string
  name: string
  description: string
  category: PipelineCategory
  iconName: string  // lucide icon name
  alertType?: AlertType
}

export type PlanTier = 'starter' | 'professional' | 'enterprise'

export interface Plan {
  id: string
  name: string
  tier: PlanTier
  description: string
  pipelineIds: string[]
  maxCameras: number   // -1 = unlimited
  maxMacs: number      // -1 = unlimited
  features: string[]
  priceUsd: number     // per month
}

// ── AI Models ──────────────────────────────────────────────────────
export type ModelStatus = 'active' | 'available' | 'upgrade' | 'coming_soon'
export type ModelCategory = 'ppe' | 'zone' | 'behaviour' | 'vehicle' | 'environment' | 'fire_safety'

export interface AIModel {
  id: string
  name: string
  description: string
  category: ModelCategory
  status: ModelStatus
  version: string
  accuracy: number
  inferenceSpeed: string
  requiredPlan: 'starter' | 'pro' | 'enterprise'
  deployedOnMacs: string[]
  detects: string[]
  supportedIndustries?: string[]
  lastUpdated?: Date
  changelog?: string
}

export interface ModelDeployment {
  id: string
  macId: string
  modelId: string
  modelName: string
  modelVersion: string
  cameraIds?: string[]   // cameras this deployment is assigned to; undefined = all cameras on mac
  enabled: boolean
  priority: number
  deployedAt: Date
  stats: {
    detectionsToday: number
    violationsToday: number
    errorsToday: number
    avgConfidence: number
    falsePositiveRate: number
    inferenceMs: number
  }
  performance: {
    last24h: number[]
  }
}

export interface TestDetection {
  id: string
  label: string
  confidence: number
  bbox: { x: number; y: number; w: number; h: number }
  inZone?: string
  isViolation: boolean
  wouldFire: boolean
  timestamp?: number
}

export interface TestZoneResult {
  zoneId: string
  zoneName: string
  detections: number
  violations: number
  complianceRate: number
}

export interface TestRunResults {
  totalDetections: number
  violations: number
  compliant: number
  complianceRate: number
  avgConfidence: number
  detections: TestDetection[]
  zoneResults: TestZoneResult[]
  recommendations: string[]
}

export interface TestRun {
  id: string
  runNumber: number
  modelId: string
  modelName: string
  mediaType: 'image' | 'video'
  mediaName: string
  zones: Zone[]
  confidenceThreshold: number
  results: TestRunResults
  ranAt: Date
  ranBy: string
}

// ─── Helpers ───────────────────────────────────────────────────────
export const PPE_LABELS: Record<PPEType, string> = {
  hard_hat: 'Hard Hat',
  vest: 'Safety Vest',
  glasses: 'Safety Glasses',
  gloves: 'Gloves',
}

export const ROLE_LABELS: Record<UserRole, string> = {
  Owner: 'Owner',
  RegionManager: 'Region Manager',
  StoreManager: 'Store Manager',
  Monitor: 'Monitor',
}

export const INDUSTRY_LABELS: Record<Industry, string> = {
  retail: 'Retail',
  manufacturing: 'Manufacturing',
  warehouse: 'Warehouse & Logistics',
  other: 'Other',
}
