import React from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, ChevronRight, FileText, Phone, Sparkles, Truck, Wallet } from 'lucide-react';
import { useTransport } from '../context/TransportContext';
import { formatPKR } from '../utils/formatters';

interface ScenarioBannerProps {
  onOpenRecordPayment?: (tripId: string, customerId: string) => void;
  onOpenBiltyPreview?: (tripId: string) => void;
}

export const ScenarioBanner: React.FC<ScenarioBannerProps> = ({
  onOpenRecordPayment,
  onOpenBiltyPreview,
}) => {
  const { trips, setSelectedTripId, setActiveTab, activeScenarioHighlighted, setScenarioHighlighted } = useTransport();

  const highlightTrip = trips.find(t => t.truckNumber === 'LEA-1234') || trips[0];
  if (!highlightTrip || !activeScenarioHighlighted) return null;

  return (
    <div
      id="demo-scenario-card"
      className="mb-6 overflow-hidden rounded-2xl border border-emerald-300/80 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 text-white shadow-xl shadow-emerald-950/20"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-800/40 bg-emerald-900/40 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="flex h-6 items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/40">
            <Sparkles className="h-3.5 w-3.5" />
            Active Prospect Scenario
          </span>
          <span className="text-xs text-emerald-200/80 hidden sm:inline">
            Pakistani Transport Case Study: Manual Munshi to Automated Visibility
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-300 font-mono font-medium">Bilty #B-9421</span>
          <button
            id="dismiss-scenario-btn"
            onClick={() => setScenarioHighlighted(false)}
            className="text-xs text-slate-400 hover:text-white transition-colors ml-2"
          >
            ✕ Dismiss
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-center">
          {/* Main Info */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="flex items-center gap-1.5 rounded-lg bg-emerald-500/20 px-3 py-1 text-sm font-bold text-emerald-300 ring-1 ring-emerald-500/30">
                <Truck className="h-4 w-4" />
                Truck LEA-1234
              </span>
              <span className="rounded-md bg-blue-500/20 px-2.5 py-1 text-xs font-medium text-blue-300 ring-1 ring-blue-500/30">
                On Route (Near Sukkur)
              </span>
              <span className="text-xs text-slate-400">
                Driver: <strong className="text-slate-200">Ustad Rafiq Khan</strong> (0300-4821903)
              </span>
            </div>

            <div className="text-sm text-slate-200">
              <p className="font-medium text-white text-base">
                Customer: <span className="text-emerald-300 font-semibold">{highlightTrip.customerName}</span>
              </p>
              <p className="text-xs text-slate-300 mt-0.5 flex items-center gap-1">
                <span>{highlightTrip.pickupLocation}</span>
                <ArrowRight className="h-3 w-3 text-emerald-400 shrink-0" />
                <span>{highlightTrip.destinationLocation}</span>
              </p>
            </div>

            {/* Munshi Workflow Note */}
            <div className="rounded-lg bg-slate-800/80 border border-slate-700/60 p-2.5 text-xs text-slate-300">
              <strong className="text-emerald-400">Munshi Workflow:</strong> Munshi Aslam recorded Bilty #B-9421 and loaded 38 Tons Palm Oil drums. Loading advance collected via Cheque. Stamped POD will be collected upon arrival at Sundar Industrial Estate, Lahore.
            </div>
          </div>

          {/* Financials & Action Buttons */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-xl bg-slate-800/60 p-4 border border-slate-700/70">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-slate-900/80 p-2 border border-slate-800">
                <div className="text-[11px] text-slate-400 font-medium">Total Freight</div>
                <div className="text-xs sm:text-sm font-bold text-white mt-0.5 font-mono">
                  {formatPKR(highlightTrip.freightAmount)}
                </div>
              </div>
              <div className="rounded-lg bg-emerald-950/60 p-2 border border-emerald-800/40">
                <div className="text-[11px] text-emerald-400 font-medium">Recovered</div>
                <div className="text-xs sm:text-sm font-bold text-emerald-300 mt-0.5 font-mono">
                  {formatPKR(highlightTrip.advancePaid)}
                </div>
              </div>
              <div className="rounded-lg bg-amber-950/70 p-2 border border-amber-800/50">
                <div className="text-[11px] text-amber-400 font-medium">Pending Due</div>
                <div className="text-xs sm:text-sm font-bold text-amber-300 mt-0.5 font-mono">
                  {formatPKR(highlightTrip.pendingRecovery)}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                id="view-scenario-trip-btn"
                onClick={() => {
                  setSelectedTripId(highlightTrip.id);
                  setActiveTab('trips');
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white shadow hover:bg-emerald-500 transition-colors"
              >
                <span>View Full Trip Detail</span>
                <ChevronRight className="h-4 w-4" />
              </button>

              <button
                id="scenario-record-payment-btn"
                onClick={() => {
                  if (onOpenRecordPayment) {
                    onOpenRecordPayment(highlightTrip.id, highlightTrip.customerId);
                  } else {
                    setActiveTab('recovery');
                  }
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-600/90 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-500 transition-colors"
                title="Record remaining Rs. 105,000 recovery"
              >
                <Wallet className="h-3.5 w-3.5" />
                <span>Recover Rs. 105k</span>
              </button>

              <button
                id="scenario-view-bilty-btn"
                onClick={() => {
                  if (onOpenBiltyPreview) {
                    onOpenBiltyPreview(highlightTrip.id);
                  } else {
                    setActiveTab('paperwork');
                  }
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-600 hover:text-white transition-colors"
                title="View Munshi Bilty Document"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Bilty B-9421</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
