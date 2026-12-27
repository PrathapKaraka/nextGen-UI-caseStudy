import { Alert } from '../../pages/AlertConsole/alert.types';

export interface AlertTableProps {
  alerts: Alert[];
  selectedId: string | null;
  savingIds: Record<string, boolean>;
  onSelect: (id: string) => void;
  onResolveClick: (id: string) => void;
  onClearFilters: () => void;
}
