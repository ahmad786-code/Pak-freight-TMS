import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Coins,
  DollarSign,
  FileSpreadsheet,
  FileText,
  FileWarning,
  Fuel,
  MapPin,
  Phone,
  Plus,
  Receipt,
  Route,
  Sparkles,
  TrendingUp,
  Truck,
  UserCheck,
  Users,
  Wallet
} from 'lucide-react';
import { useTransport } from '../../context/TransportContext';
import { formatDate, formatPKR, formatPKRCompact } from '../../utils/formatters';

interface OwnerDashboardProps {
  onOpenNewTrip: () => void;
  onOpenRecordPayment: (tripId?: string, customerId?: string) => void;
  onOpenAddExpense: (tripId?: string) => void;
  onOpenBiltyPreview: (tripId: string) => void;
  onOpenUploadDocument: (tripId: string) => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  onOpenNewTrip,
  onOpenRecordPayment,
  onOpenAddExpense,
  onOpenBiltyPreview,
  onOpenUploadDocument,
}) => {
  const {
    trips,
    trucks,
    customers,
    alerts,
    munshiLogs,
    metrics,
    setSelectedTripId,
    setActiveTab,
    activeRole,
  } = useTransport();

  const activeTrips = trips.filter(t => t.status === 'On Route');
  const missingPodTrips = trips.filter(t => t.status === 'Delivered' && !t.paperwork.hasReceiverSignaturePOD);
  const overdueCustomers = customers.filter(c => c.pendingBalance > 0);

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Transporter Action Strip */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl flex items-center gap-2">
            <span>Transporter Control Center</span>
            {activeRole === 'owner' ? (
              <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                Owner Mode (مالک نظارہ)
              </span>
            ) : (
              <span className="rounded-md bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800">
                Munshi Mode (منشی اینٹری)
              </span>
            )}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Real-time Pakistani freight, Munshi bilty logs, trip expenses & recovery status
          </p>
        </div>

        {/* Quick Transporter Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="dash-quick-new-trip-btn"
            onClick={onOpenNewTrip}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition-all active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span>New Trip (نئی گاڑی/بلٹی)</span>
          </button>

          <button
            id="dash-quick-payment-btn"
            onClick={() => onOpenRecordPayment()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 shadow-xs hover:bg-amber-100 transition-all active:scale-95"
          >
            <Wallet className="h-4 w-4 text-amber-700" />
            <span>Record Recovery (وصولی)</span>
          </button>

          <button
            id="dash-quick-expense-btn"
            onClick={() => onOpenAddExpense()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 transition-all"
          >
            <Fuel className="h-4 w-4 text-slate-500" />
            <span>Add Kharcha (ڈیزل/خرچہ)</span>
          </button>
        </div>
      </div>

      {/* 6 Top Key Performance Cards (The Owner's Core Numbers) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {/* Total Trucks */}
        <div
          id="stat-card-trucks"
          onClick={() => setActiveTab('fleet')}
          className="group cursor-pointer rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Total Trucks
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-700 group-hover:bg-emerald-50 group-hover:text-emerald-700 transition-colors">
              <Truck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-slate-900 font-mono">
              {metrics.totalTrucks}
            </span>
            <span className="text-xs text-slate-400">gariyan</span>
          </div>
          <div className="mt-2 text-[11px] text-emerald-600 font-medium flex items-center justify-between">
            <span>{trucks.filter(t => t.status === 'Available').length} Ready / Standby</span>
            <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>

        {/* Active Trips */}
        <div
          id="stat-card-active-trips"
          onClick={() => setActiveTab('trips')}
          className="group cursor-pointer rounded-2xl border border-blue-200/80 bg-blue-50/40 p-4 shadow-xs hover:border-blue-300 hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">
              Active Trips
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <Route className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-blue-900 font-mono">
              {metrics.activeTripsCount}
            </span>
            <span className="text-xs text-blue-600">on route</span>
          </div>
          <div className="mt-2 text-[11px] text-blue-700 font-medium flex items-center justify-between">
            <span>{trips.filter(t => t.status === 'Pending').length} Loading at Adda</span>
            <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>

        {/* Completed Trips */}
        <div
          id="stat-card-completed-trips"
          onClick={() => setActiveTab('trips')}
          className="group cursor-pointer rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Completed Trips
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-slate-900 font-mono">
              {metrics.completedTripsCount}
            </span>
            <span className="text-xs text-slate-400">delivered</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 font-medium flex items-center justify-between">
            <span>This Month</span>
            <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>

        {/* Pending Recovery (CRITICAL OWNER METRIC) */}
        <div
          id="stat-card-pending-recovery"
          onClick={() => setActiveTab('recovery')}
          className="group cursor-pointer rounded-2xl border border-amber-300/90 bg-amber-50/60 p-4 shadow-xs hover:border-amber-400 hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">
              Pending Recovery
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-200/80 text-amber-900">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-lg sm:text-xl font-extrabold text-amber-950 font-mono truncate">
              {formatPKRCompact(metrics.totalPendingRecovery)}
            </div>
            <div className="text-[10px] text-amber-800 font-medium mt-0.5">
              {formatPKR(metrics.totalPendingRecovery)} total
            </div>
          </div>
          <div className="mt-2 text-[11px] text-amber-900 font-bold flex items-center justify-between">
            <span>Customer Udhar / Khata</span>
            <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>

        {/* Today's Expenses */}
        <div
          id="stat-card-expenses"
          onClick={() => setActiveTab('expenses')}
          className="group cursor-pointer rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs hover:border-rose-300 hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Trip Expenses
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
              <Fuel className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-lg sm:text-xl font-extrabold text-slate-900 font-mono truncate">
              {formatPKRCompact(metrics.todayExpenses)}
            </div>
            <div className="text-[10px] text-slate-400 font-medium mt-0.5">
              Diesel, Tolls, Mazdoori
            </div>
          </div>
          <div className="mt-2 text-[11px] text-rose-600 font-medium flex items-center justify-between">
            <span>View Trip Kharcha</span>
            <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>

        {/* Pending Paperwork (Missing Bilty/POD) */}
        <div
          id="stat-card-pending-paperwork"
          onClick={() => setActiveTab('paperwork')}
          className={`group cursor-pointer rounded-2xl border p-4 shadow-xs hover:shadow-md transition-all ${
            metrics.pendingPaperworkCount > 0
              ? 'border-rose-300/90 bg-rose-50/70 text-rose-900'
              : 'border-slate-200/90 bg-white text-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Missing Docs
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-100 text-rose-800">
              <FileWarning className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold font-mono text-rose-900">
              {metrics.pendingPaperworkCount}
            </span>
            <span className="text-xs text-rose-700 font-medium">Bilty / POD</span>
          </div>
          <div className="mt-2 text-[11px] font-bold text-rose-700 flex items-center justify-between">
            <span>Stamped Receiving</span>
            <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>
      </div>

      {/* Critical Owner Action Alerts Strip */}
      {alerts.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2 border-b border-amber-200/60 pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0" />
              <h2 className="text-sm font-bold text-amber-950">
                Important Transporter Action Alerts (اہم توجہ طلب معاملات)
              </h2>
            </div>
            <span className="text-xs font-semibold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full">
              {alerts.length} Items Require Action
            </span>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {alerts.slice(0, 4).map(alert => (
              <div
                key={alert.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-amber-200/70 bg-white p-3 shadow-2xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    {alert.severity === 'high' ? (
                      <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-amber-500" />
                    )}
                    <h3 className="text-xs font-bold text-slate-900">{alert.title}</h3>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-600">{alert.description}</p>
                </div>

                {alert.actionLabel && (
                  <button
                    onClick={() => {
                      if (alert.tabTarget) setActiveTab(alert.tabTarget);
                      if (alert.relatedId === 'trip-101') setSelectedTripId('trip-101');
                    }}
                    className="shrink-0 rounded-lg bg-amber-600 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-xs hover:bg-amber-700 transition-colors"
                  >
                    {alert.actionLabel}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Two-Column Layout: Active Trips Overview & Munshi Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Live Active Fleet Trips (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
                <Route className="h-4 w-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900">
                Active Trips on Route (راستے میں گاڑیاں)
              </h2>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                {activeTrips.length} Running
              </span>
            </div>

            <button
              onClick={() => setActiveTab('trips')}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline inline-flex items-center gap-1"
            >
              <span>View All ({trips.length})</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {activeTrips.map(trip => {
              const isHighlight = trip.truckNumber === 'LEA-1234';
              return (
                <div
                  key={trip.id}
                  id={`trip-card-${trip.id}`}
                  className={`rounded-2xl border p-4 transition-all ${
                    isHighlight
                      ? 'border-emerald-400 bg-gradient-to-br from-emerald-50/70 via-white to-emerald-50/30 shadow-sm ring-1 ring-emerald-400/30'
                      : 'border-slate-200 bg-white hover:border-slate-300 shadow-xs'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-black text-amber-400 font-mono tracking-wider">
                        {trip.truckNumber}
                      </span>
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 border border-blue-200">
                        {trip.truckType}
                      </span>
                      {isHighlight && (
                        <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          <Sparkles className="h-3 w-3" /> Prospect Demo Case
                        </span>
                      )}
                    </div>

                    <span className="text-xs font-mono text-slate-500 font-semibold">
                      Bilty: #{trip.paperwork.biltyNumber}
                    </span>
                  </div>

                  {/* Route & Cargo */}
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center">
                    <div className="sm:col-span-7">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                        <span className="text-emerald-700">{trip.pickupCity}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="text-blue-700">{trip.destinationCity}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5 truncate">
                        Party: <strong className="text-slate-800">{trip.customerName}</strong>
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        Cargo: {trip.cargoDescription}
                      </p>
                    </div>

                    {/* Financial Snapshot */}
                    <div className="sm:col-span-5 rounded-xl bg-slate-50 p-2.5 border border-slate-100 text-xs">
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Total Freight:</span>
                        <span className="font-bold text-slate-900 font-mono">{formatPKR(trip.freightAmount)}</span>
                      </div>
                      <div className="flex items-center justify-between text-emerald-700 mt-0.5">
                        <span>Recovered Advance:</span>
                        <span className="font-bold font-mono">{formatPKR(trip.advancePaid)}</span>
                      </div>
                      <div className="flex items-center justify-between text-amber-700 mt-0.5 border-t border-slate-200 pt-0.5 font-bold">
                        <span>Pending Recovery:</span>
                        <span className="font-mono text-amber-900">{formatPKR(trip.pendingRecovery)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Live Status update & Action bar */}
                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
                      <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate max-w-xs">{trip.currentLocationUpdate || 'On Highway'}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setSelectedTripId(trip.id);
                          setActiveTab('trips');
                        }}
                        className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
                      >
                        Trip Detail
                      </button>

                      <button
                        onClick={() => onOpenBiltyPreview(trip.id)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        View Bilty
                      </button>

                      {trip.pendingRecovery > 0 && (
                        <button
                          onClick={() => onOpenRecordPayment(trip.id, trip.customerId)}
                          className="rounded-lg bg-amber-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-amber-700 transition-colors"
                        >
                          Recover Payment
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Customer Recoveries & Munshi Log Stream (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Customer Recovery Leaderboard / Khata */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
                  <Wallet className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  Customer Recovery Khata (پارٹی کھاتہ)
                </h3>
              </div>
              <button
                onClick={() => setActiveTab('recovery')}
                className="text-xs font-bold text-amber-700 hover:underline"
              >
                All Parties →
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              {overdueCustomers.slice(0, 4).map(cust => (
                <div
                  key={cust.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 p-2.5 text-xs"
                >
                  <div className="space-y-0.5 min-w-0 pr-2">
                    <h4 className="font-bold text-slate-900 truncate">{cust.name}</h4>
                    <p className="text-[11px] text-slate-500">{cust.city}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-amber-900 font-mono">
                      {formatPKR(cust.pendingBalance)}
                    </div>
                    <button
                      onClick={() => onOpenRecordPayment(undefined, cust.id)}
                      className="text-[10px] font-bold text-emerald-700 hover:underline mt-0.5 block ml-auto"
                    >
                      Receive Cash →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Munshi Daily Activity Log (Transparency for Owner) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-blue-800">
                  <UserCheck className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Munshi Work Log</h3>
                  <p className="text-[10px] text-slate-500">Adda entries & paperwork activity</p>
                </div>
              </div>
            </div>

            <div className="mt-3 space-y-3">
              {munshiLogs.slice(0, 5).map(log => (
                <div key={log.id} className="flex items-start gap-2.5 text-xs">
                  <div className="mt-1 flex h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                  <div className="space-y-0.5">
                    <p className="font-medium text-slate-800 leading-snug">
                      <strong className="text-slate-900">{log.munshiName}:</strong> {log.action}
                    </p>
                    <span className="text-[10px] text-slate-400 font-mono">{log.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
