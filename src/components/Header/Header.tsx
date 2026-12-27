import { HeaderProps } from './Header.types';
import styles from './Header.module.css';

export function Header({ summary, simulateFailures, onToggleFailures }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <span className={styles.dot} aria-hidden="true" />
          <div>
            <h1 className={styles.title}>Alert Console</h1>
            <p className={styles.subtitle}>Live service alerts &amp; incident triage</p>
          </div>
        </div>

        <div className={styles.right}>
          <dl className={styles.metrics} aria-label="Alert summary">
            <div className={styles.metric}>
              <dt>Open</dt>
              <dd>{summary.open}</dd>
            </div>
            <div className={`${styles.metric} ${styles.warn}`}>
              <dt>Escalated</dt>
              <dd>{summary.escalated}</dd>
            </div>
            <div className={`${styles.metric} ${styles.crit}`}>
              <dt>Critical</dt>
              <dd>{summary.critical}</dd>
            </div>
            <div className={`${styles.metric} ${styles.ok}`}>
              <dt>Resolved</dt>
              <dd>{summary.resolved}</dd>
            </div>
          </dl>

          <label
            className={styles.toggle}
            title="Rejects ~20% of saves so you can see optimistic rollback."
          >
            <input
              type="checkbox"
              checked={simulateFailures}
              onChange={(e) => onToggleFailures(e.target.checked)}
            />
            <span>Simulate 20% failure</span>
          </label>
        </div>
      </div>
    </header>
  );
}
