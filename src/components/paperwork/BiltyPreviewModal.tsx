import React from 'react';
import { Check, Download, FileText, MapPin, Phone, Printer, ShieldCheck, Truck, X } from 'lucide-react';
import { useTransport } from '../../context/TransportContext';
import { formatDate, formatPKR } from '../../utils/formatters';

interface BiltyPreviewModalProps {
  tripId: string | null;
  onClose: () => void;
}

export const BiltyPreviewModal: React.FC<BiltyPreviewModalProps> = ({ tripId, onClose }) => {
  const { trips } = useTransport();

  if (!tripId) return null;
  const trip = trips.find(t => t.id === tripId);
  if (!trip) return null;

  const pw = trip.paperwork;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-3 sm:p-4 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl rounded-2xl bg-white shadow-2xl border border-slate-300 overflow-hidden my-auto max-h-[95vh] flex flex-col">
        {/* Top Control Bar */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-5 py-3 text-white">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-amber-400" />
            <span className="font-bold text-sm sm:text-base">
              Digital Bilty / Goods Forwarding Note (بلٹی رسید)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors shadow-xs"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Bilty</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Pakistani Bilty Sheet */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 text-slate-900">
          <div
            id="printable-bilty"
            className="mx-auto max-w-2xl bg-white p-6 sm:p-8 rounded-xl border-2 border-slate-800 shadow-sm space-y-5 font-sans"
          >
            {/* Header / Transporter Letterhead */}
            <div className="text-center border-b-2 border-slate-800 pb-4">
              <div className="text-xs font-bold tracking-widest text-emerald-800 uppercase">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 mt-1 uppercase">
                Pak Freight & Goods Transport Co.
              </h1>
              <p className="text-sm font-bold text-slate-700">
                پاک فریٹ گڈز ٹرانسپورٹ کمپنی (رجسٹرڈ)
              </p>
              <p className="text-[11px] text-slate-600 mt-1">
                Head Office: Maripur Truck Stand, Gate #2, Karachi | Adda Phone: 0300-2194821, 021-32549102
              </p>
              <p className="text-[10px] text-slate-500">
                Branch: Bund Road Logistics Adda, Lahore | Multan Bypass | I-9 Industrial Islamabad
              </p>
            </div>

            {/* Bilty Meta Strip */}
            <div className="grid grid-cols-2 gap-4 border-b border-slate-300 pb-3 text-xs">
              <div>
                <span className="text-slate-500">Consignment Bilty No:</span>
                <div className="font-mono text-base font-black text-slate-900">
                  #{pw.biltyNumber}
                </div>
              </div>
              <div className="text-right">
                <span className="text-slate-500">Loading Date:</span>
                <div className="font-bold text-slate-900 font-mono">
                  {formatDate(pw.loadingDate)}
                </div>
              </div>
            </div>

            {/* Vehicle & Driver Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg bg-slate-50 p-3 border border-slate-200 text-xs">
              <div>
                <span className="text-slate-500 block">Truck Registration:</span>
                <strong className="text-sm font-black font-mono text-slate-900">
                  {trip.truckNumber}
                </strong>
                <span className="text-[10px] text-slate-500 block">({trip.truckType})</span>
              </div>
              <div>
                <span className="text-slate-500 block">Driver Name:</span>
                <strong className="text-slate-900 block">{trip.driverName}</strong>
                <span className="text-[10px] text-slate-600 font-mono">Tel: {trip.driverPhone}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Route:</span>
                <strong className="text-slate-900 block">
                  {trip.pickupCity} → {trip.destinationCity}
                </strong>
                <span className="text-[10px] text-emerald-700 font-semibold">National Highway N-5</span>
              </div>
            </div>

            {/* Shipper & Consignee */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-lg border border-slate-200 p-3">
                <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Consignor (مال بھیجنے والا)
                </span>
                <strong className="text-slate-900 block">{pw.consignor}</strong>
                <p className="text-[11px] text-slate-600 mt-1">{trip.pickupLocation}</p>
              </div>

              <div className="rounded-lg border border-slate-200 p-3">
                <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                  Consignee (مال وصول کنندہ)
                </span>
                <strong className="text-slate-900 block">{pw.consignee}</strong>
                <p className="text-[11px] text-slate-600 mt-1">{trip.destinationLocation}</p>
                <p className="text-[11px] text-slate-500 font-mono mt-0.5">Party Contact: {trip.customerPhone}</p>
              </div>
            </div>

            {/* Cargo Description Table */}
            <div className="overflow-hidden rounded-lg border border-slate-800 text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-900 text-white text-[11px] font-bold uppercase">
                  <tr>
                    <th className="p-2.5">Packages</th>
                    <th className="p-2.5">Description of Goods</th>
                    <th className="p-2.5 text-right">Gross Weight</th>
                    <th className="p-2.5 text-right">Freight (PKR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-2.5 font-bold font-mono">{pw.packagesCount || 190} pkgs</td>
                    <td className="p-2.5 font-medium">{pw.goodsDescription}</td>
                    <td className="p-2.5 text-right font-mono font-bold">{pw.weightTons} Tons</td>
                    <td className="p-2.5 text-right font-mono font-bold">{formatPKR(trip.freightAmount)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Financial Summary */}
            <div className="flex justify-end text-xs">
              <div className="w-64 rounded-lg bg-slate-50 p-3 border border-slate-200 space-y-1.5">
                <div className="flex justify-between text-slate-600">
                  <span>Total Freight:</span>
                  <span className="font-bold font-mono text-slate-900">{formatPKR(trip.freightAmount)}</span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Advance Paid:</span>
                  <span className="font-bold font-mono">{formatPKR(trip.advancePaid)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-300 pt-1 font-bold text-amber-900">
                  <span>Balance To Pay:</span>
                  <span className="font-mono">{formatPKR(trip.pendingRecovery)}</span>
                </div>
              </div>
            </div>

            {/* Signatures & Stamp area */}
            <div className="grid grid-cols-3 gap-3 border-t-2 border-slate-800 pt-6 text-center text-xs">
              <div>
                <div className="h-10 border-b border-dashed border-slate-400" />
                <span className="font-bold text-slate-800 mt-1 block">Munshi Signature</span>
                <span className="text-[10px] text-slate-500">{pw.munshiName}</span>
              </div>
              <div>
                <div className="h-10 border-b border-dashed border-slate-400" />
                <span className="font-bold text-slate-800 mt-1 block">Driver Thumb / Sign</span>
                <span className="text-[10px] text-slate-500">{trip.driverName}</span>
              </div>
              <div>
                <div className="h-10 border-b border-dashed border-slate-400 flex items-center justify-center">
                  {pw.hasReceiverSignaturePOD ? (
                    <span className="rounded border border-emerald-600 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      ✓ STAMP RECEIVED
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400 italic">Receiver Stamp Here</span>
                  )}
                </div>
                <span className="font-bold text-slate-800 mt-1 block">Party Receiving (POD)</span>
                <span className="text-[10px] text-slate-500">{trip.customerName}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
