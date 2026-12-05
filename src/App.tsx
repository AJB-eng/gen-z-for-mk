import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { PublicLayout } from './components/PublicLayout';

// Public Pages
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { LeadershipPage } from './pages/LeadershipPage';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { ActivityDetailPage } from './pages/ActivityDetailPage';
import { EventsPage } from './pages/EventsPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { NewsPage } from './pages/NewsPage';
import { NewsDetailPage } from './pages/NewsDetailPage';
import { ReportsPage } from './pages/ReportsPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { ContactPage } from './pages/ContactPage';
import { JoinPage } from './pages/JoinPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Executive Portal Pages
import { ProtectedRoute } from './pages/portal/ProtectedRoute';
import { PortalLoginPage } from './pages/portal/PortalLoginPage';
import { PortalResetPasswordPage } from './pages/portal/PortalResetPasswordPage';
import { PortalLayout } from './pages/portal/PortalLayout';
import { PortalDashboardPage } from './pages/portal/PortalDashboardPage';
import { PortalNewsPage } from './pages/portal/PortalNewsPage';
import { PortalActivitiesEventsPage } from './pages/portal/PortalActivitiesEventsPage';
import { PortalPublicationsPage } from './pages/portal/PortalPublicationsPage';
import { PortalLeadershipPage } from './pages/portal/PortalLeadershipPage';
import { PortalMembershipsPage } from './pages/portal/PortalMembershipsPage';
import { PortalUsersPage } from './pages/portal/PortalUsersPage';

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
            {/* Public Website */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/leadership" element={<LeadershipPage />} />
              <Route path="/activities" element={<ActivitiesPage />} />
              <Route path="/activities/:slug" element={<ActivityDetailPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/events/:slug" element={<EventDetailPage />} />
              <Route path="/news" element={<NewsPage />} />
              <Route path="/news/:slug" element={<NewsDetailPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/documents" element={<DocumentsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/join" element={<JoinPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Executive Administration Portal */}
            <Route path="/portal/login" element={<PortalLoginPage />} />
            <Route path="/portal/reset-password" element={<PortalResetPasswordPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/portal" element={<PortalLayout />}>
                <Route index element={<Navigate to="/portal/dashboard" replace />} />
                <Route path="dashboard" element={<PortalDashboardPage />} />
                <Route path="news" element={<PortalNewsPage />} />
                <Route path="activities-events" element={<PortalActivitiesEventsPage />} />
                <Route path="publications" element={<PortalPublicationsPage />} />
                <Route path="leadership" element={<PortalLeadershipPage />} />
                <Route path="memberships" element={<PortalMembershipsPage />} />
                <Route path="users" element={<PortalUsersPage />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
