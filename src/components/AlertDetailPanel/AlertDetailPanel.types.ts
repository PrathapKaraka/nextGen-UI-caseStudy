import { Alert } from '../../pages/AlertConsole/alert.types';

export interface AlertDetailPanelProps {
  alert: Alert | null;
  hiddenByFilter: boolean;
  saving: boolean;
  formOpen: boolean;
  draft: string;
  simulateFailures: boolean;
  onOpenForm: (id: string) => void;
  onCloseForm: (id: string) => void;
  onDraftChange: (id: string, note: string) => void;
  onSubmitResolve: (id: string, note: string) => Promise<void>;
}
