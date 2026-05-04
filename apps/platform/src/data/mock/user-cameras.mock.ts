import { subMinutes, subHours } from 'date-fns'
import type { Camera, CameraResolution, CameraSourceType, CameraStatus } from '@/types'

interface CameraExtra {
  mountAngle: number
  viewAngle: number
  coverageArea: string
}

const CAMERA_META: Record<string, CameraExtra> = {
  'Main Entrance':          { mountAngle: 180, viewAngle: 120, coverageArea: 'Full entrance lobby, 12m × 6m' },
  'Side Entrance':          { mountAngle: 135, viewAngle: 110, coverageArea: 'Side entry corridor, 8m × 4m' },
  'Exit Gate':              { mountAngle: 0,   viewAngle: 110, coverageArea: 'Exit lane and gate area, 10m × 5m' },
  'Rear Exit':              { mountAngle: 0,   viewAngle: 100, coverageArea: 'Rear exit door and steps, 6m × 4m' },
  'Billing Counter 1':      { mountAngle: 270, viewAngle: 90,  coverageArea: 'Checkout counter 1 & queue, 5m × 4m' },
  'Billing Counter 2':      { mountAngle: 270, viewAngle: 90,  coverageArea: 'Checkout counter 2 & queue, 5m × 4m' },
  'Billing Counter 3':      { mountAngle: 270, viewAngle: 90,  coverageArea: 'Checkout counter 3 & queue, 5m × 4m' },
  'Electronics Section':    { mountAngle: 225, viewAngle: 140, coverageArea: 'Electronics floor, 15m × 12m' },
  'Trial Room Corridor':    { mountAngle: 90,  viewAngle: 100, coverageArea: 'Trial room access corridor, 10m × 3m' },
  'Stock Room Entry':       { mountAngle: 180, viewAngle: 100, coverageArea: 'Stockroom doorway and adjacent area, 6m × 4m' },
  'Stock Room Interior':    { mountAngle: 270, viewAngle: 140, coverageArea: 'Interior storage racks, 18m × 10m' },
  'Loading Bay':            { mountAngle: 90,  viewAngle: 140, coverageArea: 'Delivery dock and vehicle area, 20m × 12m' },
  'Parking Entrance':       { mountAngle: 180, viewAngle: 120, coverageArea: 'Vehicle entry lane, 15m × 8m' },
  'Parking Exit':           { mountAngle: 0,   viewAngle: 120, coverageArea: 'Vehicle exit lane, 15m × 8m' },
  'Parking Lot Zone A':     { mountAngle: 270, viewAngle: 140, coverageArea: 'Parking bay rows A1–A10, 30m × 20m' },
  'Parking Lot Zone B':     { mountAngle: 270, viewAngle: 140, coverageArea: 'Parking bay rows B1–B10, 30m × 20m' },
  'Parking Lot Zone C':     { mountAngle: 90,  viewAngle: 140, coverageArea: 'Parking bay rows C1–C10, 30m × 20m' },
  'Ladies Section':         { mountAngle: 315, viewAngle: 140, coverageArea: "Women's apparel floor, 18m × 14m" },
  'Kids Section':           { mountAngle: 45,  viewAngle: 140, coverageArea: "Children's section, 12m × 10m" },
  'Footwear Section':       { mountAngle: 135, viewAngle: 130, coverageArea: 'Footwear display and seating, 14m × 8m' },
  'Jewellery Counter':      { mountAngle: 270, viewAngle: 90,  coverageArea: 'Jewellery display cases and counter, 6m × 3m' },
  'Security Cabin':         { mountAngle: 180, viewAngle: 100, coverageArea: 'Guard post and immediate perimeter, 8m × 6m' },
  'Elevator Lobby':         { mountAngle: 180, viewAngle: 110, coverageArea: 'Elevator bank and waiting area, 6m × 5m' },
  'Stairwell':              { mountAngle: 90,  viewAngle: 100, coverageArea: 'Stairwell and landing area, 4m × 6m' },
  'Stairwell A':            { mountAngle: 90,  viewAngle: 100, coverageArea: 'Stairwell A and landing, 4m × 6m' },
  'Stairwell B':            { mountAngle: 270, viewAngle: 100, coverageArea: 'Stairwell B and landing, 4m × 6m' },
  'Staff Room':             { mountAngle: 180, viewAngle: 110, coverageArea: 'Staff break room entrance, 5m × 4m' },
  'Checkout Area':          { mountAngle: 270, viewAngle: 120, coverageArea: 'Central checkout area, 10m × 6m' },
  'Grocery Section':        { mountAngle: 225, viewAngle: 140, coverageArea: 'Grocery aisle and shelves, 20m × 15m' },
  'Bakery Counter':         { mountAngle: 90,  viewAngle: 100, coverageArea: 'Bakery display and service counter, 8m × 4m' },
  'Produce Section':        { mountAngle: 180, viewAngle: 130, coverageArea: 'Fresh produce aisles, 16m × 10m' },
  'Dairy & Frozen':         { mountAngle: 270, viewAngle: 120, coverageArea: 'Refrigerated section, 12m × 6m' },
  'Customer Service Desk':  { mountAngle: 180, viewAngle: 110, coverageArea: 'Service desk and queue, 8m × 5m' },
  'Fire Exit A':            { mountAngle: 0,   viewAngle: 100, coverageArea: 'Fire exit door A and landing, 5m × 3m' },
  'Fire Exit B':            { mountAngle: 0,   viewAngle: 100, coverageArea: 'Fire exit door B and landing, 5m × 3m' },
  'Rooftop Access':         { mountAngle: 270, viewAngle: 110, coverageArea: 'Rooftop entry hatch and perimeter, 8m × 6m' },
  'Generator Room':         { mountAngle: 180, viewAngle: 100, coverageArea: 'Generator bay and utility panel, 6m × 5m' },
  'Server Room':            { mountAngle: 90,  viewAngle: 110, coverageArea: 'Server racks and cooling units, 5m × 4m' },
  'Canteen':                { mountAngle: 225, viewAngle: 130, coverageArea: 'Staff canteen seating area, 14m × 10m' },
  'Reception Lobby':        { mountAngle: 180, viewAngle: 120, coverageArea: 'Reception desk and waiting area, 10m × 7m' },
  'Sports Section':         { mountAngle: 45,  viewAngle: 140, coverageArea: 'Sports and fitness equipment floor, 18m × 12m' },
  'Home Appliances':        { mountAngle: 315, viewAngle: 140, coverageArea: 'Home appliance display area, 20m × 14m' },
  'Cafe Area':              { mountAngle: 90,  viewAngle: 120, coverageArea: 'In-store café and seating, 10m × 8m' },
  'ATM Lobby':              { mountAngle: 180, viewAngle: 100, coverageArea: 'ATM alcove and queuing area, 4m × 3m' },
}

const DEFAULT_META: CameraExtra = { mountAngle: 180, viewAngle: 110, coverageArea: 'General area coverage' }

interface MacContext {
  id: string
  branchId: string
  regionId: string
  orgId: string
  floor: string
  tagPrefix: string
  names: string[]
  offlineChannels?: number[]
  degradedChannels?: number[]
}

const MACS: MacContext[] = [
  // ── Banjara Hills ─────────────────────────────────────────────────
  {
    id: 'mac-001', branchId: 'br-001', regionId: 'reg-001', orgId: 'org-001',
    floor: 'Ground Floor A', tagPrefix: 'BH-G',
    names: ['Main Entrance', 'Billing Counter 1', 'Billing Counter 2', 'Electronics Section',
            'Trial Room Corridor', 'Stock Room Entry', 'Customer Service Desk', 'Checkout Area'],
  },
  {
    id: 'mac-002', branchId: 'br-001', regionId: 'reg-001', orgId: 'org-001',
    floor: 'First Floor', tagPrefix: 'BH-1',
    names: ['Side Entrance', 'Ladies Section', 'Kids Section', 'Footwear Section',
            'Elevator Lobby', 'Staff Room', 'Stairwell A', 'Stairwell B'],
  },
  {
    id: 'mac-009', branchId: 'br-001', regionId: 'reg-001', orgId: 'org-001',
    floor: 'Basement B1', tagPrefix: 'BH-B',
    names: ['Parking Entrance', 'Parking Exit', 'Parking Lot Zone A', 'Parking Lot Zone B',
            'Loading Bay', 'Generator Room', 'Security Cabin', 'Fire Exit A'],
  },

  // ── Madhapur ──────────────────────────────────────────────────────
  {
    id: 'mac-003', branchId: 'br-002', regionId: 'reg-001', orgId: 'org-001',
    floor: 'Ground Floor', tagPrefix: 'MD-G',
    names: ['Main Entrance', 'Exit Gate', 'Billing Counter 1', 'Billing Counter 2',
            'Jewellery Counter', 'Security Cabin', 'Grocery Section', 'Produce Section'],
    degradedChannels: [5],
  },
  {
    id: 'mac-004', branchId: 'br-002', regionId: 'reg-001', orgId: 'org-001',
    floor: 'Ground Floor Stock', tagPrefix: 'MD-S',
    names: ['Stock Room Entry', 'Stock Room Interior', 'Loading Bay', 'Parking Entrance',
            'Rear Exit', 'Canteen', 'Server Room'],
  },
  {
    id: 'mac-010', branchId: 'br-002', regionId: 'reg-001', orgId: 'org-001',
    floor: 'First Floor', tagPrefix: 'MD-1',
    names: ['Ladies Section', 'Sports Section', 'Home Appliances', 'Footwear Section',
            'Elevator Lobby', 'Stairwell A', 'Cafe Area', 'Rooftop Access'],
  },

  // ── Andheri West ──────────────────────────────────────────────────
  {
    id: 'mac-005', branchId: 'br-003', regionId: 'reg-002', orgId: 'org-001',
    floor: 'Ground Floor', tagPrefix: 'AW-G',
    names: ['Main Entrance', 'Billing Counter 1', 'Billing Counter 2', 'Billing Counter 3',
            'Electronics Section', 'Parking Entrance', 'Checkout Area', 'ATM Lobby'],
  },
  {
    id: 'mac-006', branchId: 'br-003', regionId: 'reg-002', orgId: 'org-001',
    floor: 'First Floor', tagPrefix: 'AW-1',
    names: ['Ladies Section', 'Kids Section', 'Trial Room Corridor', 'Footwear Section',
            'Stairwell', 'Elevator Lobby', 'Bakery Counter', 'Dairy & Frozen'],
  },
  {
    id: 'mac-011', branchId: 'br-003', regionId: 'reg-002', orgId: 'org-001',
    floor: 'Basement B1', tagPrefix: 'AW-B',
    names: ['Parking Lot Zone A', 'Parking Lot Zone B', 'Parking Lot Zone C',
            'Loading Bay', 'Fire Exit A', 'Fire Exit B', 'Security Cabin'],
  },

  // ── BKC ───────────────────────────────────────────────────────────
  {
    id: 'mac-007', branchId: 'br-004', regionId: 'reg-002', orgId: 'org-001',
    floor: 'Ground Floor', tagPrefix: 'BK-G',
    names: ['Main Entrance', 'Exit Gate', 'Jewellery Counter', 'Billing Counter 1',
            'Billing Counter 2', 'Security Cabin', 'Reception Lobby', 'Customer Service Desk'],
  },
  {
    id: 'mac-008', branchId: 'br-004', regionId: 'reg-002', orgId: 'org-001',
    floor: 'Basement B1', tagPrefix: 'BK-B',
    names: ['Parking Entrance', 'Parking Exit', 'Parking Lot Zone A', 'Parking Lot Zone B',
            'Stairwell', 'Loading Bay'],
    offlineChannels: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'mac-012', branchId: 'br-004', regionId: 'reg-002', orgId: 'org-001',
    floor: 'First Floor', tagPrefix: 'BK-1',
    names: ['Ladies Section', 'Sports Section', 'Home Appliances', 'Kids Section',
            'Cafe Area', 'Stairwell A', 'Elevator Lobby', 'Staff Room'],
  },
]

const RESOLUTIONS: CameraResolution[] = ['1080p', '720p', '1080p', '1080p']
const SOURCES: CameraSourceType[] = ['rtsp', 'nvr', 'scan']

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

export const MOCK_CAMERAS: Camera[] = (() => {
  const rand = mulberry32(99)
  const cams: Camera[] = []
  MACS.forEach(mac => {
    mac.names.forEach((name, i) => {
      const channel = i + 1
      const offline  = mac.offlineChannels?.includes(channel)
      const degraded = mac.degradedChannels?.includes(channel)
      const status: CameraStatus = offline ? 'offline' : degraded ? 'degraded' : 'online'
      const src = SOURCES[Math.floor(rand() * SOURCES.length)]
      const meta = CAMERA_META[name] ?? DEFAULT_META
      const seq = String(channel).padStart(2, '0')
      cams.push({
        id: `${mac.id}-cam-${seq}`,
        macId: mac.id,
        branchId: mac.branchId,
        regionId: mac.regionId,
        orgId: mac.orgId,
        channelNumber: channel,
        name,
        sourceType: src,
        streamUrl: `rtsp://192.168.${mac.branchId.slice(-1)}.${100 + channel}/stream${channel}`,
        status,
        lastSeen: offline
          ? subHours(new Date(), 4)
          : degraded
            ? subMinutes(new Date(), 2)
            : new Date(),
        resolution: RESOLUTIONS[Math.floor(rand() * RESOLUTIONS.length)],
        fps: degraded ? 8 : 25,
        thumbnailUrl: `/mock/cam-${((channel + i) % 6) + 1}.jpg`,
        zones: [],
        ptzEnabled: false,
        floor: mac.floor,
        cameraTag: `${mac.tagPrefix}-${seq}`,
        mountAngle: meta.mountAngle,
        viewAngle: meta.viewAngle,
        coverageArea: meta.coverageArea,
      })
    })
  })
  return cams
})()
