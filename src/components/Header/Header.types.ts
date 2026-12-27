import { AlertSummary } from '../../pages/AlertConsole/alert.types';

export interface HeaderProps {
  summary: AlertSummary;
  simulateFailures: boolean;
  onToggleFailures: (enabled: boolean) => void;
}
