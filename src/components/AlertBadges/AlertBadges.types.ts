import { AlertStatus, Severity } from '../../pages/AlertConsole/alert.types';

export interface SeverityChipProps {
  severity: Severity;
}

export interface StatusChipProps {
  status: AlertStatus;
  saving?: boolean;
}
