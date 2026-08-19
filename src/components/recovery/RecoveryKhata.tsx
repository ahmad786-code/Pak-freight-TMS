import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  DollarSign,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Share2,
  Sparkles,
  TrendingUp,
  User,
  Users,
  Wallet
} from 'lucide-react';
import { useTransport } from '../../context/TransportContext';
import { formatPKR, generateWhatsAppRecoveryMessage } from '../../utils/formatters';

interface RecoveryKhataProps {
  onOpenRecordPayment: (tripId?: string, customerId?: string) => void;
  onOpenTripDetail: (tripId: string) => void;
}

export const RecoveryKhata: React.FC<RecoveryKhataProps> = ({
  onOpenRecordPayment,
  onOpenTripDetail,
}) => {
  const { customers, trips, metrics } = useTransport();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<'All' | 'Pending' | 'Cleared'>('All');

  const filteredCustomers = customers.filter(cust => {
    const matchesSearch =
      cust.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cust.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cust.contactPerson.toLowerCase().includes(searchQuery.toLowerCase());

    if (filterStatus === 'Pending') return matchesSearch && cust.pendingBalance > 0;
    if (filterStatus === 'Cleared') return matchesSearch && cust.pendingBalance === 0;
    return matchesSearch;
  });

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId) || customers[0];
  const customerTrips = trips.filter(t => t.customerId === selectedCustomer?.id);

  const handleWhatsApp = (cust: typeof customers[0]) => {
    const activeTrip = trips.find(t => t.customerId === cust.id && t.pendingRecovery > 0) || trips.find(t => t.customerId === cust.id);
    const text = generateWhatsAppRecoveryMessage(
      cust.name,
      activeTrip?.truckNumber || 'All Fleet',
      activeTrip?.paperwork.biltyNumber || 'Statement',
      activeTrip ? `${activeTrip.pickupCity} to ${activeTrip.destinationCity}` : 'Freight Services',
      cust.totalBilledFreight,
      cust.pendingBalance
    );
    window.open(`https://api.whatsapp.com/send?phone=92${cust.phone.replace(/[^0-9]/g, '').slice(-10)}&text=${text}`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl flex items-center gap-2">
            <span>Recovery & Party Khata (وصولی اور کھاتہ)</span>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
              {formatPKR(metrics.totalPendingRecovery)} Pending
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Customer-wise freight ledger, payment recovery tracking, and Munshi cash collections
          </p>
        </div>

        <button
          id="recovery-record-payment-top-btn"
          onClick={() => onOpenRecordPayment()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-amber-600/20 hover:bg-amber-700 transition-all self-start sm:self-auto"
        >
          <Wallet className="h-4 w-4" />
          <span>Record Recovery Payment (رقم وصول کریں)</span>
        </button>
      </div>

      {/* 3 Metric Cards for Recovery */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Total Freight Invoiced
          </span>
          <div className="text-xl font-extrabold text-slate-900 font-mono mt-1">
            {formatPKR(metrics.totalFreightBilled)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Across all registered parties</div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
            Total Recovered Amount
          </span>
          <div className="text-xl font-extrabold text-emerald-900 font-mono mt-1">
            {formatPKR(metrics.totalRecoveredAmount)}
          </div>
          <div className="text-[11px] text-emerald-700 mt-1">
            {metrics.totalFreightBilled > 0
              ? `${((metrics.totalRecoveredAmount / metrics.totalFreightBilled) * 100).toFixed(1)}% Recovery Rate`
              : '0%'}
          </div>
        </div>

        <div className="rounded-2xl border border-amber-300 bg-amber-50/80 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider">
            Total Outstanding Balance (باقیہ)
          </span>
          <div className="text-xl font-extrabold text-amber-950 font-mono mt-1">
            {formatPKR(metrics.totalPendingRecovery)}
          </div>
          <div className="text-[11px] text-amber-800 font-medium mt-1">
            {customers.filter(c => c.pendingBalance > 0).length} parties have pending payments
          </div>
        </div>
      </div>

      {/* Main Two Column: Party Ledgers Table & Selected Party Detail */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Customer Ledgers Table (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          {/* Search & Filter */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search Party Name, Contact Person, City..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5">
              {(['All', 'Pending', 'Cleared'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilterStatus(f)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    filterStatus === f
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Customer / Party Name</th>
                    <th className="px-4 py-3">City & Contact</th>
                    <th className="px-4 py-3 text-right">Total Freight</th>
                    <th className="px-4 py-3 text-right">Paid</th>
                    <th className="px-4 py-3 text-right">Pending Balance</th>
                    <th className="px-4 py-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCustomers.map(cust => {
                    const isSelected = selectedCustomer?.id === cust.id;
                    const isHighlight = cust.name.includes('Al-Madina');

                    return (
                      <tr
                        key={cust.id}
                        onClick={() => setSelectedCustomerId(cust.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-emerald-50/80 font-medium'
                            : isHighlight
                            ? 'bg-amber-50/30 hover:bg-slate-50'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        {/* Name */}
                        <td className="px-4 py-3.5">
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span>{cust.name}</span>
                            {isHighlight && (
                              <span className="rounded bg-emerald-100 px-1.5 py-0.2 text-[9px] font-bold text-emerald-800">
                                Demo Case
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Credit: {cust.creditDaysLimit} days
                          </div>
                        </td>

                        {/* City & Contact */}
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-slate-800">{cust.city}</div>
                          <div className="text-[11px] text-slate-500">
                            {cust.contactPerson} ({cust.phone})
                          </div>
                        </td>

                        {/* Total Freight */}
                        <td className="px-4 py-3.5 text-right font-mono font-medium text-slate-900">
                          {formatPKR(cust.totalBilledFreight)}
                        </td>

                        {/* Paid */}
                        <td className="px-4 py-3.5 text-right font-mono text-emerald-700 font-semibold">
                          {formatPKR(cust.totalPaid)}
                        </td>

                        {/* Pending */}
                        <td className="px-4 py-3.5 text-right">
                          {cust.pendingBalance > 0 ? (
                            <span className="font-bold font-mono text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                              {formatPKR(cust.pendingBalance)}
                            </span>
                          ) : (
                            <span className="text-emerald-700 font-bold">
                              ✓ Cleared
                            </span>
                          )}
                        </td>

                        {/* Action */}
                        <td className="px-4 py-3.5 text-center">
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              onOpenRecordPayment(undefined, cust.id);
                            }}
                            className="rounded-lg bg-amber-600 px-2.5 py-1 text-xs font-bold text-white shadow-xs hover:bg-amber-700 transition-colors"
                          >
                            Recover
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Selected Party Detailed Khata Ledger (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          {selectedCustomer ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Selected Party Khata
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  {selectedCustomer.name}
                </h3>
                <p className="text-xs text-slate-500">{selectedCustomer.address}</p>
                <p className="text-xs text-slate-600 mt-1 font-mono">
                  Contact: {selectedCustomer.contactPerson} ({selectedCustomer.phone})
                </p>
              </div>

              {/* Financial Snapshot */}
              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Total Billed:</span>
                  <span className="font-bold font-mono text-slate-900">
                    {formatPKR(selectedCustomer.totalBilledFreight)}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Recovered So Far:</span>
                  <span className="font-bold font-mono">
                    {formatPKR(selectedCustomer.totalPaid)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-amber-900 text-sm">
                  <span>Pending Recovery:</span>
                  <span className="font-mono">
                    {formatPKR(selectedCustomer.pendingBalance)}
                  </span>
                </div>
              </div>

              {/* Action Buttons for this Party */}
              <div className="space-y-2 pt-1">
                <button
                  onClick={() => onOpenRecordPayment(undefined, selectedCustomer.id)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-600 py-2 text-xs font-bold text-white shadow-xs hover:bg-amber-700 transition-colors"
                >
                  <Wallet className="h-4 w-4" />
                  <span>Record Payment for {selectedCustomer.name}</span>
                </button>

                <button
                  onClick={() => handleWhatsApp(selectedCustomer)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" />
                  <span>Send WhatsApp Recovery Note</span>
                </button>
              </div>

              {/* Associated Trips */}
              <div className="border-t border-slate-100 pt-3">
                <h4 className="text-xs font-bold text-slate-800 mb-2">
                  Trip History ({customerTrips.length})
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {customerTrips.map(trip => (
                    <div
                      key={trip.id}
                      onClick={() => onOpenTripDetail(trip.id)}
                      className="cursor-pointer rounded-lg border border-slate-100 bg-slate-50/60 p-2 text-xs hover:bg-slate-100 transition-colors flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-slate-900 font-mono">
                          {trip.truckNumber} (#{trip.paperwork.biltyNumber})
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {trip.pickupCity} → {trip.destinationCity}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-slate-800 font-mono">
                          {formatPKR(trip.freightAmount)}
                        </div>
                        <span className="text-[10px] text-amber-700 font-bold">
                          Due: {formatPKR(trip.pendingRecovery)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-400 text-xs">
              Select a party to view ledger details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
