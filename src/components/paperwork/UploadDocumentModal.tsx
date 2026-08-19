import React, { useState } from 'react';
import { Camera, CheckCircle2, FileCheck2, FileText, Image as ImageIcon, Sparkles, Upload, X } from 'lucide-react';
import { useTransport } from '../../context/TransportContext';

interface UploadDocumentModalProps {
  tripId: string | null;
  onClose: () => void;
}

export const UploadDocumentModal: React.FC<UploadDocumentModalProps> = ({ tripId, onClose }) => {
  const { trips, updatePaperworkStatus } = useTransport();
  const [docType, setDocType] = useState<'POD' | 'Kanta' | 'TollReceipt'>('POD');
  const [remarks, setRemarks] = useState('Collected from driver. Receiver official stamp and signature verified.');
  const [isUploaded, setIsUploaded] = useState(false);

  if (!tripId) return null;
  const trip = trips.find(t => t.id === tripId);
  if (!trip) return null;

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updatePaperworkStatus(trip.id, 'Received & Verified', true, remarks);
    setIsUploaded(true);
    setTimeout(() => {
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-4 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-5 py-4 text-white">
          <div>
            <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
              <Upload className="h-4 w-4 text-emerald-400" />
              <span>Upload Bilty Paperwork / Stamped POD</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Truck {trip.truckNumber} • Bilty #{trip.paperwork.biltyNumber}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isUploaded ? (
          <div className="p-8 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h4 className="font-bold text-slate-900 text-base">
              Paperwork Uploaded & Verified!
            </h4>
            <p className="text-xs text-slate-500">
              Document status marked as "Received & Verified". Recovery can now be cleared.
            </p>
          </div>
        ) : (
          <form onSubmit={handleUploadSubmit} className="p-5 space-y-4 text-xs">
            {/* Document Type Selector */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Document Type (دستاویز کی قسم)
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setDocType('POD')}
                  className={`rounded-xl border p-2 text-center transition-all ${
                    docType === 'POD'
                      ? 'border-emerald-600 bg-emerald-50 font-bold text-emerald-900 ring-1 ring-emerald-600'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  Receiver POD Stamp
                </button>
                <button
                  type="button"
                  onClick={() => setDocType('Kanta')}
                  className={`rounded-xl border p-2 text-center transition-all ${
                    docType === 'Kanta'
                      ? 'border-emerald-600 bg-emerald-50 font-bold text-emerald-900 ring-1 ring-emerald-600'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  Kanta Parchi
                </button>
                <button
                  type="button"
                  onClick={() => setDocType('TollReceipt')}
                  className={`rounded-xl border p-2 text-center transition-all ${
                    docType === 'TollReceipt'
                      ? 'border-emerald-600 bg-emerald-50 font-bold text-emerald-900 ring-1 ring-emerald-600'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  Toll Receipt
                </button>
              </div>
            </div>

            {/* Simulated Scan Dropzone */}
            <div className="rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/40 p-6 text-center space-y-2">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <Camera className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold text-slate-800">
                  Click to Take Photo or Upload Scanned Copy
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Munshi mobile camera snap or Adda scanner copy (JPEG, PNG, PDF)
                </p>
              </div>
              <div className="pt-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-emerald-700 shadow-2xs border border-emerald-200">
                  <Sparkles className="h-3 w-3" /> Sample Stamped Document Ready
                </span>
              </div>
            </div>

            {/* Remarks */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Verification Remarks (منشی ریمارکس)
              </label>
              <textarea
                rows={2}
                value={remarks}
                onChange={e => setRemarks(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>

            {/* Submit */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white shadow-xs hover:bg-emerald-700"
              >
                <FileCheck2 className="h-4 w-4" />
                <span>Verify & Save Document</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
