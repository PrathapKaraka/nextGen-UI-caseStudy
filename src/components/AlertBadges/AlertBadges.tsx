import { SeverityChipProps, StatusChipProps } from './AlertBadges.types';
import styles from './AlertBadges.module.css';

export function SeverityChip({ severity }: SeverityChipProps) {
  const tone = styles[severity.toLowerCase()];
  return (
    <span className={`${styles.chip} ${tone}`}>
      <span className={styles.dot} aria-hidden="true" />
      {severity}
    </span>
  );
}

export function StatusChip({ status, saving = false }: StatusChipProps) {
  const tone = styles[status.toLowerCase()];
  return (
    <span className={`${styles.chip} ${tone}`}>
      {saving && <span className={styles.spinner} aria-hidden="true" />}
      {status}
      {saving && <span className={styles.savingTag}> (saving)</span>}
    </span>
  );
}
