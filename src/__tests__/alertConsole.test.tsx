import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { generateMockAlerts } from '../data/mockAlerts';
import { Alert } from '../pages/AlertConsole/alert.types';

const seedAlerts = (): Alert[] => [
  {
    id: 'AL-103',
    source: 'billing-svc',
    severity: 'CRITICAL',
    status: 'OPEN',
    createdAt: '2026-12-27T08:00:00Z',
    summary: 'Checkout ledger stalled',
    history: [{ state: 'OPEN', ts: '2026-12-27T08:00:00Z' }],
  },
  {
    id: 'AL-042',
    source: 'billing-svc',
    severity: 'HIGH',
    status: 'ESCALATED',
    createdAt: '2026-12-26T20:10:00Z',
    summary: 'Invoice reconciliation consumer stalled',
    history: [
      { state: 'OPEN', ts: '2026-12-26T20:10:00Z' },
      { state: 'ESCALATED', ts: '2026-12-26T20:34:00Z' },
    ],
  },
  {
    id: 'AL-101',
    source: 'auth-svc',
    severity: 'LOW',
    status: 'AUTO_CLOSED',
    createdAt: '2026-12-25T08:00:00Z',
    summary: 'Transient token skew',
    history: [
      { state: 'OPEN', ts: '2026-12-25T08:00:00Z' },
      { state: 'AUTO_CLOSED', ts: '2026-12-25T08:15:00Z', note: 'Recovered' },
    ],
  },
  {
    id: 'AL-100',
    source: 'tracking-svc',
    severity: 'MEDIUM',
    status: 'RESOLVED',
    createdAt: '2026-12-24T07:00:00Z',
    summary: 'GPS lag resolved',
    history: [
      { state: 'OPEN', ts: '2026-12-24T07:00:00Z' },
      { state: 'RESOLVED', ts: '2026-12-24T07:20:00Z', note: 'Scaled workers' },
    ],
  },
];

function renderConsole(failByDefault = false) {
  const pending: Array<{
    resolve: (v: { id: string; note: string; savedAt: string }) => void;
    reject: (err: Error) => void;
  }> = [];

  const saveFn = vi.fn(
    () =>
      new Promise<{ id: string; note: string; savedAt: string }>((resolve, reject) => {
        pending.push({ resolve, reject });
      }),
  );

  render(
    <App
      initialAlerts={seedAlerts()}
      saveFn={saveFn}
      defaultSimulateFailures={failByDefault}
    />,
  );

  return { user: userEvent.setup(), saveFn, pending };
}

const findRow = (id: string) =>
  screen.getAllByRole('row').find((row) => row.textContent?.includes(id))!;

describe('Alert Console', () => {
  it('generates 60 alerts sorted newest-first including AL-042', () => {
    const anchor = Date.parse('2026-12-27T08:25:00Z');
    const alerts = generateMockAlerts(60, anchor);
    expect(alerts).toHaveLength(60);
    expect(alerts.find((a) => a.id === 'AL-042')).toMatchObject({
      source: 'billing-svc',
      severity: 'HIGH',
      status: 'ESCALATED',
      createdAt: '2026-12-26T20:25:00.000Z',
    });

    for (let i = 1; i < alerts.length; i++) {
      expect(Date.parse(alerts[i - 1].createdAt)).toBeGreaterThanOrEqual(
        Date.parse(alerts[i].createdAt),
      );
    }
  });

  it('filters with AND semantics, shows empty state, and clears back', async () => {
    const { user } = renderConsole();

    expect(screen.getByText(/Showing/i)).toHaveTextContent('Showing 4 of 4');

    await user.selectOptions(screen.getByLabelText('Severity'), 'HIGH');
    await user.selectOptions(screen.getByLabelText('Status'), 'ESCALATED');
    expect(screen.getByText(/Showing/i)).toHaveTextContent('Showing 1 of 4');
    expect(screen.getByRole('cell', { name: 'AL-042' })).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Source'), 'auth-svc');
    expect(screen.getByText('No alerts match these filters')).toBeInTheDocument();

    await user.click(
      within(screen.getByLabelText('No matching alerts')).getByRole('button', {
        name: 'Clear filters',
      }),
    );
    expect(screen.getByText(/Showing/i)).toHaveTextContent('Showing 4 of 4');
  });

  it('hides Resolve controls on AUTO_CLOSED and RESOLVED alerts', async () => {
    const { user } = renderConsole();

    expect(within(findRow('AL-101')).queryByRole('button', { name: 'Resolve' })).toBeNull();
    expect(within(findRow('AL-100')).queryByRole('button', { name: 'Resolve' })).toBeNull();

    await user.click(findRow('AL-101'));
    expect(
      within(screen.getByLabelText('Details for alert AL-101')).queryByRole('button', {
        name: /Resolve/i,
      }),
    ).toBeNull();
  });

  it('blocks whitespace-only notes with inline validation', async () => {
    const { user, saveFn } = renderConsole();

    await user.click(within(findRow('AL-042')).getByRole('button', { name: 'Resolve' }));
    const panel = screen.getByLabelText('Details for alert AL-042');

    await user.type(within(panel).getByLabelText(/Resolution note/i), '   ');
    await user.click(within(panel).getByRole('button', { name: 'Confirm resolve' }));

    expect(within(panel).getByText('Resolution note is required.')).toBeInTheDocument();
    expect(saveFn).not.toHaveBeenCalled();
  });

  it('resolves optimistically and survives mid-flight filter changes', async () => {
    const { user, saveFn, pending } = renderConsole();

    await user.click(within(findRow('AL-042')).getByRole('button', { name: 'Resolve' }));
    const panel = screen.getByLabelText('Details for alert AL-042');
    const timeline = within(panel).getByLabelText('State history timeline');

    await user.type(within(panel).getByLabelText(/Resolution note/i), 'Restarted consumer');
    await user.click(within(panel).getByRole('button', { name: 'Confirm resolve' }));

    expect(saveFn).toHaveBeenCalledTimes(1);
    expect(within(timeline).getByText('Restarted consumer')).toBeInTheDocument();

    // Filter AL-042 out while the save is still in flight.
    await user.selectOptions(screen.getByLabelText('Status'), 'OPEN');
    expect(screen.queryByRole('cell', { name: 'AL-042' })).toBeNull();

    pending[0].resolve({
      id: 'AL-042',
      note: 'Restarted consumer',
      savedAt: '2026-12-27T08:30:00Z',
    });

    await waitFor(() => {
      expect(screen.getByText('AL-042 marked as RESOLVED.')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(findRow('AL-042')).toHaveTextContent('RESOLVED');
    expect(within(findRow('AL-042')).queryByRole('button', { name: 'Resolve' })).toBeNull();
  });

  it('rolls back and preserves the draft note when save fails', async () => {
    const { user, pending } = renderConsole(true);

    await user.click(within(findRow('AL-042')).getByRole('button', { name: 'Resolve' }));
    const panel = screen.getByLabelText('Details for alert AL-042');

    await user.type(within(panel).getByLabelText(/Resolution note/i), 'Restarted consumer');
    await user.click(within(panel).getByRole('button', { name: 'Confirm resolve' }));

    pending[0].reject(new Error('Failed to resolve AL-042 (simulated 503).'));

    await waitFor(() => {
      expect(screen.getByText(/Rolled back to ESCALATED/i)).toBeInTheDocument();
    });

    expect(findRow('AL-042')).toHaveTextContent('ESCALATED');
    expect(within(panel).getByLabelText(/Resolution note/i)).toHaveValue('Restarted consumer');
    expect(
      within(within(panel).getByLabelText('State history timeline')).queryByText(
        'Restarted consumer',
      ),
    ).toBeNull();
  });

  it('ignores double-clicks while saving', async () => {
    const { user, saveFn, pending } = renderConsole();

    await user.click(within(findRow('AL-042')).getByRole('button', { name: 'Resolve' }));
    const panel = screen.getByLabelText('Details for alert AL-042');

    await user.type(within(panel).getByLabelText(/Resolution note/i), 'Restarted consumer');
    await user.dblClick(within(panel).getByRole('button', { name: 'Confirm resolve' }));

    expect(saveFn).toHaveBeenCalledTimes(1);
    expect(within(panel).getByRole('button', { name: /Saving/i })).toBeDisabled();

    pending[0].resolve({
      id: 'AL-042',
      note: 'Restarted consumer',
      savedAt: '2026-12-27T08:30:00Z',
    });

    await waitFor(() => {
      expect(screen.getByText('AL-042 marked as RESOLVED.')).toBeInTheDocument();
    });
  });
});
