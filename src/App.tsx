import { lazy } from 'react';
import { Route, Routes } from 'react-router';
import ProtectedRoute from './auth/ProtectedRoute';
import AppLayout from './layouts/AppLayout';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';

const BirthdayDrinksPage = lazy(() => import('./pages/BirthdayDrinksPage'));
const CalendarDayPage = lazy(() => import('./pages/CalendarDayPage'));
const CalendarPage = lazy(() => import('./pages/CalendarPage'));
const HistoryPage = lazy(() => import('./pages/HistoryPage'));
const RevenuePage = lazy(() => import('./pages/RevenuePage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const StationsPage = lazy(() => import('./pages/StationsPage'));
const TabDetailPage = lazy(() => import('./pages/TabDetailPage'));
const TabsPage = lazy(() => import('./pages/TabsPage'));

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<StationsPage />} />
          <Route path="tabs" element={<TabsPage />} />
          <Route path="tabs/:tabId" element={<TabDetailPage />} />
          <Route
            path="tabs/birthday/:birthdayId"
            element={<BirthdayDrinksPage />}
          />
          <Route path="revenue" element={<RevenuePage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="calendar/:date" element={<CalendarDayPage />} />

          <Route element={<ProtectedRoute allow={['admin']} />}>
            <Route path="history" element={<HistoryPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
