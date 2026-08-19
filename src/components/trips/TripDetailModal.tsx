import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calculator,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  DollarSign,
  FileCheck2,
  FileText,
  Fuel,
  MapPin,
  Package,
  Phone,
  Plus,
  Receipt,
  Route,
  Share2,
  Sparkles,
  Truck,
  Upload,
  User,
  Wallet,
  X
} from 'lucide-react';
import { useTransport } from '../../context/TransportContext';
import { formatDate, formatPKR, generateWhatsAppRecoveryMessage } from '../../utils/formatters';

interface TripDetailModalProps {
  tripId: string | null;
  onClose: () => void;
  onOpenRecordPayment: (tripId: string, customerId: string) => void;
  onOpenAddExpense: (tripId: string) => void;
  onOpenBiltyPreview: (tripId: string) => void;
  onOpenUploadDocument: (tripId: string) => void;
}

export const TripDetailModal: React.FC<TripDetailModalProps> = ({
  tripId,
  onClose,
  onOpenRecordPayment,
  onOpenAddExpense,
  onOpenBiltyPreview,
  onOpenUploadDocument,
}) => {
  const { trips, updateTripStatus } = useTransport();
  const [activeTab, setActiveTab] = useState<'overview' | 'financials' | 'paperwork' | 'expenses'>('overview');

  if (!tripId) return null;
  const trip = trips.find(t => t.id === tripId);
  if (!trip) return null;

  const totalTripExpenses = trip.expenses?.reduce((sum, exp) => sum + exp.amount, 0) || 0;
  const netTripProfit = trip.freightAmount - totalTripExpenses;
  const isHighlight = trip.truckNumber === 'LEA-1234';

  const handleMarkDelivered = () => {
    const today = new Date().toISOString().split('T')[0];
    updateTripStatus(trip.id, 'Delivered', today);
  };

  const handleWhatsAppReminder = () => {
    const text = generateWhatsAppRecoveryMessage(
      trip.customerName,
      trip.truckNumber,
      trip.paperwork.biltyNumber,
      `${trip.pickupCity} to ${trip.destinationCity}`,
      trip.freightAmount,
      trip.pendingRecovery
    );
    window.open(`https://api.whatsapp.com/send?phone=92${trip.customerPhone.replace(/[^0-9]/g, '').slice(-10)}&text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-4 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Modal Top Banner */}
        <div className={`p-4 sm:p-5 text-white ${
          isHighlight
            ? 'bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 border-b border-emerald-800'
            : 'bg-slate-900 border-b border-slate-800'
        }`}>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-amber-400 px-2.5 py-1 text-xs font-black text-slate-900 font-mono tracking-wider">
                  {trip.truckNumber}
                </span>
                <span className="rounded-md bg-white/20 px-2.5 py-0.5 text-xs font-semibold text-white">
                  {trip.tripNumber}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  trip.status === 'On Route' ? 'bg-blue-500 text-white' :
                  trip.status === 'Delivered' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'
                }`}>
                  ● {trip.status}
                </span>
                {isHighlight && (
                  <span className="flex items-center gap-1 rounded-full bg-emerald-500/30 px-2.5 py-0.5 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/40">
                    <Sparkles className="h-3 w-3" /> Prospect Demo Case
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white mt-1">
                {trip.customerName} — {trip.cargoDescription}
              </h2>
            </div>

            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Quick Tabs in Header */}
          <div className="mt-4 flex flex-wrap gap-1 border-t border-slate-800 pt-3">
            <button
              onClick={() => setActiveTab('overview')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'overview' ? 'bg-white text-slate-900' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              Trip Overview
            </button>
            <button
              onClick={() => setActiveTab('financials')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'financials' ? 'bg-white text-slate-900' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              Freight & Profit (P&L)
            </button>
            <button
              onClick={() => setActiveTab('paperwork')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'paperwork' ? 'bg-white text-slate-900' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              Paperwork & Bilty
            </button>
            <button
              onClick={() => setActiveTab('expenses')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'expenses' ? 'bg-white text-slate-900' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              Expenses ({trip.expenses?.length || 0})
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Route & Driver Card */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Route Box */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Trip Route & Timing
                    </span>
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      {trip.routeDistanceKm || 1200} km
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-start gap-2.5">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                        A
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">{trip.pickupLocation}</div>
                        <div className="text-[11px] text-slate-500">Dispatch: {formatDate(trip.tripDate)}</div>
                      </div>
                    </div>

                    <div className="ml-3 border-l-2 border-dashed border-slate-300 h-4" />

                    <div className="flex items-start gap-2.5">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-xs font-bold">
                        B
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">{trip.destinationLocation}</div>
                        <div className="text-[11px] text-slate-500">
                          {trip.status === 'Delivered'
                            ? `Delivered: ${formatDate(trip.actualDeliveryDate || trip.expectedDeliveryDate)}`
                            : `Expected Arrival: ${formatDate(trip.expectedDeliveryDate)}`}
                        </div>
                      </div>
                    </div>
                  </div>

                  {trip.currentLocationUpdate && (
                    <div className="rounded-xl bg-blue-50 border border-blue-200 p-2.5 text-xs text-blue-900">
                      <strong>Current Highway Update:</strong> {trip.currentLocationUpdate}
                    </div>
                  )}
                </div>

                {/* Driver & Truck Box */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                    Driver & Vehicle Details
                  </span>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                      <span className="text-slate-500">Driver Name:</span>
                      <span className="font-bold text-slate-900">{trip.driverName}</span>
                    </div>

                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                      <span className="text-slate-500">Driver Phone:</span>
                      <a
                        href={`tel:${trip.driverPhone}`}
                        className="font-bold text-emerald-700 font-mono hover:underline flex items-center gap-1"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        {trip.driverPhone}
                      </a>
                    </div>

                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                      <span className="text-slate-500">Truck Type:</span>
                      <span className="font-medium text-slate-800">{trip.truckType}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Munshi In-charge:</span>
                      <span className="font-semibold text-blue-800">{trip.munshiName}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recovery Status Bar */}
              <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
                      Payment & Recovery Summary
                    </span>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-xl font-black text-slate-900 font-mono">
                        {formatPKR(trip.freightAmount)}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">Agreed Freight</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-xs text-emerald-700 font-bold">
                        Recovered: {formatPKR(trip.advancePaid)}
                      </div>
                      <div className="text-xs text-amber-800 font-extrabold font-mono">
                        Pending: {formatPKR(trip.pendingRecovery)}
                      </div>
                    </div>

                    {trip.pendingRecovery > 0 && (
                      <button
                        onClick={() => onOpenRecordPayment(trip.id, trip.customerId)}
                        className="rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-amber-700 transition-colors"
                      >
                        Record Recovery
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-3 h-2.5 w-full rounded-full bg-amber-200 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{
                      width: `${Math.min(100, (trip.advancePaid / trip.freightAmount) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Munshi Remarks */}
              {trip.remarks && (
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-700">
                  <strong className="text-slate-900">Munshi Remarks:</strong> {trip.remarks}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: FINANCIALS & P&L */}
          {activeTab === 'financials' && (
            <div className="space-y-6">
              {/* Trip Profit Summary Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
                  <span className="text-xs font-bold text-slate-500 uppercase">Total Freight Revenue</span>
                  <div className="text-xl font-extrabold text-slate-900 font-mono mt-1">
                    {formatPKR(trip.freightAmount)}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Gross Invoiced to Party</div>
                </div>

                <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 text-center">
                  <span className="text-xs font-bold text-rose-800 uppercase">Total Trip Expenses</span>
                  <div className="text-xl font-extrabold text-rose-900 font-mono mt-1">
                    {formatPKR(totalTripExpenses)}
                  </div>
                  <div className="text-[11px] text-rose-700 mt-1">Diesel, Tolls, Mazdoori, Driver</div>
                </div>

                <div className="rounded-2xl border border-emerald-300 bg-emerald-50/70 p-4 text-center">
                  <span className="text-xs font-bold text-emerald-800 uppercase">Net Trip Margin</span>
                  <div className="text-xl font-extrabold text-emerald-900 font-mono mt-1">
                    {formatPKR(netTripProfit)}
                  </div>
                  <div className="text-[11px] text-emerald-700 mt-1">
                    {((netTripProfit / trip.freightAmount) * 100).toFixed(1)}% Profit Margin
                  </div>
                </div>
              </div>

              {/* Payment History Table */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Payment Collection History ({trip.paymentHistory?.length || 0})
                  </h3>
                  <button
                    onClick={() => onOpenRecordPayment(trip.id, trip.customerId)}
                    className="text-xs font-bold text-emerald-700 hover:underline"
                  >
                    + Record New Payment
                  </button>
                </div>

                <div className="mt-3 space-y-2">
                  {trip.paymentHistory && trip.paymentHistory.length > 0 ? (
                    trip.paymentHistory.map(pay => (
                      <div
                        key={pay.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
                      >
                        <div>
                          <div className="font-bold text-slate-900 font-mono">{formatPKR(pay.amountPaid)}</div>
                          <div className="text-[11px] text-slate-500">
                            {pay.paymentMode} • Ref: {pay.referenceNo}
                          </div>
                        </div>
                        <div className="text-right text-[11px]">
                          <div className="font-semibold text-slate-700">{formatDate(pay.paymentDate)}</div>
                          <div className="text-slate-500">Munshi: {pay.collectedByMunshi}</div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="py-4 text-center text-xs text-slate-400">No payment records yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PAPERWORK */}
          {activeTab === 'paperwork' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold text-amber-400">
                      Bilty #{trip.paperwork.biltyNumber}
                    </span>
                    <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                      trip.paperwork.documentStatus === 'Received & Verified' ? 'bg-emerald-100 text-emerald-800' :
                      trip.paperwork.documentStatus === 'Missing Receiving (POD)' ? 'bg-rose-100 text-rose-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {trip.paperwork.documentStatus}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onOpenBiltyPreview(trip.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-xs hover:bg-slate-50"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>View/Print Bilty</span>
                    </button>

                    <button
                      onClick={() => onOpenUploadDocument(trip.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload Receiving (POD)</span>
                    </button>
                  </div>
                </div>

                {/* Bilty Details Grid */}
                <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3 pt-2">
                  <div>
                    <span className="text-slate-500">Shipper (Consignor):</span>
                    <p className="font-semibold text-slate-900">{trip.paperwork.consignor}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Receiver (Consignee):</span>
                    <p className="font-semibold text-slate-900">{trip.paperwork.consignee}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Loading Date:</span>
                    <p className="font-semibold text-slate-900">{formatDate(trip.paperwork.loadingDate)}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Goods Description:</span>
                    <p className="font-semibold text-slate-900">{trip.paperwork.goodsDescription}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Weight & Packages:</span>
                    <p className="font-semibold text-slate-900">{trip.paperwork.weightTons} Tons ({trip.paperwork.packagesCount} pkgs)</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Stamped POD Status:</span>
                    <p className={`font-bold ${trip.paperwork.hasReceiverSignaturePOD ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {trip.paperwork.hasReceiverSignaturePOD ? '✓ Verified Stamped' : '✗ Pending Receiving'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: EXPENSES */}
          {activeTab === 'expenses' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Itemized Trip Kharcha ({trip.expenses?.length || 0})
                </h3>
                <button
                  onClick={() => onOpenAddExpense(trip.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Expense</span>
                </button>
              </div>

              <div className="space-y-2">
                {trip.expenses && trip.expenses.length > 0 ? (
                  trip.expenses.map(exp => (
                    <div
                      key={exp.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{exp.category}</span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                            Paid via: {exp.paidBy}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">{exp.description}</p>
                      </div>
                      <div className="text-right font-bold text-rose-700 font-mono text-sm">
                        {formatPKR(exp.amount)}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="py-6 text-center text-xs text-slate-400">No expenses recorded for this trip yet.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            {trip.status !== 'Delivered' && (
              <button
                onClick={handleMarkDelivered}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Mark Delivered (پہنچ گئی)</span>
              </button>
            )}

            <button
              onClick={handleWhatsAppReminder}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>WhatsApp Reminder</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
