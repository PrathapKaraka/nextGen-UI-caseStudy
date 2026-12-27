import { FormEvent, useEffect, useRef, useState } from 'react';
import { canResolve } from '../../pages/AlertConsole/alert.types';
import { formatTime } from '../../utils/format';
import { SeverityChip, StatusChip } from '../AlertBadges/AlertBadges';
import { AlertDetailPanelProps } from './AlertDetailPanel.types';
import styles from './AlertDetailPanel.module.css';

export function AlertDetailPanel({
  alert,
  hiddenByFilter,
  saving,
  formOpen,
  draft,
  simulateFailures,
  onOpenForm,
  onCloseForm,
  onDraftChange,
  onSubmitResolve,
}: AlertDetailPanelProps) {
  const [error, setError] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => setError(''), [alert?.id, formOpen]);
  useEffect(() => {
    if (formOpen) textareaRef.current?.focus();
  }, [formOpen, alert?.id]);

  if (!alert) {
    return (
      <aside className={`${styles.panel} ${styles.empty}`} aria-label="Alert details">
        <p>Select an alert to inspect its history.</p>
      </aside>
    );
  }

  const resolvable = canResolve(alert.status);
  const timeline = [...alert.history].sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!alert || saving) return;

    if (!draft.trim()) {
      setError('Resolution note is required.');
      textareaRef.current?.focus();
      return;
    }

    setError('');
    await onSubmitResolve(alert.id, draft);
  }

  return (
    <aside className={styles.panel} aria-label={`Details for alert ${alert.id}`}>
      <div className={styles.head}>
        <div>
          <span className={styles.label}>Alert</span>
          <h2 className={styles.title}>{alert.id}</h2>
        </div>
        <div className={styles.chips}>
          <SeverityChip severity={alert.severity} />
          <StatusChip status={alert.status} saving={saving} />
        </div>
      </div>

      {hiddenByFilter && (
        <p className={styles.noteBox} role="status">
          Hidden by current table filters — updates still apply.
        </p>
      )}

      <p className={styles.summary}>{alert.summary}</p>

      <dl className={styles.meta}>
        <div>
          <dt>Source</dt>
          <dd className={styles.mono}>{alert.source}</dd>
        </div>
        <div>
          <dt>Created</dt>
          <dd className={styles.mono}>{formatTime(alert.createdAt)}</dd>
        </div>
        <div>
          <dt>Events</dt>
          <dd>{timeline.length}</dd>
        </div>
      </dl>

      <section aria-label="State history timeline">
        <h3 className={styles.label}>Timeline</h3>
        <ol className={styles.timeline}>
          {timeline.map((entry, idx) => (
            <li
              key={`${entry.state}-${entry.ts}-${idx}`}
              className={styles[entry.state.toLowerCase()]}
            >
              <span className={styles.tlDot} aria-hidden="true" />
              <div>
                <div className={styles.tlRow}>
                  <strong>{entry.state}</strong>
                  <time className={`${styles.mono} ${styles.faint}`} dateTime={entry.ts}>
                    {formatTime(entry.ts)}
                  </time>
                </div>
                {entry.note && <p className={styles.tlNote}>{entry.note}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.resolveBox} aria-label="Resolve alert">
        {saving && (
          <div className={styles.savingBar} role="status">
            <span className={styles.spinner} aria-hidden="true" />
            Saving resolution for <strong>{alert.id}</strong>…
          </div>
        )}

        {resolvable && !formOpen && (
          <button
            type="button"
            className={`${styles.btn} ${styles.primary} ${styles.full}`}
            disabled={saving}
            onClick={() => onOpenForm(alert.id)}
          >
            Resolve alert
          </button>
        )}

        {(resolvable || saving) && formOpen && (
          <form onSubmit={handleSubmit} className={styles.form} noValidate>
            <label htmlFor={`note-${alert.id}`} className={styles.label}>
              Resolution note <span className={styles.req}>*</span>
            </label>
            <textarea
              ref={textareaRef}
              id={`note-${alert.id}`}
              rows={3}
              value={draft}
              disabled={saving}
              placeholder="What fixed it? e.g. Restarted consumer"
              aria-invalid={Boolean(error)}
              onChange={(e) => {
                onDraftChange(alert.id, e.target.value);
                if (error && e.target.value.trim()) setError('');
              }}
            />
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
            <div className={styles.actions}>
              <button
                type="submit"
                className={`${styles.btn} ${styles.primary}`}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <span className={styles.spinner} aria-hidden="true" />
                    Saving…
                  </>
                ) : (
                  'Confirm resolve'
                )}
              </button>
              <button
                type="button"
                className={styles.btn}
                disabled={saving}
                onClick={() => onCloseForm(alert.id)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {!resolvable && !saving && (
          <p className={styles.closedHint}>
            Alert is <strong>{alert.status}</strong> — no action needed.
          </p>
        )}

        <p className={styles.hint}>
          Optimistic mode:{' '}
          {simulateFailures
            ? 'on (~20% of saves reject and roll back).'
            : 'failure simulation off.'}
        </p>
      </section>
    </aside>
  );
}
