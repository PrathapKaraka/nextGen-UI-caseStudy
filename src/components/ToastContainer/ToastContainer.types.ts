import { Toast } from '../../pages/AlertConsole/alert.types';

export interface ToastContainerProps {
  toasts: Toast[];
  onDismiss: (id: number) => void;
}
