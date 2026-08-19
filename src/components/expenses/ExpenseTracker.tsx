import React, { useState } from 'react';
import {
  AlertCircle,
  Coins,
  DollarSign,
  Download,
  FileSpreadsheet,
  Filter,
  Fuel,
  Plus,
  Receipt,
  Search,
  Truck,
  Wrench
} from 'lucide-react';
import { useTransport } from '../../context/TransportContext';
import { ExpenseCategory } from '../../types';
import { formatDate, formatPKR } from '../../utils/formatters';

interface ExpenseTrackerProps {
  onOpenAddExpense: () => void;
  onOpenTripDetail: (tripId: string) => void;
}

export const ExpenseTracker: React.FC<ExpenseTrackerProps> = ({
  onOpenAddExpense,
  onOpenTripDetail,
}) => {
  const { trips } = useTransport();

  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Flatten all expenses
  const allExpenses = trips.flatMap(t =>
    (t.expenses || []).map(exp => ({
      ...exp,
      tripNumber: t.tripNumber,
      customerName: t.customerName,
      route: `${t.pickupCity} → ${t.destinationCity}`,
      biltyNumber: t.paperwork.biltyNumber,
    }))
  );

  const filteredExpenses = allExpenses.filter(exp => {
    const matchesCategory = categoryFilter === 'All' || exp.category === categoryFilter;
    const matchesSearch =
      exp.truckNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.paidBy.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.biltyNumber.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // Calculate totals by category
  const dieselTotal = allExpenses.filter(e => e.category === 'Fuel / Diesel').reduce((s, e) => s + e.amount, 0);
  const tollTotal = allExpenses.filter(e => e.category === 'Toll / Motorway').reduce((s, e) => s + e.amount, 0);
  const mazdooriTotal = allExpenses.filter(e => e.category === 'Loading / Mazdoori').reduce((s, e) => s + e.amount, 0);
  const maintenanceTotal = allExpenses.filter(e => e.category === 'Maintenance & Tires').reduce((s, e) => s + e.amount, 0);
  const driverTotal = allExpenses.filter(e => e.category === 'Driver Kharcha / Dasti').reduce((s, e) => s + e.amount, 0);
  const grandTotal = allExpenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl flex items-center gap-2">
            <span>Trip Expenses & Kharcha (ڈیزل اور اخراجات)</span>
            <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-800">
              {formatPKR(grandTotal)} Total Kharcha
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Fuel liters, M-Tag motorway tolls, weighbridge kanta slips, mazdoori & maintenance logging
          </p>
        </div>

        <button
          onClick={onOpenAddExpense}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition-all self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add Expense (خرچہ درج کریں)</span>
        </button>
      </div>

      {/* Category Expense KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Diesel / Fuel</span>
            <Fuel className="h-4 w-4 text-amber-600" />
          </div>
          <div className="text-lg font-extrabold text-slate-900 font-mono mt-1">
            {formatPKR(dieselTotal)}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            {grandTotal > 0 ? `${((dieselTotal / grandTotal) * 100).toFixed(0)}% of total` : '0%'}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Motorway Tolls</span>
            <Coins className="h-4 w-4 text-blue-600" />
          </div>
          <div className="text-lg font-extrabold text-slate-900 font-mono mt-1">
            {formatPKR(tollTotal)}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">M-2, M-5 & N-5 tolls</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Mazdoori & Kanta</span>
            <Receipt className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-lg font-extrabold text-slate-900 font-mono mt-1">
            {formatPKR(mazdooriTotal)}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Loading & Weighbridge</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Maintenance & Tyres</span>
            <Wrench className="h-4 w-4 text-purple-600" />
          </div>
          <div className="text-lg font-extrabold text-slate-900 font-mono mt-1">
            {formatPKR(maintenanceTotal)}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Workshop repairs</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Driver Dasti</span>
            <DollarSign className="h-4 w-4 text-rose-600" />
          </div>
          <div className="text-lg font-extrabold text-slate-900 font-mono mt-1">
            {formatPKR(driverTotal)}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Route daily allowance</div>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search Truck #, Receipt #, Description, Munshi..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {['All', 'Fuel / Diesel', 'Toll / Motorway', 'Loading / Mazdoori', 'Maintenance & Tires', 'Driver Kharcha / Dasti'].map(cat => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                categoryFilter === cat
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat === 'All' ? 'All Kharcha' : cat.split('/')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Expenses Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Truck & Bilty</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Description & Receipt</th>
                <th className="px-4 py-3">Paid Via</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Amount (PKR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredExpenses.map(exp => (
                <tr key={exp.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="font-bold font-mono text-slate-900">{exp.truckNumber}</div>
                    <div className="text-[10px] text-slate-500">#{exp.biltyNumber} ({exp.route})</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-800">
                      {exp.category}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-slate-800">{exp.description}</div>
                    {exp.receiptNumber && (
                      <div className="text-[10px] font-mono text-slate-500">
                        Slip #: {exp.receiptNumber}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">
                    <span className="rounded bg-slate-50 border border-slate-200 px-1.5 py-0.5 text-[10px]">
                      {exp.paidBy}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">
                    {formatDate(exp.date)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-bold text-rose-700">
                    {formatPKR(exp.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
