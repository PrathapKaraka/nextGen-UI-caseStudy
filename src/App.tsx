import { UseAlertsOptions } from './hooks/useAlerts';
import { AlertConsoleScreen } from './pages/AlertConsole/AlertConsoleScreen';

export function App(props: UseAlertsOptions = {}) {
  return <AlertConsoleScreen {...props} />;
}

export default App;
