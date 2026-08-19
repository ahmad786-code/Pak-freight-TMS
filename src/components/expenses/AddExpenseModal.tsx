import React, { useEffect, useState } from 'react';
import { Calculator, Check, Fuel, Receipt, X } from 'lucide-react';
import { useTransport } from '../../context/TransportContext';
import { ExpenseCategory } from '../../types';
import { formatPKR } from '../../utils/formatters';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTripId?: string;
}

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({ isOpen, onClose, defaultTripId }) => {
  const { trips, trucks, addExpense } = useTransport();

  const [tripId, setTripId] = useState<string>(defaultTripId || trips[0]?.id || '');
  const [truckNumber, setTruckNumber] = useState<string>('LEA-1234');
  const [category, setCategory] = useState<ExpenseCategory>('Fuel / Diesel');
  const [amount, setAmount] = useState<number>(62000);
  const [description, setDescription] = useState('220 Liters Diesel at PSO Outlet');
  const [litersDiesel, setLitersDiesel] = useState<number>(220);
  const [dieselRate, setDieselRate] = useState<number>(281.8);
  const [receiptNumber, setReceiptNumber] = useState(`PSO-${Math.floor(10000 + Math.random() * 90000)}`);
  const [paidBy, setPaidBy] = useState<'Munshi Cash' | 'Company Bank' | 'Driver Cash'>('Company Bank');

  useEffect(() => {
    if (defaultTripId) {
      setTripId(defaultTripId);
      const tr = trips.find(t => t.id === defaultTripId);
      if (tr) setTruckNumber(tr.truckNumber);
    }
  }, [defaultTripId, trips]);

  // Auto-calculate diesel amount
  useEffect(() => {
    if (category === 'Fuel / Diesel' && litersDiesel && dieselRate) {
      setAmount(Math.round(litersDiesel * dieselRate));
    }
  }, [category, litersDiesel, dieselRate]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addExpense({
      tripId: tripId || undefined,
      truckNumber,
      category,
      amount: Number(amount),
      date: new Date().toISOString().split('T')[0],
      description,
      litersDiesel: category === 'Fuel / Diesel' ? Number(litersDiesel) : undefined,
      dieselRatePerLiter: category === 'Fuel / Diesel' ? Number(dieselRate) : undefined,
      receiptNumber,
      paidBy,
      receiptAttached: true,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-4 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-5 py-4 text-white">
          <div>
            <h3 className="font-bold text-base flex items-center gap-2">
              <Fuel className="h-5 w-5 text-amber-400" />
              <span>Log Trip Expense / Kharcha (خرچہ درج کریں)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Diesel pump slips, motorway tolls, kanta parchi, and driver pocket cash
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {/* Link to Trip */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Select Trip / Truck *
            </label>
            <select
              value={tripId}
              onChange={e => {
                setTripId(e.target.value);
                const tr = trips.find(t => t.id === e.target.value);
                if (tr) setTruckNumber(tr.truckNumber);
              }}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 focus:border-emerald-500 focus:bg-white"
            >
              {trips.map(tr => (
                <option key={tr.id} value={tr.id}>
                  Truck {tr.truckNumber} (Bilty #{tr.paperwork.biltyNumber}) — {tr.pickupCity} to {tr.destinationCity}
                </option>
              ))}
            </select>
          </div>

          {/* Category */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Expense Category (خرچہ کی قسم) *
            </label>
            <select
              value={category}
              onChange={e => {
                const cat = e.target.value as ExpenseCategory;
                setCategory(cat);
                if (cat === 'Fuel / Diesel') {
                  setDescription('220 Liters Diesel at PSO Outlet');
                } else if (cat === 'Toll / Motorway') {
                  setDescription('M-5 & M-2 Motorway Tolls');
                  setAmount(8500);
                } else if (cat === 'Kanta / Weighbridge') {
                  setDescription('Port Qasim Weighbridge Slip');
                  setAmount(1200);
                } else if (cat === 'Loading / Mazdoori') {
                  setDescription('Loading Mazdoori Parchi');
                  setAmount(4500);
                } else if (cat === 'Driver Kharcha / Dasti') {
                  setDescription('Driver Route Daily Allowance');
                  setAmount(5000);
                }
              }}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-slate-900 focus:border-emerald-500 focus:bg-white"
            >
              <option value="Fuel / Diesel">Fuel / Diesel (ڈیزل)</option>
              <option value="Toll / Motorway">Toll / Motorway (موٹر وے ٹول)</option>
              <option value="Kanta / Weighbridge">Kanta / Weighbridge (کانٹا پرچی)</option>
              <option value="Loading / Mazdoori">Loading / Mazdoori (مزدوری اور منشیانہ)</option>
              <option value="Maintenance & Tires">Maintenance & Tires (مرمت اور ٹائر)</option>
              <option value="Driver Kharcha / Dasti">Driver Kharcha / Dasti (ڈرائیور دستی خرچہ)</option>
              <option value="Challan & Misc">Challan & Misc (چالان اور متفرق)</option>
            </select>
          </div>

          {/* Diesel Specific calculator */}
          {category === 'Fuel / Diesel' && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-amber-950 font-bold">
                <span className="flex items-center gap-1">
                  <Calculator className="h-4 w-4 text-amber-700" />
                  <span>Diesel Liter Calculation</span>
                </span>
                <span className="text-[11px] text-amber-800">
                  Total: {formatPKR(Math.round(litersDiesel * dieselRate))}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Liters (لیٹر)</label>
                  <input
                    type="number"
                    value={litersDiesel}
                    onChange={e => setLitersDiesel(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 bg-white p-2 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Rate / Liter (PKR)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={dieselRate}
                    onChange={e => setDieselRate(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 bg-white p-2 font-mono font-bold"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Amount */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Expense Amount (PKR رقم) *
            </label>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(Number(e.target.value))}
              required
              className="w-full rounded-xl border border-slate-300 bg-white p-2.5 font-mono text-base font-bold text-rose-700 focus:border-emerald-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block font-medium text-slate-700 mb-1">
              Description / Location
            </label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900 focus:border-emerald-500 focus:bg-white"
            />
          </div>

          {/* Paid Via & Slip # */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Paid Via</label>
              <select
                value={paidBy}
                onChange={e => setPaidBy(e.target.value as any)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900 focus:border-emerald-500 focus:bg-white"
              >
                <option value="Company Bank">Company Bank (PSO Fleet Card/Online)</option>
                <option value="Munshi Cash">Munshi Cash Parchi</option>
                <option value="Driver Cash">Driver Dasti Cash</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Receipt / Slip #</label>
              <input
                type="text"
                value={receiptNumber}
                onChange={e => setReceiptNumber(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 font-mono text-slate-900 focus:border-emerald-500 focus:bg-white"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-emerald-600 px-5 py-2 font-bold text-white shadow-xs hover:bg-emerald-700">
              Save Expense
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
