import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  FileSpreadsheet,
  Globe,
  Menu,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  User,
  X
} from 'lucide-react';
import { useTransport } from '../context/TransportContext';
import { formatPKR } from '../utils/formatters';

interface NavbarProps {
  onOpenNewTrip: () => void;
  onOpenRecordPayment: () => void;
  onToggleMobileSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenNewTrip,
  onOpenRecordPayment,
  onToggleMobileSidebar,
}) => {
  const {
    activeRole,
    setActiveRole,
    alerts,
    dismissAlert,
    setActiveTab,
    resetDemoData,
    metrics,
    setScenarioHighlighted
  } = useTransport();

  const [showAlertsDropdown, setShowAlertsDropdown] = useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6">
      {/* Left side: Brand + Mobile Menu trigger */}
      <div className="flex items-center gap-3">
        <button
          id="mobile-sidebar-toggle-btn"
          onClick={onToggleMobileSidebar}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
            <Truck className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-bold tracking-tight text-slate-900">Pak Freight</span>
              <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                TMS
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-500 hidden sm:block">
              پاک ٹرانسپورٹ مینجمنٹ سسٹم
            </p>
          </div>
        </div>
      </div>

      {/* Center: Live Quick Metrics Pill (Owner view) */}
      <div className="hidden lg:flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs text-slate-600">
        <span className="flex items-center gap-1 font-semibold text-slate-800">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          {metrics.activeTripsCount} Active Trips
        </span>
        <span className="text-slate-300">|</span>
        <span className="font-medium text-amber-700">
          Pending Recovery: <strong className="font-bold">{formatPKR(metrics.totalPendingRecovery)}</strong>
        </span>
        {metrics.pendingPaperworkCount > 0 && (
          <>
            <span className="text-slate-300">|</span>
            <span className="font-medium text-rose-600">
              {metrics.pendingPaperworkCount} Missing POD Bilty
            </span>
          </>
        )}
      </div>

      {/* Right side: Role Switcher, Alerts, Quick Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Role Switcher Pill */}
        <div className="relative">
          <button
            id="role-switcher-btn"
            onClick={() => setShowRoleDropdown(!showRoleDropdown)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {activeRole === 'owner' ? (
              <>
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span className="hidden sm:inline">Owner (Malik Sahab)</span>
                <span className="sm:hidden">Owner</span>
              </>
            ) : (
              <>
                <User className="h-4 w-4 text-blue-600" />
                <span className="hidden sm:inline">Munshi Aslam (Adda)</span>
                <span className="sm:hidden">Munshi</span>
              </>
            )}
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {showRoleDropdown && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Switch Perspective
              </div>
              <button
                id="select-role-owner-btn"
                onClick={() => {
                  setActiveRole('owner');
                  setShowRoleDropdown(false);
                }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs ${
                  activeRole === 'owner' ? 'bg-emerald-50 text-emerald-900 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-100 text-emerald-700 font-bold">
                  👑
                </div>
                <div>
                  <div className="font-semibold">Malik Sahab (Owner)</div>
                  <div className="text-[10px] text-slate-500">Full visibility & recovery control</div>
                </div>
              </button>

              <button
                id="select-role-munshi-btn"
                onClick={() => {
                  setActiveRole('munshi');
                  setShowRoleDropdown(false);
                }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs mt-1 ${
                  activeRole === 'munshi' ? 'bg-blue-50 text-blue-900 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-100 text-blue-700 font-bold">
                  📝
                </div>
                <div>
                  <div className="font-semibold">Munshi View (Adda Entry)</div>
                  <div className="text-[10px] text-slate-500">Trip dispatch, Bilty & kharcha entry</div>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* Notifications / Alerts */}
        <div className="relative">
          <button
            id="notifications-dropdown-btn"
            onClick={() => setShowAlertsDropdown(!showAlertsDropdown)}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Alerts"
          >
            <Bell className="h-4 w-4" />
            {alerts.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white">
                {alerts.length}
              </span>
            )}
          </button>

          {showAlertsDropdown && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-200 bg-white p-3 shadow-xl z-50">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-900">
                  Transporter Alerts ({alerts.length})
                </span>
                <span className="text-[11px] text-slate-500">
                  {alerts.filter(a => a.severity === 'high').length} Urgent
                </span>
              </div>

              <div className="mt-2 max-h-72 overflow-y-auto space-y-2">
                {alerts.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">No active alerts</p>
                ) : (
                  alerts.map(alert => (
                    <div
                      key={alert.id}
                      className={`rounded-lg p-2.5 text-xs border ${
                        alert.severity === 'high'
                          ? 'border-rose-200 bg-rose-50/70 text-rose-900'
                          : alert.severity === 'medium'
                          ? 'border-amber-200 bg-amber-50/70 text-amber-900'
                          : 'border-blue-200 bg-blue-50/70 text-blue-900'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span className="font-bold">{alert.title}</span>
                        <button
                          onClick={() => dismissAlert(alert.id)}
                          className="text-slate-400 hover:text-slate-600"
                        >
                          ✕
                        </button>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed opacity-90">{alert.description}</p>
                      {alert.actionLabel && (
                        <button
                          onClick={() => {
                            if (alert.tabTarget) setActiveTab(alert.tabTarget);
                            setShowAlertsDropdown(false);
                          }}
                          className="mt-2 inline-flex items-center gap-1 font-bold underline text-[11px]"
                        >
                          {alert.actionLabel} →
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Action Button: New Trip */}
        <button
          id="navbar-new-trip-btn"
          onClick={onOpenNewTrip}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-emerald-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New Trip / Bilty</span>
          <span className="sm:hidden">Trip</span>
        </button>

        {/* Demo Reset Button */}
        <button
          id="reset-demo-data-btn"
          onClick={() => {
            if (confirm('Reset all demo transport data to default state?')) {
              resetDemoData();
            }
          }}
          title="Reset Demo Data"
          className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};
