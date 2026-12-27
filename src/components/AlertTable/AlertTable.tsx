import { KeyboardEvent } from 'react';
import { canResolve } from '../../pages/AlertConsole/alert.types';
import { formatTime } from '../../utils/format';
import { SeverityChip, StatusChip } from '../AlertBadges/AlertBadges';
import { AlertTableProps } from './AlertTable.types';
import styles from './AlertTable.module.css';

export function AlertTable({
  alerts,
  selectedId,
  savingIds,
  onSelect,
  onResolveClick,
  onClearFilters,
}: AlertTableProps) {
  const onRowKeyDown = (e: KeyboardEvent<HTMLTableRowElement>, id: string) => {
    if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onSelect(id);
    }
  };

  if (alerts.length === 0) {
    return (
      <div className={styles.emptyState} role="status" aria-label="No matching alerts">
        <h2>No alerts match these filters</h2>
        <p>Try broadening or clearing your filters to see alerts again.</p>
        <button type="button" className={styles.clearBtn} onClick={onClearFilters}>
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Source</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Created</th>
            <th className={styles.actionCol}>Action</th>
          </tr>
        </thead>
        <tbody>
          {alerts.map((alert) => {
            const selected = alert.id === selectedId;
            const saving = Boolean(savingIds[alert.id]);

            return (
              <tr
                key={alert.id}
                className={selected ? `${styles.row} ${styles.selected}` : styles.row}
                aria-selected={selected}
                tabIndex={0}
                onClick={() => onSelect(alert.id)}
                onKeyDown={(e) => onRowKeyDown(e, alert.id)}
              >
                <td className={`${styles.mono} ${styles.idCell}`}>{alert.id}</td>
                <td className={`${styles.mono} ${styles.muted}`}>{alert.source}</td>
                <td><SeverityChip severity={alert.severity} /></td>
                <td><StatusChip status={alert.status} saving={saving} /></td>
                <td className={`${styles.mono} ${styles.faint}`}>{formatTime(alert.createdAt)}</td>
                <td className={styles.actionCol}>
                  {canResolve(alert.status) ? (
                    <button
                      type="button"
                      className={styles.resolveBtn}
                      disabled={saving}
                      onClick={(e) => {
                        e.stopPropagation();
                        onResolveClick(alert.id);
                      }}
                    >
                      Resolve
                    </button>
                  ) : (
                    <span className={styles.dash} aria-hidden="true">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
