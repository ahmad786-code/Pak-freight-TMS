import React from 'react';
import {
  BarChart3,
  CheckSquare,
  DollarSign,
  FileCheck2,
  FileSpreadsheet,
  Fuel,
  LayoutDashboard,
  MapPin,
  Receipt,
  Route,
  Truck,
  Users,
  Wallet
} from 'lucide-react';
import { useTransport } from '../context/TransportContext';
import { formatPKR } from '../utils/formatters';

interface SidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isMobileOpen, onCloseMobile }) => {
  const { activeTab, setActiveTab, metrics, activeRole } = useTransport();

  const navigationItems = [
    {
      id: 'dashboard',
      label: 'Owner Dashboard',
      urduLabel: 'مالک ڈیش بورڈ',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'trips',
      label: 'Trips & Routes',
      urduLabel: 'ٹرپس اور روٹ',
      icon: Route,
      badge: metrics.activeTripsCount > 0 ? `${metrics.activeTripsCount} Active` : null,
      badgeColor: 'bg-emerald-100 text-emerald-800',
    },
    {
      id: 'paperwork',
      label: 'Paperwork / Bilty (LR)',
      urduLabel: 'بلٹی اور پی او ڈی',
      icon: FileCheck2,
      badge: metrics.pendingPaperworkCount > 0 ? `${metrics.pendingPaperworkCount} Due` : null,
      badgeColor: 'bg-rose-100 text-rose-800 font-bold',
    },
    {
      id: 'recovery',
      label: 'Recovery & Khata',
      urduLabel: 'وصولی اور کھاتہ',
      icon: Wallet,
      badge: metrics.totalPendingRecovery > 0 ? 'Pending' : null,
      badgeColor: 'bg-amber-100 text-amber-800',
    },
    {
      id: 'fleet',
      label: 'Trucks & Drivers',
      urduLabel: 'گاڑیاں اور ڈرائیور',
      icon: Truck,
      badge: `${metrics.totalTrucks} Fleet`,
      badgeColor: 'bg-slate-100 text-slate-700',
    },
    {
      id: 'expenses',
      label: 'Trip Expenses & Diesel',
      urduLabel: 'خرچہ اور ڈیزل',
      icon: Fuel,
      badge: null,
    },
    {
      id: 'reports',
      label: 'Transporter Reports',
      urduLabel: 'رپورٹس اور منافع',
      icon: BarChart3,
      badge: null,
    },
  ];

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs md:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Desktop & Mobile Drawer Sidebar */}
      <aside
        id="main-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-in-out md:static md:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Mobile Header in Drawer */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 md:hidden">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold text-sm">
              PF
            </div>
            <span className="font-bold text-slate-800">Pak Freight TMS</span>
          </div>
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        {/* Transporter Profile Badge */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-amber-400 font-bold text-sm shadow-xs">
              🚛
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-xs font-bold text-slate-900">
                Al-Habib Goods Transport Co.
              </h3>
              <p className="truncate text-[11px] text-slate-500">
                Maripur Adda, Karachi & Bund Rd, LHR
              </p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between rounded-lg bg-white p-2 border border-slate-200 text-[11px]">
            <span className="text-slate-500">Active View:</span>
            <span className="font-bold text-emerald-700">
              {activeRole === 'owner' ? '👑 Malik Sahab (Owner)' : '📝 Munshi Aslam (Adda)'}
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
          {navigationItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-nav-${item.id}`}
                onClick={() => handleTabClick(item.id)}
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-700'
                    }`}
                  />
                  <div>
                    <span className="block leading-tight">{item.label}</span>
                    <span
                      className={`block text-[10px] font-normal leading-tight ${
                        isActive ? 'text-emerald-100' : 'text-slate-400'
                      }`}
                    >
                      {item.urduLabel}
                    </span>
                  </div>
                </div>

                {item.badge && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                      isActive ? 'bg-white/20 text-white' : item.badgeColor
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Quick Card: Munshi Hotline & Adda Status */}
        <div className="p-3 border-t border-slate-200 bg-slate-50/50">
          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-700">Adda Munshis</span>
              <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
            </div>
            <div className="mt-2 space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between text-slate-600">
                <span>Munshi Aslam (KHI)</span>
                <span className="font-mono text-slate-800 font-medium">0300-2194821</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Munshi Tariq (LHR)</span>
                <span className="font-mono text-slate-800 font-medium">0321-4491028</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar for rapid thumb access */}
      <div className="fixed bottom-0 left-0 right-0 z-30 flex h-14 items-center justify-around border-t border-slate-200 bg-white px-2 shadow-lg md:hidden">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center text-[10px] font-medium ${
            activeTab === 'dashboard' ? 'text-emerald-600 font-bold' : 'text-slate-500'
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          <span>Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('trips')}
          className={`flex flex-col items-center justify-center text-[10px] font-medium ${
            activeTab === 'trips' ? 'text-emerald-600 font-bold' : 'text-slate-500'
          }`}
        >
          <Route className="h-4 w-4" />
          <span>Trips</span>
        </button>

        <button
          onClick={() => setActiveTab('paperwork')}
          className={`flex flex-col items-center justify-center text-[10px] font-medium relative ${
            activeTab === 'paperwork' ? 'text-emerald-600 font-bold' : 'text-slate-500'
          }`}
        >
          <FileCheck2 className="h-4 w-4" />
          <span>Bilty/LR</span>
          {metrics.pendingPaperworkCount > 0 && (
            <span className="absolute -top-1 right-2 h-2 w-2 rounded-full bg-rose-500" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('recovery')}
          className={`flex flex-col items-center justify-center text-[10px] font-medium ${
            activeTab === 'recovery' ? 'text-emerald-600 font-bold' : 'text-slate-500'
          }`}
        >
          <Wallet className="h-4 w-4" />
          <span>Recovery</span>
        </button>

        <button
          onClick={() => setActiveTab('expenses')}
          className={`flex flex-col items-center justify-center text-[10px] font-medium ${
            activeTab === 'expenses' ? 'text-emerald-600 font-bold' : 'text-slate-500'
          }`}
        >
          <Fuel className="h-4 w-4" />
          <span>Expenses</span>
        </button>
      </div>
    </>
  );
};
