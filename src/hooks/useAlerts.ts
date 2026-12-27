import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateMockAlerts, saveAlert } from '../data/mockAlerts';
import { Alert, AlertFilters, canResolve, EMPTY_FILTERS, Toast } from '../pages/AlertConsole/alert.types';
import { filterAlerts } from '../utils/format';

export interface UseAlertsOptions {
  initialAlerts?: Alert[];
  saveFn?: typeof saveAlert;
  defaultSimulateFailures?: boolean;
}

export function useAlerts({
  initialAlerts,
  saveFn = saveAlert,
  defaultSimulateFailures = true,
}: UseAlertsOptions = {}) {
  const [alerts, setAlerts] = useState<Alert[]>(() => initialAlerts ?? generateMockAlerts());
  const [filters, setFilters] = useState<AlertFilters>(EMPTY_FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(() => alerts[0]?.id ?? null);
  const [savingIds, setSavingIds] = useState<Record<string, boolean>>({});
  const [openForms, setOpenForms] = useState<Record<string, boolean>>({});
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [simulateFailures, setSimulateFailures] = useState(defaultSimulateFailures);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Refs avoid stale snapshots inside async callbacks and stop double-submits synchronously.
  const alertsRef = useRef(alerts);
  alertsRef.current = alerts;
  const inFlight = useRef(new Set<string>());
  const toastSeq = useRef(0);
  const toastTimers = useRef(new Map<number, number>());

  useEffect(() => {
    const timers = toastTimers.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };
  }, []);

  const dismissToast = useCallback((id: number) => {
    const timer = toastTimers.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      toastTimers.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (kind: Toast['kind'], text: string) => {
      const id = ++toastSeq.current;
      setToasts((prev) => [...prev, { id, kind, text }]);
      const timer = window.setTimeout(() => dismissToast(id), 5000);
      toastTimers.current.set(id, timer);
    },
    [dismissToast],
  );

  const visibleAlerts = useMemo(() => filterAlerts(alerts, filters), [alerts, filters]);
  const selectedAlert = useMemo(
    () => alerts.find((a) => a.id === selectedId) ?? null,
    [alerts, selectedId],
  );

  const hasFilters =
    filters.status !== 'ALL' || filters.severity !== 'ALL' || filters.source !== 'ALL';

  const summary = useMemo(() => {
    let open = 0;
    let escalated = 0;
    let critical = 0;
    let resolved = 0;
    for (const a of alerts) {
      if (a.status === 'OPEN') open++;
      else if (a.status === 'ESCALATED') escalated++;
      else if (a.status === 'RESOLVED') resolved++;
      if (a.severity === 'CRITICAL' && canResolve(a.status)) critical++;
    }
    return { open, escalated, critical, resolved };
  }, [alerts]);

  const setFilter = <K extends keyof AlertFilters>(key: K, value: AlertFilters[K]) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  const openResolve = (id: string) => {
    setSelectedId(id);
    setOpenForms((prev) => ({ ...prev, [id]: true }));
  };

  const closeResolve = (id: string) =>
    setOpenForms((prev) => ({ ...prev, [id]: false }));

  const setDraft = (id: string, note: string) =>
    setDrafts((prev) => ({ ...prev, [id]: note }));

  async function resolveAlert(id: string, rawNote: string) {
    const note = rawNote.trim();
    if (!note || inFlight.current.has(id)) return;

    const current = alertsRef.current.find((a) => a.id === id);
    if (!current || !canResolve(current.status)) return;

    const prevStatus = current.status;
    const prevHistory = current.history;
    const nextEntry = { state: 'RESOLVED' as const, ts: new Date().toISOString(), note };

    inFlight.current.add(id);
    setSavingIds((prev) => ({ ...prev, [id]: true }));
    setDrafts((prev) => ({ ...prev, [id]: rawNote }));

    // Optimistic flip updates canonical state so mid-flight filter changes never drop it.
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: 'RESOLVED', history: [...a.history, nextEntry] } : a,
      ),
    );

    try {
      await saveFn(id, note, { simulateFailure: simulateFailures });
      setOpenForms((prev) => ({ ...prev, [id]: false }));
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      notify('success', `${id} marked as RESOLVED.`);
    } catch (err) {
      setAlerts((prev) =>
        prev.map((a) =>
          a.id === id ? { ...a, status: prevStatus, history: prevHistory } : a,
        ),
      );
      setOpenForms((prev) => ({ ...prev, [id]: true }));
      const msg = err instanceof Error ? err.message : `Failed to resolve ${id}.`;
      notify('error', `${msg} Rolled back to ${prevStatus}.`);
    } finally {
      inFlight.current.delete(id);
      setSavingIds((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  }

  return {
    alerts,
    visibleAlerts,
    filters,
    hasFilters,
    selectedId,
    selectedAlert,
    savingIds,
    openForms,
    drafts,
    simulateFailures,
    toasts,
    summary,
    setFilter,
    clearFilters: () => setFilters(EMPTY_FILTERS),
    selectAlert: setSelectedId,
    openResolve,
    closeResolve,
    setDraft,
    setSimulateFailures,
    resolveAlert,
    dismissToast,
  };
}
