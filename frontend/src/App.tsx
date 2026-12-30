import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { SiteLayout } from './landing/components/SiteLayout';
import { DevelopersPage } from './pages/DevelopersPage';
import { AppShell } from './components/layout/AppShell';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { AgentsPage } from './pages/AgentsPage';
import { CallDetailPage } from './pages/CallDetailPage';
import { CallsPage } from './pages/CallsPage';
import { CustomerDetailPage } from './pages/CustomerDetailPage';
import { CustomersPage } from './pages/CustomersPage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { ProtectedRoute } from './routes/ProtectedRoute';

const Showcase = lazy(() => import('./landing/components/TelephoneEvolutionSection').then(
  ({ TelephoneEvolutionSection }) => ({ default: TelephoneEvolutionSection }),
));

export function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/customers/:id" element={<CustomerDetailPage />} />
            <Route path="/calls" element={<CallsPage />} />
            <Route path="/calls/:id" element={<CallDetailPage />} />
            <Route path="/agents" element={<AgentsPage />} />
          </Route>
        </Route>

        <Route element={<SiteLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/developers" element={<DevelopersPage />} />
          <Route path="/showcase" element={
            <Suspense fallback={<p role="status" className="p-16 text-center">Loading the 3D showcase…</p>}>
              <Showcase />
            </Suspense>
          } />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
