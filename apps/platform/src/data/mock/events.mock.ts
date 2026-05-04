import { subDays, subHours, subMinutes } from 'date-fns'
import type { VisionEvent, EventType, AlertSeverity, PPEType } from '@/types'
import { MOCK_CAMERAS } from './user-cameras.mock'

type Distribution = { type: EventType; severity: AlertSeverity; weight: number }

const DIST: Distribution[] = [
  { type: 'ppe_violation', severity: 'critical', weight: 15 },
  { type: 'ppe_violation', severity: 'warning', weight: 25 },
  { type: 'zone_intrusion', severity: 'warning', weight: 20 },
  { type: 'zone_intrusion', severity: 'critical', weight: 10 },
  { type: 'person_detected', severity: 'info', weight: 20 },
  { type: 'vehicle_detected', severity: 'info', weight: 10 },
]

const PPE_SETS: PPEType[][] = [
  ['hard_hat'],
  ['vest'],
  ['hard_hat', 'vest'],
  ['gloves'],
  ['glasses', 'hard_hat'],
]

const mulberry32 = (seed: number) => {
  let t = seed
  return () => {
    t |= 0
    t = (t + 0x6D2B79F5) | 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

export const buildMockEvents = (count = 100): VisionEvent[] => {
  const rand = mulberry32(73)
  const totalWeight = DIST.reduce((s, d) => s + d.weight, 0)
  const events: VisionEvent[] = []
  const candidateCameras = MOCK_CAMERAS.filter(c => c.status !== 'offline')

  for (let i = 0; i < count; i++) {
    const pick = rand() * totalWeight
    let acc = 0
    let d: Distribution = DIST[0]
    for (const item of DIST) {
      acc += item.weight
      if (pick < acc) { d = item; break }
    }

    const cam = candidateCameras[Math.floor(rand() * candidateCameras.length)]
    const daysAgo = Math.floor(rand() * 30)
    const hoursAgo = Math.floor(rand() * 24)
    const minsAgo = Math.floor(rand() * 60)
    const timestamp = subMinutes(subHours(subDays(new Date(), daysAgo), hoursAgo), minsAgo)

    const withFeedback = i < 15
    const feedback = withFeedback ? (rand() > 0.3 ? 'correct' : 'wrong') : undefined

    events.push({
      id: `evt-${String(i + 1).padStart(3, '0')}`,
      type: d.type,
      severity: d.severity,
      orgId: cam.orgId,
      regionId: cam.regionId,
      branchId: cam.branchId,
      macId: cam.macId,
      cameraId: cam.id,
      cameraName: cam.name,
      timestamp,
      thumbnailUrl: `/mock/event-${(i % 6) + 1}.jpg`,
      confidence: 0.65 + rand() * 0.34,
      feedback,
      feedbackNote: feedback === 'wrong' ? 'Lighting condition caused false detection' : undefined,
      detectedObjects: d.type === 'vehicle_detected' ? ['Vehicle'] : ['Person'],
      missingPPE: d.type === 'ppe_violation' ? PPE_SETS[Math.floor(rand() * PPE_SETS.length)] : undefined,
    })
  }

  return events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
}

export const MOCK_EVENTS = buildMockEvents(100)
