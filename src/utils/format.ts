import { Alert, AlertFilters } from '../pages/AlertConsole/alert.types';

export function filterAlerts(alerts: Alert[], filters: AlertFilters): Alert[] {
  return alerts
    .filter((a) => {
      if (filters.status !== 'ALL' && a.status !== filters.status) return false;
      if (filters.severity !== 'ALL' && a.severity !== filters.severity) return false;
      if (filters.source !== 'ALL' && a.source !== filters.source) return false;
      return true;
    })
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

const formatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
});

export function formatTime(iso: string): string {
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? iso : `${formatter.format(new Date(ms))} UTC`;
}
