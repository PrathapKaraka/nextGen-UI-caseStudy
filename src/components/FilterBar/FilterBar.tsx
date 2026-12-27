import {
  AlertSource,
  AlertStatus,
  SEVERITIES,
  SOURCES,
  STATUSES,
  Severity,
} from '../../pages/AlertConsole/alert.types';
import { FilterBarProps } from './FilterBar.types';
import styles from './FilterBar.module.css';

export function FilterBar({
  filters,
  hasFilters,
  shown,
  total,
  onChange,
  onClear,
}: FilterBarProps) {
  return (
    <section className={styles.bar} aria-label="Alert filters">
      <div className={styles.controls}>
        <label className={styles.field}>
          <span>Status</span>
          <select
            value={filters.status}
            onChange={(e) => onChange('status', e.target.value as AlertStatus | 'ALL')}
          >
            <option value="ALL">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>

        <label className={styles.field}>
          <span>Severity</span>
          <select
            value={filters.severity}
            onChange={(e) => onChange('severity', e.target.value as Severity | 'ALL')}
          >
            <option value="ALL">All severities</option>
            {SEVERITIES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>

        <label className={styles.field}>
          <span>Source</span>
          <select
            value={filters.source}
            onChange={(e) => onChange('source', e.target.value as AlertSource | 'ALL')}
          >
            <option value="ALL">All sources</option>
            {SOURCES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>

        <button type="button" className={styles.clearBtn} onClick={onClear} disabled={!hasFilters}>
          Clear filters
        </button>
      </div>

      <p className={styles.count} aria-live="polite">
        Showing <strong>{shown}</strong> of <strong>{total}</strong>
      </p>
    </section>
  );
}
