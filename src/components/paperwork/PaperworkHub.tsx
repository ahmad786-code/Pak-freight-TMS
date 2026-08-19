import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FileWarning,
  Filter,
  Paperclip,
  Plus,
  Printer,
  Search,
  Truck,
  Upload,
  UserCheck
} from 'lucide-react';
import { useTransport } from '../../context/TransportContext';
import { formatDate } from '../../utils/formatters';

interface PaperworkHubProps {
  onOpenBiltyPreview: (tripId: string) => void;
  onOpenUploadDocument: (tripId: string) => void;
}

export const PaperworkHub: React.FC<PaperworkHubProps> = ({
  onOpenBiltyPreview,
  onOpenUploadDocument,
}) => {
  const { trips, updatePaperworkStatus } = useTransport();

  const [searchQuery, setSearchQuery] = useState('');
  const [docFilter, setDocFilter] = useState<'All' | 'Missing POD' | 'Verified' | 'Bilty Issued'>('All');

  const filteredPaperwork = trips.filter(trip => {
    const pw = trip.paperwork;
    const matchesSearch =
      pw.biltyNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.truckNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pw.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pw.driverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pw.consignor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pw.consignee.toLowerCase().includes(searchQuery.toLowerCase());

    if (docFilter === 'Missing POD') {
      return matchesSearch && !pw.hasReceiverSignaturePOD;
    }
    if (docFilter === 'Verified') {
      return matchesSearch && pw.hasReceiverSignaturePOD;
    }
    if (docFilter === 'Bilty Issued') {
      return matchesSearch && pw.documentStatus === 'Bilty Issued';
    }
    return matchesSearch;
  });

  const missingPodCount = trips.filter(t => !t.paperwork.hasReceiverSignaturePOD).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl flex items-center gap-2">
            <span>Paperwork & Bilty (LR) Management</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
              {trips.length} Bilties
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage consignment notes, Munshi parchi, weighbridge tickets & receiver stamped PODs
          </p>
        </div>
      </div>

      {/* Critical Alert Bar: Missing Stamped Receiving */}
      {missingPodCount > 0 && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-xs text-rose-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-200 text-rose-800">
              <FileWarning className="h-5 w-5" />
            </div>
            <div>
              <strong className="text-sm font-bold text-rose-900 block">
                {missingPodCount} Deliveries Missing Stamped Receiving (POD)!
              </strong>
              <span className="text-rose-800 leading-snug">
                Customer recovery payments cannot be processed without the customer stamped bilty receiving copy.
              </span>
            </div>
          </div>

          <button
            onClick={() => setDocFilter('Missing POD')}
            className="self-start sm:self-auto shrink-0 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-rose-700 transition-colors"
          >
            Filter Missing PODs
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search Bilty # (e.g. B-9421), Truck #, Consignee, Driver..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', 'Missing POD', 'Verified', 'Bilty Issued'] as const).map(f => (
            <button
              key={f}
              onClick={() => setDocFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                docFilter === f
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Paperwork List Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Bilty / Consignment #</th>
                <th className="px-4 py-3">Truck & Driver</th>
                <th className="px-4 py-3">Customer / Consignee</th>
                <th className="px-4 py-3">Loading Date</th>
                <th className="px-4 py-3">Delivery Status</th>
                <th className="px-4 py-3">Document Status</th>
                <th className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPaperwork.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    No paperwork documents found for the selected filter.
                  </td>
                </tr>
              ) : (
                filteredPaperwork.map(trip => {
                  const pw = trip.paperwork;
                  const isHighlight = trip.truckNumber === 'LEA-1234';

                  return (
                    <tr
                      key={trip.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isHighlight ? 'bg-emerald-50/40' : ''
                      }`}
                    >
                      {/* Bilty # */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg bg-slate-900 px-2 py-0.5 font-mono text-xs font-bold text-amber-400">
                            #{pw.biltyNumber}
                          </span>
                          {isHighlight && (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800">
                              Demo Case
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-1">
                          Munshi: {pw.munshiName}
                        </div>
                      </td>

                      {/* Truck & Driver */}
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900 font-mono">{pw.truckNumber}</div>
                        <div className="text-[11px] text-slate-600">{pw.driverName}</div>
                      </td>

                      {/* Customer / Consignee */}
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900">{pw.customerName}</div>
                        <div className="text-[11px] text-slate-500 truncate max-w-[200px]">
                          {pw.goodsDescription} ({pw.weightTons} T)
                        </div>
                      </td>

                      {/* Loading Date */}
                      <td className="px-4 py-3.5 text-slate-700">
                        {formatDate(pw.loadingDate)}
                      </td>

                      {/* Delivery Status */}
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            trip.status === 'Delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {trip.status}
                        </span>
                      </td>

                      {/* Document Status */}
                      <td className="px-4 py-3.5">
                        {pw.hasReceiverSignaturePOD ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            POD Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Missing POD Stamp
                          </span>
                        )}
                        <div className="text-[10px] text-slate-400 mt-1">
                          {pw.hasKantaSlip ? '✓ Kanta Slip' : '✗ No Kanta'}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            id={`view-bilty-${pw.biltyNumber}-btn`}
                            onClick={() => onOpenBiltyPreview(trip.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs"
                            title="View / Print Bilty"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span>Bilty</span>
                          </button>

                          <button
                            id={`upload-pod-${pw.biltyNumber}-btn`}
                            onClick={() => onOpenUploadDocument(trip.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-emerald-700 transition-colors shadow-2xs"
                            title="Upload Stamped Receiver POD"
                          >
                            <Upload className="h-3.5 w-3.5" />
                            <span>Upload POD</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
