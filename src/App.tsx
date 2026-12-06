import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navigation } from './components/Navigation';
import { TopBar } from './components/TopBar';
import { Dashboard } from './components/Dashboard';
import { BookingList } from './components/BookingList';
import { DriverList } from './components/DriverList';
import { VehicleList } from './components/VehicleList';
import { MoneyManager } from './components/MoneyManager';
import { ReportsView } from './components/ReportsView';
import { GoogleIntegrationView } from './components/GoogleIntegrationView';
import { NotificationsView } from './components/NotificationsView';
import { SettingsView } from './components/SettingsView';
import { WhatsAppModal } from './components/WhatsAppModal';
import { LiveMapModal } from './components/LiveMapModal';
import { LoginView } from './components/LoginView';
import { AIAgentView } from './components/AIAgentView';
import { GoogleSheetSyncModal } from './components/GoogleSheetSyncModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Monitor } from 'lucide-react';

const MainContent: React.FC = () => {
  const { authUser, activeTab, platformMode, setPlatformMode } = useApp();

  if (!authUser) {
    return <LoginView />;
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'bookings': return <BookingList />;
      case 'drivers': return <DriverList />;
      case 'vehicles': return <VehicleList />;
      case 'money': return <MoneyManager />;
      case 'reports': return <ReportsView />;
      case 'agent': return <AIAgentView />;
      case 'google': return <GoogleIntegrationView />;
      case 'notifications': return <NotificationsView />;
      case 'settings': return <SettingsView />;
      default: return <Dashboard />;
    }
  };

  if (platformMode === 'android') {
    return (
      <div className="min-h-screen w-screen bg-slate-100 dark:bg-slate-950 flex flex-col items-center justify-center md:py-4 font-sans">
        <div className="w-full h-screen md:h-[calc(100vh-2rem)] md:max-w-[430px] md:rounded-[2rem] md:border md:border-slate-200 dark:md:border-slate-800 md:shadow-2xl bg-slate-50 dark:bg-slate-950 flex flex-col overflow-hidden relative">
          <TopBar />
          <main className="flex-1 flex flex-col overflow-hidden relative">
            {renderTabContent()}
          </main>
          <Navigation />
        </div>

        {/* Desktop helper bar when previewing Android mode */}
        <button
          onClick={() => setPlatformMode('windows')}
          className="hidden md:flex fixed bottom-5 right-5 z-40 items-center gap-2 px-4 py-2 bg-[#0F1E36] text-white text-xs font-medium rounded-xl shadow-lg hover:bg-blue-700 transition-colors"
        >
          <Monitor className="w-4 h-4" />
          <span>Switch to Windows Desktop</span>
        </button>

        <WhatsAppModal />
        <LiveMapModal />
        <GoogleSheetSyncModal />
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-slate-950 font-sans">
      <Navigation />
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <TopBar />
        <main className="flex-1 flex flex-col overflow-hidden relative">
          {renderTabContent()}
        </main>
      </div>
      <WhatsAppModal />
      <LiveMapModal />
      <GoogleSheetSyncModal />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <MainContent />
      </AppProvider>
    </ErrorBoundary>
  );
}
