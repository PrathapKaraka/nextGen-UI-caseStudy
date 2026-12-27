import {
  Alert,
  AlertSource,
  AlertStatus,
  HistoryEntry,
  SEVERITIES,
  SOURCES,
  STATUSES,
} from '../pages/AlertConsole/alert.types';

export const SAVE_DELAY_MS = 800;

const SUMMARIES: Record<AlertSource, string[]> = {
  'tracking-svc': [
    'GPS telemetry lag above threshold',
    'WebSocket fanout saturation on ap-south-1',
    'Dropped heartbeats on fleet partition B',
    'ETA worker retry queue backing up',
  ],
  'billing-svc': [
    'Invoice reconciliation consumer stalled',
    'Payment webhook timeout spike',
    'Ledger lock contention on batch job',
    'Tax service returning 503 responses',
  ],
  'auth-svc': [
    'JWT refresh p99 latency above 900ms',
    'OAuth callback failure spike',
    'Redis session failover triggered',
    'Login rate limiter rejecting bursts',
  ],
};

const RESOLVED_NOTES = [
  'Scaled consumer replicas from 3 to 6.',
  'Cleared stuck DLQ batch.',
  'Rolled back config flag.',
  'Restarted worker pod and verified health.',
];

// Pattern arrays give a realistic, repeatable distribution without pulling in a PRNG.
const SEVERITY_PATTERN = [0, 1, 2, 1, 3, 2, 0, 1, 2, 3, 1, 2] as const;
const STATUS_PATTERN = [0, 1, 0, 2, 3, 0, 1, 0, 2, 1, 3, 0] as const;

const addMinutes = (iso: string, mins: number) =>
  new Date(Date.parse(iso) + mins * 60_000).toISOString();

function makeHistory(createdAt: string, status: AlertStatus, idx: number): HistoryEntry[] {
  const entries: HistoryEntry[] = [{ state: 'OPEN', ts: createdAt }];
  if (status === 'OPEN') return entries;

  const nextTs = addMinutes(createdAt, 12 + (idx % 25));

  if (status === 'ESCALATED') {
    entries.push({ state: 'ESCALATED', ts: nextTs });
  } else if (status === 'AUTO_CLOSED') {
    entries.push({
      state: 'AUTO_CLOSED',
      ts: nextTs,
      note: 'Metric returned within baseline for 15 minutes.',
    });
  } else {
    if (idx % 2 === 0) entries.push({ state: 'ESCALATED', ts: nextTs });
    entries.push({
      state: 'RESOLVED',
      ts: addMinutes(nextTs, 18 + (idx % 30)),
      note: RESOLVED_NOTES[idx % RESOLVED_NOTES.length],
    });
  }

  return entries;
}

export function generateMockAlerts(count = 60): Alert[] {
  const anchorMs = Date.parse('2026-08-18T10:30:00Z');
  const list: Alert[] = [];

  for (let i = 1; i <= count; i++) {
    const id = `AL-${String(i).padStart(3, '0')}`;

    // Keep the exact AL-042 record from the prompt so worked examples match 1:1.
    if (id === 'AL-042') {
      const createdAt = '2026-08-17T22:10:00Z';
      list.push({
        id,
        source: 'billing-svc',
        severity: 'HIGH',
        status: 'ESCALATED',
        createdAt,
        summary: 'Invoice reconciliation consumer stalled',
        history: [
          { state: 'OPEN', ts: createdAt },
          { state: 'ESCALATED', ts: '2026-08-17T22:34:00Z' },
        ],
      });
      continue;
    }

    const source = SOURCES[i % SOURCES.length];
    const severity = SEVERITIES[SEVERITY_PATTERN[i % SEVERITY_PATTERN.length]];
    const status = STATUSES[STATUS_PATTERN[i % STATUS_PATTERN.length]];
    const minutesAgo = (count - i) * 140 + (i % 5) * 17;
    const createdAt = new Date(anchorMs - minutesAgo * 60_000).toISOString();
    const summaries = SUMMARIES[source];

    list.push({
      id,
      source,
      severity,
      status,
      createdAt,
      summary: summaries[i % summaries.length],
      history: makeHistory(createdAt, status, i),
    });
  }

  return list.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export interface SaveOptions {
  simulateFailure?: boolean;
  delayMs?: number;
  failureRate?: number;
}

export function saveAlert(
  id: string,
  note: string,
  { simulateFailure = false, delayMs = SAVE_DELAY_MS, failureRate = 0.2 }: SaveOptions = {},
): Promise<{ id: string; note: string; savedAt: string }> {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (simulateFailure && Math.random() < failureRate) {
        reject(new Error(`Failed to resolve ${id} (simulated 503).`));
        return;
      }
      resolve({ id, note, savedAt: new Date().toISOString() });
    }, delayMs);
  });
}
