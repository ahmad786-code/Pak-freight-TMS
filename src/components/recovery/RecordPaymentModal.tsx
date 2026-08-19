import React, { useEffect, useState } from 'react';
import { Check, DollarSign, Receipt, Sparkles, User, Wallet, X } from 'lucide-react';
import { useTransport } from '../../context/TransportContext';
import { formatPKR } from '../../utils/formatters';

interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTripId?: string;
  defaultCustomerId?: string;
}

export const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({
  isOpen,
  onClose,
  defaultTripId,
  defaultCustomerId,
}) => {
  const { customers, trips, recordPayment, activeRole } = useTransport();

  const [customerId, setCustomerId] = useState<string>(defaultCustomerId || customers[0]?.id || 'cust-1');
  const [tripId, setTripId] = useState<string>(defaultTripId || '');
  const [amountPaid, setAmountPaid] = useState<number>(105000);
  const [paymentMode, setPaymentMode] = useState<'Bank Transfer' | 'Cash (Munshi)' | 'Cross Cheque' | 'Online JazzCash/Easypaisa'>('Bank Transfer');
  const [referenceNo, setReferenceNo] = useState(`REC-${Math.floor(10000 + Math.random() * 90000)}`);
  const [collectedByMunshi, setCollectedByMunshi] = useState(activeRole === 'munshi' ? 'Munshi Aslam' : 'Munshi Tariq');
  const [notes, setNotes] = useState('Balance payment collected against stamped bilty receiving.');

  useEffect(() => {
    if (defaultCustomerId) {
      setCustomerId(defaultCustomerId);
      const cust = customers.find(c => c.id === defaultCustomerId);
      if (cust && cust.pendingBalance > 0) {
        setAmountPaid(cust.pendingBalance);
      }
    }
    if (defaultTripId) {
      setTripId(defaultTripId);
      const targetTrip = trips.find(t => t.id === defaultTripId);
      if (targetTrip) {
        setCustomerId(targetTrip.customerId);
        setAmountPaid(targetTrip.pendingRecovery);
      }
    }
  }, [defaultCustomerId, defaultTripId, customers, trips]);

  if (!isOpen) return null;

  const selectedCustomer = customers.find(c => c.id === customerId);
  const customerTrips = trips.filter(t => t.customerId === customerId && t.pendingRecovery > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    recordPayment({
      tripId: tripId || undefined,
      customerId,
      amountPaid: Number(amountPaid),
      paymentMode,
      referenceNo,
      collectedByMunshi,
      notes,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-4 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-5 py-4 text-white">
          <div>
            <h3 className="font-bold text-base sm:text-lg flex items-center gap-2">
              <Wallet className="h-5 w-5 text-amber-400" />
              <span>Record Freight Recovery Payment (رقم وصول کریں)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Instant balance clearance for customer ledger and trip recovery
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {/* Select Customer */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Customer / Party Name *
            </label>
            <select
              value={customerId}
              onChange={e => {
                setCustomerId(e.target.value);
                const cust = customers.find(c => c.id === e.target.value);
                if (cust) setAmountPaid(cust.pendingBalance);
              }}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 focus:border-emerald-500 focus:bg-white"
            >
              {customers.map(cust => (
                <option key={cust.id} value={cust.id}>
                  {cust.name} ({cust.city}) — Pending: {formatPKR(cust.pendingBalance)}
                </option>
              ))}
            </select>
          </div>

          {/* Optional: Apply to specific Trip */}
          <div>
            <label className="block font-medium text-slate-600 mb-1">
              Link to Trip / Bilty (Optional)
            </label>
            <select
              value={tripId}
              onChange={e => {
                setTripId(e.target.value);
                const tr = trips.find(t => t.id === e.target.value);
                if (tr) setAmountPaid(tr.pendingRecovery);
              }}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900 focus:border-emerald-500 focus:bg-white"
            >
              <option value="">Apply to Overall Party Balance</option>
              {customerTrips.map(tr => (
                <option key={tr.id} value={tr.id}>
                  Truck {tr.truckNumber} (Bilty #{tr.paperwork.biltyNumber}) — Pending: {formatPKR(tr.pendingRecovery)}
                </option>
              ))}
            </select>
          </div>

          {/* Amount Paid */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Amount Recovered / Paid (PKR رقم وصول شدہ) *
            </label>
            <input
              type="number"
              value={amountPaid}
              onChange={e => setAmountPaid(Number(e.target.value))}
              required
              min={1}
              className="w-full rounded-xl border border-slate-300 bg-white p-3 text-base font-black font-mono text-emerald-800 focus:border-emerald-500 focus:outline-none"
            />
            {selectedCustomer && (
              <p className="text-[11px] text-slate-500 mt-1">
                Current Pending Balance: <strong>{formatPKR(selectedCustomer.pendingBalance)}</strong>
              </p>
            )}
          </div>

          {/* Payment Mode & Ref */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Payment Mode *
              </label>
              <select
                value={paymentMode}
                onChange={e => setPaymentMode(e.target.value as any)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900 focus:border-emerald-500 focus:bg-white"
              >
                <option value="Bank Transfer">Bank Transfer (IBFT)</option>
                <option value="Cash (Munshi)">Cash via Munshi</option>
                <option value="Cross Cheque">Cross Cheque</option>
                <option value="Online JazzCash/Easypaisa">Online JazzCash / Easypaisa</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Receipt / Cheque # / Ref *
              </label>
              <input
                type="text"
                value={referenceNo}
                onChange={e => setReferenceNo(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 font-mono text-slate-900 focus:border-emerald-500 focus:bg-white"
              />
            </div>
          </div>

          {/* Munshi In-charge */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Collected / Verified By *
            </label>
            <input
              type="text"
              value={collectedByMunshi}
              onChange={e => setCollectedByMunshi(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900 focus:border-emerald-500 focus:bg-white"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block font-medium text-slate-600 mb-1">
              Recovery Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900 focus:border-emerald-500 focus:bg-white"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition-colors"
            >
              <Check className="h-4 w-4" />
              <span>Confirm & Record Recovery</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
