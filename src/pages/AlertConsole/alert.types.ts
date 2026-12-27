export type Severity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type AlertStatus = 'OPEN' | 'ESCALATED' | 'AUTO_CLOSED' | 'RESOLVED';
export type AlertSource = 'tracking-svc' | 'billing-svc' | 'auth-svc';

export interface HistoryEntry {
  state: AlertStatus;
  ts: string;
  note?: string;
}

export interface Alert {
  id: string;
  source: AlertSource;
  severity: Severity;
  status: AlertStatus;
  createdAt: string;
  summary: string;
  history: HistoryEntry[];
}

export interface AlertFilters {
  status: AlertStatus | 'ALL';
  severity: Severity | 'ALL';
  source: AlertSource | 'ALL';
}

export interface Toast {
  id: number;
  kind: 'success' | 'error';
  text: string;
}

export interface AlertSummary {
  open: number;
  escalated: number;
  critical: number;
  resolved: number;
}

export const SEVERITIES: Severity[] = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
export const STATUSES: AlertStatus[] = ['OPEN', 'ESCALATED', 'AUTO_CLOSED', 'RESOLVED'];
export const SOURCES: AlertSource[] = ['tracking-svc', 'billing-svc', 'auth-svc'];

export const EMPTY_FILTERS: AlertFilters = {
  status: 'ALL',
  severity: 'ALL',
  source: 'ALL',
};

export const canResolve = (status: AlertStatus) =>
  status === 'OPEN' || status === 'ESCALATED';
