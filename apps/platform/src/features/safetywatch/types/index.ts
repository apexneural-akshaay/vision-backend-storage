export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type AlertStatus = 'open' | 'acknowledged' | 'resolved';
export type AlertType = 'fire' | 'smoke' | 'ppe' | 'sensor' | 'other';
export type ActivePage = 'overview' | 'flow' | 'risk' | 'zones';

export interface Alert {
  id: string;
  time: string;
  facility: string;
  camera: string;
  event: string;
  severity: Severity;
  status: AlertStatus;
  type: AlertType;
}

export interface Sensor {
  id: string;
  name: string;
  type: string;
  active: number;
  total: number;
}

export interface Zone {
  id: string;
  name: string;
  headcount: number;
  facilityId: string;
}

export interface Facility {
  id: string;
  name: string;
  alertCount: number;
  region: string;
}
