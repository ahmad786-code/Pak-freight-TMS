import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  DollarSign,
  FileSpreadsheet,
  FileText,
  Fuel,
  LayoutDashboard,
  Menu,
  Plus,
  Route,
  ShieldCheck,
  Truck,
  Users,
  Wallet
} from 'lucide-react';
import { TransportProvider, useTransport } from './context/TransportContext';
import { ScenarioBanner } from './components/ScenarioBanner';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { OwnerDashboard } from './components/dashboard/OwnerDashboard';
import { TripsList } from './components/trips/TripsList';
import { TripDetailModal } from './components/trips/TripDetailModal';
import { NewTripModal } from './components/trips/NewTripModal';
import { PaperworkHub } from './components/paperwork/PaperworkHub';
import { BiltyPreviewModal } from './components/paperwork/BiltyPreviewModal';
import { UploadDocumentModal } from './components/paperwork/UploadDocumentModal';
import { RecoveryKhata } from './components/recovery/RecoveryKhata';
import { RecordPaymentModal } from './components/recovery/RecordPaymentModal';
import { FleetManagement } from './components/fleet/FleetManagement';
import { AddTruckDriverModal } from './components/fleet/AddTruckDriverModal';
import { ExpenseTracker } from './components/expenses/ExpenseTracker';
import { AddExpenseModal } from './components/expenses/AddExpenseModal';
import { TransportReports } from './components/reports/TransportReports';

const AppContent: React.FC = () => {
  const { activeTab, setActiveTab } = useTransport();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Modal State
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);
  const [isNewTripOpen, setIsNewTripOpen] = useState(false);
  const [biltyPreviewTripId, setBiltyPreviewTripId] = useState<string | null>(null);
  const [uploadDocTripId, setUploadDocTripId] = useState<string | null>(null);
  const [isRecordPaymentOpen, setIsRecordPaymentOpen] = useState(false);
  const [paymentTripId, setPaymentTripId] = useState<string | undefined>(undefined);
  const [paymentCustomerId, setPaymentCustomerId] = useState<string | undefined>(undefined);
  const [isAddTruckOpen, setIsAddTruckOpen] = useState(false);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [expenseTripId, setExpenseTripId] = useState<string | undefined>(undefined);

  const handleOpenRecordPayment = (tripId?: string, customerId?: string) => {
    setPaymentTripId(tripId);
    setPaymentCustomerId(customerId);
    setIsRecordPaymentOpen(true);
  };

  const handleOpenAddExpense = (tripId?: string) => {
    setExpenseTripId(tripId);
    setIsAddExpenseOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col font-sans antialiased selection:bg-emerald-500 selection:text-white">
      {/* Top Demo Scenario Banner */}
      <ScenarioBanner
        onFocusTrip={() => {
          setActiveTab('trips');
          setSelectedTripId('trip-1');
        }}
        onViewBilty={() => setBiltyPreviewTripId('trip-1')}
        onQuickRecover={() => handleOpenRecordPayment('trip-1', 'cust-1')}
      />

      {/* App Navbar */}
      <Navbar onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />

      {/* Main Layout Body */}
      <div className="flex-1 flex w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 gap-6">
        {/* Sidebar Navigation */}
        <Sidebar
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
          onOpenNewTrip={() => setIsNewTripOpen(true)}
        />

        {/* Dynamic Main Workspace Tab */}
        <main className="flex-1 min-w-0 pb-16 lg:pb-0">
          {activeTab === 'dashboard' && (
            <OwnerDashboard
              onOpenTripDetail={(id) => setSelectedTripId(id)}
              onOpenNewTrip={() => setIsNewTripOpen(true)}
              onOpenBiltyPreview={(id) => setBiltyPreviewTripId(id)}
              onOpenRecordPayment={(tripId, custId) => handleOpenRecordPayment(tripId, custId)}
            />
          )}

          {activeTab === 'trips' && (
            <TripsList
              onOpenTripDetail={(id) => setSelectedTripId(id)}
              onOpenNewTrip={() => setIsNewTripOpen(true)}
              onOpenBiltyPreview={(id) => setBiltyPreviewTripId(id)}
              onOpenRecordPayment={(tripId, custId) => handleOpenRecordPayment(tripId, custId)}
            />
          )}

          {activeTab === 'paperwork' && (
            <PaperworkHub
              onOpenBiltyPreview={(id) => setBiltyPreviewTripId(id)}
              onOpenUploadDocument={(id) => setUploadDocTripId(id)}
            />
          )}

          {activeTab === 'recovery' && (
            <RecoveryKhata
              onOpenRecordPayment={(tripId, custId) => handleOpenRecordPayment(tripId, custId)}
              onOpenTripDetail={(id) => setSelectedTripId(id)}
            />
          )}

          {activeTab === 'fleet' && (
            <FleetManagement
              onOpenAddTruck={() => setIsAddTruckOpen(true)}
              onOpenTripDetail={(id) => setSelectedTripId(id)}
            />
          )}

          {activeTab === 'expenses' && (
            <ExpenseTracker
              onOpenAddExpense={() => handleOpenAddExpense()}
              onOpenTripDetail={(id) => setSelectedTripId(id)}
            />
          )}

          {activeTab === 'reports' && (
            <TransportReports
              onOpenTripDetail={(id) => setSelectedTripId(id)}
            />
          )}
        </main>
      </div>

      {/* Mobile Floating Action / Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 py-2 backdrop-blur-md lg:hidden shadow-lg">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
            activeTab === 'dashboard' ? 'text-emerald-700' : 'text-slate-500'
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          <span>Dashboard</span>
        </button>

        <button
          onClick={() => setActiveTab('trips')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
            activeTab === 'trips' ? 'text-emerald-700' : 'text-slate-500'
          }`}
        >
          <Truck className="h-4 w-4" />
          <span>Trips</span>
        </button>

        <button
          onClick={() => setIsNewTripOpen(true)}
          className="flex h-10 w-10 -translate-y-2 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 active:scale-95"
        >
          <Plus className="h-5 w-5" />
        </button>

        <button
          onClick={() => setActiveTab('paperwork')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
            activeTab === 'paperwork' ? 'text-emerald-700' : 'text-slate-500'
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>Bilty</span>
        </button>

        <button
          onClick={() => setActiveTab('recovery')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
            activeTab === 'recovery' ? 'text-emerald-700' : 'text-slate-500'
          }`}
        >
          <Wallet className="h-4 w-4" />
          <span>Khata</span>
        </button>
      </div>

      {/* Application Modals */}
      <TripDetailModal
        tripId={selectedTripId}
        onClose={() => setSelectedTripId(null)}
        onOpenBiltyPreview={(id) => setBiltyPreviewTripId(id)}
        onOpenUploadDocument={(id) => setUploadDocTripId(id)}
        onOpenRecordPayment={(tripId, custId) => handleOpenRecordPayment(tripId, custId)}
        onOpenAddExpense={(tripId) => handleOpenAddExpense(tripId)}
      />

      <NewTripModal
        isOpen={isNewTripOpen}
        onClose={() => setIsNewTripOpen(false)}
      />

      <BiltyPreviewModal
        tripId={biltyPreviewTripId}
        onClose={() => setBiltyPreviewTripId(null)}
      />

      <UploadDocumentModal
        tripId={uploadDocTripId}
        onClose={() => setUploadDocTripId(null)}
      />

      <RecordPaymentModal
        isOpen={isRecordPaymentOpen}
        onClose={() => setIsRecordPaymentOpen(false)}
        defaultTripId={paymentTripId}
        defaultCustomerId={paymentCustomerId}
      />

      <AddTruckDriverModal
        isOpen={isAddTruckOpen}
        onClose={() => setIsAddTruckOpen(false)}
      />

      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        defaultTripId={expenseTripId}
      />
    </div>
  );
};

export default function App() {
  return (
    <TransportProvider>
      <AppContent />
    </TransportProvider>
  );
}
