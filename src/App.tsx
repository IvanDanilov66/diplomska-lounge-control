import { Route, Routes } from 'react-router';
import ProtectedRoute from './auth/ProtectedRoute';
import AppLayout from './layouts/AppLayout';
import BirthdayDrinksPage from './pages/BirthdayDrinksPage';
import CalendarDayPage from './pages/CalendarDayPage';
import CalendarPage from './pages/CalendarPage';
import HistoryPage from './pages/HistoryPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import RevenuePage from './pages/RevenuePage';
import SettingsPage from './pages/SettingsPage';
import StationsPage from './pages/StationsPage';
import TabDetailPage from './pages/TabDetailPage';
import TabsPage from './pages/TabsPage';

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
