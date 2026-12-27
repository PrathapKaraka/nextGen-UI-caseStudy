import { AlertDetailPanel } from '../../components/AlertDetailPanel/AlertDetailPanel';
import { AlertTable } from '../../components/AlertTable/AlertTable';
import { FilterBar } from '../../components/FilterBar/FilterBar';
import { Header } from '../../components/Header/Header';
import { ToastContainer } from '../../components/ToastContainer/ToastContainer';
import { useAlerts, UseAlertsOptions } from '../../hooks/useAlerts';
import styles from './AlertConsoleScreen.module.css';

export function AlertConsoleScreen(props: UseAlertsOptions = {}) {
  const {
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
    clearFilters,
    selectAlert,
    openResolve,
    closeResolve,
    setDraft,
    setSimulateFailures,
    resolveAlert,
    dismissToast,
  } = useAlerts(props);

  const hiddenByFilter = Boolean(
    selectedAlert && !visibleAlerts.some((a) => a.id === selectedAlert.id),
  );

  return (
    <div className={styles.shell}>
      <Header
        summary={summary}
        simulateFailures={simulateFailures}
        onToggleFailures={setSimulateFailures}
      />

      <main className={styles.main}>
        <div className={styles.layout}>
          <section className={styles.tableCard} aria-label="Alerts list">
            <FilterBar
              filters={filters}
              hasFilters={hasFilters}
              shown={visibleAlerts.length}
              total={alerts.length}
              onChange={setFilter}
              onClear={clearFilters}
            />
            <AlertTable
              alerts={visibleAlerts}
              selectedId={selectedId}
              savingIds={savingIds}
              onSelect={selectAlert}
              onResolveClick={openResolve}
              onClearFilters={clearFilters}
            />
          </section>

          <AlertDetailPanel
            alert={selectedAlert}
            hiddenByFilter={hiddenByFilter}
            saving={selectedAlert ? Boolean(savingIds[selectedAlert.id]) : false}
            formOpen={selectedAlert ? Boolean(openForms[selectedAlert.id]) : false}
            draft={selectedAlert ? drafts[selectedAlert.id] ?? '' : ''}
            simulateFailures={simulateFailures}
            onOpenForm={openResolve}
            onCloseForm={closeResolve}
            onDraftChange={setDraft}
            onSubmitResolve={resolveAlert}
          />
        </div>
      </main>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
