import { AlertFilters } from '../../pages/AlertConsole/alert.types';

export interface FilterBarProps {
  filters: AlertFilters;
  hasFilters: boolean;
  shown: number;
  total: number;
  onChange: <K extends keyof AlertFilters>(key: K, value: AlertFilters[K]) => void;
  onClear: () => void;
}
