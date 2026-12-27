import { ToastContainerProps } from './ToastContainer.types';
import styles from './ToastContainer.module.css';

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className={styles.toasts} aria-label="Notifications">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={t.kind === 'error' ? `${styles.toast} ${styles.error}` : styles.toast}
          role={t.kind === 'error' ? 'alert' : 'status'}
        >
          <span>{t.text}</span>
          <button
            type="button"
            className={styles.close}
            aria-label="Dismiss notification"
            onClick={() => onDismiss(t.id)}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
