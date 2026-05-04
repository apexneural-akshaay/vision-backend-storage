import { Alert, Sensor, Zone, Facility } from '../types';

export const MOCK_ALERTS: Alert[] = [
  { id: '1', time: '21:49', facility: 'Plant A – Welding Bay',    camera: 'CAM-WB04',  event: 'Fire alarm triggered',    severity: 'critical', status: 'open',         type: 'fire'   },
  { id: '2', time: '21:46', facility: 'Boiler House G1',          camera: 'BH12',      event: 'Smoke detected',          severity: 'critical', status: 'open',         type: 'smoke'  },
  { id: '3', time: '20:11', facility: 'Assembly East',            camera: 'CAM-AL09',  event: 'PPE – no helmet',         severity: 'high',     status: 'acknowledged', type: 'ppe'    },
  { id: '4', time: '19:55', facility: 'Chemical Storage B2',      camera: 'CAM-CS03',  event: 'PPE – no vest',           severity: 'high',     status: 'acknowledged', type: 'ppe'    },
  { id: '5', time: '19:18', facility: 'Lab Wing L2',              camera: 'LW01',      event: 'Sensor offline',          severity: 'medium',   status: 'resolved',     type: 'sensor' },
  { id: '6', time: '18:55', facility: 'Generator Room',           camera: 'GR07',      event: 'CO elevated',             severity: 'critical', status: 'open',         type: 'smoke'  },
  { id: '7', time: '18:31', facility: 'Paint Booth P4',           camera: 'PB11',      event: 'PPE – no gloves',         severity: 'high',     status: 'open',         type: 'ppe'    },
  { id: '8', time: '17:48', facility: 'Cold Storage W2',          camera: 'CW02',      event: 'Thermal anomaly',         severity: 'medium',   status: 'acknowledged', type: 'other'  },
];

export const MOCK_SENSORS: Sensor[] = [
  { id: 's1',  name: 'Smoke det.',   type: 'smoke',    active: 40,  total: 40  },
  { id: 's2',  name: 'Thermal cam',  type: 'thermal',  active: 130, total: 130 },
  { id: 's3',  name: 'Gas sensor',   type: 'gas',      active: 80,  total: 80  },
  { id: 's4',  name: 'PPE cam',      type: 'ppe',      active: 142, total: 192 },
  { id: 's5',  name: 'Heat sensor',  type: 'heat',     active: 88,  total: 99  },
  { id: 's6',  name: 'CO detect.',   type: 'co',       active: 145, total: 147 },
  { id: 's7',  name: 'Fire panel',   type: 'fire',     active: 123, total: 151 },
  { id: 's8',  name: 'Sprinkler',    type: 'sprinkler',active: 4,   total: 110 },
];

export const MOCK_ZONES: Zone[] = [
  { id: 'z1', name: 'Welding Bay – Unit 3',    headcount: 2694, facilityId: 'f1' },
  { id: 'z2', name: 'Chemical Storage – B2',   headcount: 2524, facilityId: 'f1' },
  { id: 'z3', name: 'Assembly Line – East',    headcount: 2222, facilityId: 'f1' },
  { id: 'z4', name: 'Generator Room – G1',     headcount: 2193, facilityId: 'f1' },
  { id: 'z5', name: 'Paint Booth – Block 4',   headcount: 2153, facilityId: 'f1' },
  { id: 'z6', name: 'Boiler House – P1',       headcount: 2019, facilityId: 'f1' },
  { id: 'z7', name: 'Cold Storage – W2',       headcount: 1611, facilityId: 'f1' },
  { id: 'z8', name: 'Lab Wing – L3',           headcount: 1490, facilityId: 'f1' },
  { id: 'z9', name: 'Loading Dock – D1',       headcount: 1210, facilityId: 'f1' },
];

export const MOCK_FACILITIES: Facility[] = [
  { id: 'f1', name: 'Plant A – Unit 3',    alertCount: 85,  region: 'North' },
  { id: 'f2', name: 'Warehouse Block B',   alertCount: 72,  region: 'North' },
  { id: 'f3', name: 'Chemical Wing',       alertCount: 68,  region: 'East'  },
  { id: 'f4', name: 'Paint Booth P4',      alertCount: 62,  region: 'South' },
  { id: 'f5', name: 'Generator House',     alertCount: 58,  region: 'South' },
  { id: 'f6', name: 'Lab Wing L2',         alertCount: 54,  region: 'West'  },
  { id: 'f7', name: 'Cold Storage',        alertCount: 50,  region: 'West'  },
];

export const HOURLY_ALERTS_24H = [
  2, 1, 0, 1, 3, 8, 22, 45, 78, 102, 118, 134,
  141, 158, 162, 148, 127, 98, 72, 55, 38, 24, 14, 6,
];

export const ALERT_TYPE_SPLIT = [
  { label: 'PPE',     value: 1382, color: '#457B9D' },
  { label: 'Smoke',   value: 890,  color: '#F4845F' },
  { label: 'Fire',    value: 641,  color: '#E63946' },
  { label: 'Offline', value: 480,  color: '#FFBA08' },
  { label: 'Other',   value: 1220, color: '#B4B2A9' },
];

export const TOP_CAMERAS = {
  labels: ['CAM-WB04','CAM-NB2','CAM-JA01','CAM-JA03','CAM-T10','CAM-PT15','CAM-JB11','CAM-KP12','CAM-RJ07','CAM-HG08'],
  values: [26, 22, 19, 18, 16, 15, 14, 13, 12, 11],
};

export const BY_FACILITY = {
  labels: ['Plant A','Warehouse B','Chem Wing','Paint Booth','Generator','Lab Wing','Cold Store','Assembly'],
  values: [85, 72, 68, 62, 58, 54, 50, 46],
  colors: ['#E63946','#F4845F','#FFBA08','#2DC653','#457B9D','#8338EC','#06D6A0','#B4B2A9'],
};

export const EVENT_TIMELINE = {
  labels: ['Apr 17','Apr 18','Apr 19','Apr 20','Apr 21','Apr 22','Apr 23','Apr 24'],
  values: [510, 498, 540, 541, 530, 516, 548, 560],
};

export const ENTRY_INTENSITY = [
  { hour: '08:00', count: 280 },
  { hour: '09:00', count: 520 },
  { hour: '10:00', count: 810 },
  { hour: '11:00', count: 940 },
  { hour: '12:00', count: 1020 },
  { hour: '13:00', count: 980 },
  { hour: '14:00', count: 1100 },
  { hour: '15:00', count: 1060 },
  { hour: '16:00', count: 920 },
  { hour: '17:00', count: 410 },
];

export const ZONE_PRESENCE = {
  labels: ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00'],
  workers:     [42, 88, 130, 155, 162, 158, 170, 165, 148, 80],
  supervisors: [8,  14,  18,  20,  20,  19,  21,  20,  18,  10],
};

export const DWELL_BY_ZONE = {
  labels: ['Assembly','Storage','Lab','Boiler','Paint'],
  values: [6.2, 4.8, 3.1, 5.5, 4.2],
  colors: ['#E63946','#457B9D','#2DC653','#F4845F','#8338EC'],
};

export const HOURLY_COMPARISON = {
  labels: ['08:00','10:00','12:00','14:00','16:00','18:00'],
  weldingBay:   [180, 240, 320, 460, 380, 210],
  assemblyLine: [150, 210, 280, 410, 340, 180],
  paintBooth:   [120, 170, 230, 340, 290, 160],
};

export const TOP_FACILITIES_FLOW = [
  { name: 'Plant A – Unit 3',  count: 2694 },
  { name: 'Warehouse Block B', count: 2524 },
  { name: 'Chemical Wing',     count: 2222 },
  { name: 'Paint Booth P4',    count: 2193 },
  { name: 'Generator House',   count: 2153 },
  { name: 'Lab Wing L2',       count: 2019 },
  { name: 'Cold Storage',      count: 1611 },
];

export const LIVE_FEED = [
  { type: 'fire'  as const, event: 'Fire alarm triggered',    location: 'Plant A · CAM-WB04',      time: '21:49' },
  { type: 'smoke' as const, event: 'Smoke above threshold',   location: 'Boiler House · BH12',     time: '21:46' },
  { type: 'ppe'   as const, event: 'No helmet detected',      location: 'Assembly Line · AL09',    time: '20:11' },
  { type: 'ppe'   as const, event: 'Missing safety vest',     location: 'Chemical Storage · CS03', time: '19:55' },
  { type: 'ok'    as const, event: 'Sensor self-test passed', location: 'Lab Wing · LW01',         time: '19:18' },
  { type: 'smoke' as const, event: 'CO level elevated',       location: 'Generator Room · GR07',   time: '18:55' },
  { type: 'ppe'   as const, event: 'No gloves detected',      location: 'Paint Booth · PB11',      time: '18:31' },
];
