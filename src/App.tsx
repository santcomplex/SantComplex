import { BrowserRouter } from 'react-router-dom';
import AppShell from './AppShell';
import AppRoutes from './AppRoutes';

export function AppView() {
  return (
    <AppShell>
      <AppRoutes />
    </AppShell>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppView />
    </BrowserRouter>
  );
}
