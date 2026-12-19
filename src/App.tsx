import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { ToastContainer } from './components/common/ToastContainer';
import { ConfirmDialog } from './components/common/ConfirmDialog';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';

import { Home } from './pages/public/Home';
import { AboutPage, ContactPage } from './pages/public/PublicInfoPages';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { ForProvidersPage } from './pages/public/ForProvidersPage';
import { ForAdvertisersPage } from './pages/public/ForAdvertisersPage';
import { AuthPage } from './pages/public/AuthPages';

import { DashboardPage } from './pages/app/DashboardPage';
import { MarketplacePage } from './pages/app/MarketplacePage';
import { MediaDetailPage } from './pages/app/MediaDetailPage';
import { ProviderProfilePage } from './pages/app/ProviderProfilePage';
import { ComparePage } from './pages/app/ComparePage';
import { MyMediaPage } from './pages/app/MyMediaPage';
import { CampaignsPage } from './pages/app/CampaignsPage';
import { OrdersPage } from './pages/app/OrdersPage';
import { OrderDetailPage } from './pages/app/OrderDetailPage';
import { RFQPage } from './pages/app/RFQPage';
import { CRMPage } from './pages/app/CRMPage';
import { MessagesPage } from './pages/app/MessagesPage';
import { FinancePage } from './pages/app/FinancePage';
import { ReportsPage } from './pages/app/ReportsPage';
import { ContractsPage } from './pages/app/ContractsPage';
import { AdminPage } from './pages/app/AdminPage';
import {
  HelpPage,
  NotificationsPage,
  SettingsPage,
} from './pages/app/SettingsAndSupportPages';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Minimal Centered Auth Routes (shared instance for smooth morph animation) */}
          <Route path="/login" element={<AuthPage />} />
          <Route path="/register" element={<AuthPage />} />

          {/* Public Marketing & Onboarding Website */}
          <Route path="/" element={<Home />} />
          <Route element={<PublicLayout />}>
            <Route path="/about" element={<AboutPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/marketplace" element={<MarketplacePage isPublic />} />
            <Route path="/marketplace/:id" element={<MediaDetailPage isPublic />} />
            <Route path="/providers/:id" element={<ProviderProfilePage isPublic />} />
            <Route path="/for-providers" element={<ForProvidersPage />} />
            <Route path="/for-advertisers" element={<ForAdvertisersPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>

          {/* Enterprise SaaS Panel */}
          <Route path="/app" element={<DashboardLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="marketplace" element={<MarketplacePage />} />
            <Route path="marketplace/:id" element={<MediaDetailPage />} />
            <Route path="providers/:id" element={<ProviderProfilePage />} />
            <Route path="compare" element={<ComparePage />} />
            <Route path="my-media" element={<MyMediaPage />} />
            <Route path="campaigns" element={<CampaignsPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/:id" element={<OrderDetailPage />} />
            <Route path="rfq" element={<RFQPage />} />
            <Route path="crm" element={<CRMPage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="finance" element={<FinancePage />} />
            <Route path="contracts" element={<ContractsPage />} />
            <Route path="admin" element={<AdminPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="help" element={<HelpPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <GlobalSearchModal />
        <ToastContainer />
        <ConfirmDialog />
      </BrowserRouter>
    </AppProvider>
  );
}
