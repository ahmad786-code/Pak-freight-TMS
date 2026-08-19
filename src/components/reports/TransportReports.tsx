import React, { useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  DollarSign,
  Download,
  FileSpreadsheet,
  FileText,
  Fuel,
  Printer,
  TrendingUp,
  Truck,
  Users
} from 'lucide-react';
import { useTransport } from '../../context/TransportContext';
import { formatDate, formatPKR, formatPKRCompact } from '../../utils/formatters';

export const TransportReports: React.FC<{ onOpenTripDetail: (tripId: string) => void }> = ({
  onOpenTripDetail,
}) => {
  const { trips, metrics, customers } = useTransport();

  const [dateRange, setDateRange] = useState('This Month');

  // Profitability calculations per trip
  const tripReports = trips.map(t => {
    const totalExp = (t.expenses || []).reduce((s, e) => s + e.amount, 0);
    const netProfit = t.freightAmount - totalExp;
    const margin = t.freightAmount > 0 ? (netProfit / t.freightAmount) * 100 : 0;
    return {
      ...t,
      totalExp,
      netProfit,
      margin,
    };
  });

  const totalRevenue = tripReports.reduce((s, t) => s + t.freightAmount, 0);
  const totalExpenses = tripReports.reduce((s, t) => s + t.totalExp, 0);
  const totalNetProfit = totalRevenue - totalExpenses;
  const overallMargin = totalRevenue > 0 ? (totalNetProfit / totalRevenue) * 100 : 0;

  // Route breakdown
  const routeStats: Record<string, { trips: number; revenue: number; profit: number }> = {};
  tripReports.forEach(t => {
    const routeKey = `${t.pickupCity} → ${t.destinationCity}`;
    if (!routeStats[routeKey]) {
      routeStats[routeKey] = { trips: 0, revenue: 0, profit: 0 };
    }
    routeStats[routeKey].trips += 1;
    routeStats[routeKey].revenue += t.freightAmount;
    routeStats[routeKey].profit += t.netProfit;
  });

  const handleExportCSV = () => {
    const headers = ['Trip Number', 'Truck', 'Customer', 'Route', 'Freight (PKR)', 'Expenses (PKR)', 'Net Profit (PKR)', 'Margin %', 'Status'];
    const rows = tripReports.map(t => [
      t.tripNumber,
      t.truckNumber,
      `"${t.customerName}"`,
      `"${t.pickupCity} to ${t.destinationCity}"`,
      t.freightAmount,
      t.totalExp,
      t.netProfit,
      `${t.margin.toFixed(1)}%`,
      t.status,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Pak_Freight_Trip_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl flex items-center gap-2">
            <span>Transport Financial & Profitability Reports</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Owner executive summary: Freight revenue, diesel kharcha margins, and route performance
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 transition-colors"
          >
            <Download className="h-4 w-4 text-emerald-600" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-slate-800 transition-colors"
          >
            <Printer className="h-4 w-4 text-amber-400" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Financial P&L Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Total Freight Revenue
          </span>
          <div className="text-xl font-extrabold text-slate-900 font-mono mt-1">
            {formatPKR(totalRevenue)}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">{trips.length} Total Trips Invoiced</div>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-rose-800 uppercase tracking-wider">
            Total Operational Costs
          </span>
          <div className="text-xl font-extrabold text-rose-900 font-mono mt-1">
            {formatPKR(totalExpenses)}
          </div>
          <div className="text-[10px] text-rose-700 mt-1">Diesel, Tolls, Mazdoori, Tires</div>
        </div>

        <div className="rounded-2xl border border-emerald-300 bg-emerald-50/70 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-emerald-900 uppercase tracking-wider">
            Net Transporter Profit
          </span>
          <div className="text-xl font-extrabold text-emerald-950 font-mono mt-1">
            {formatPKR(totalNetProfit)}
          </div>
          <div className="text-[10px] text-emerald-800 font-bold mt-1">
            {overallMargin.toFixed(1)}% Overall Profit Margin
          </div>
        </div>

        <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider">
            Recovery Outstanding
          </span>
          <div className="text-xl font-extrabold text-amber-950 font-mono mt-1">
            {formatPKR(metrics.totalPendingRecovery)}
          </div>
          <div className="text-[10px] text-amber-800 mt-1">Pending customer collections</div>
        </div>
      </div>

      {/* Route-Wise Performance Grid */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-emerald-600" />
          <span>Pakistani National Corridor Route Performance</span>
        </h3>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(routeStats).map(([route, stats]) => (
            <div key={route} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2">
              <div className="flex items-center justify-between font-bold text-slate-900 text-xs">
                <span>{route}</span>
                <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px]">
                  {stats.trips} Trips
                </span>
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>Revenue:</span>
                <span className="font-mono font-bold">{formatPKR(stats.revenue)}</span>
              </div>
              <div className="flex justify-between text-xs text-emerald-800 border-t border-slate-200 pt-1 font-bold">
                <span>Net Profit:</span>
                <span className="font-mono">{formatPKR(stats.profit)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trip Profitability Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Trip-by-Trip Profit & Loss Breakdown
          </h3>
          <span className="text-xs text-slate-500 font-medium">{tripReports.length} records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-100/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Trip / Bilty</th>
                <th className="px-4 py-3">Truck & Route</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3 text-right">Freight (PKR)</th>
                <th className="px-4 py-3 text-right">Expenses (PKR)</th>
                <th className="px-4 py-3 text-right">Net Profit</th>
                <th className="px-4 py-3 text-center">Margin</th>
                <th className="px-4 py-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tripReports.map(trip => {
                const isHighlight = trip.truckNumber === 'LEA-1234';

                return (
                  <tr
                    key={trip.id}
                    className={`hover:bg-slate-50 transition-colors ${
                      isHighlight ? 'bg-emerald-50/40 font-medium' : ''
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-slate-900 font-mono">
                        #{trip.paperwork.biltyNumber}
                      </div>
                      <div className="text-[10px] text-slate-500">{trip.tripNumber}</div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-bold font-mono text-slate-800">{trip.truckNumber}</div>
                      <div className="text-[11px] text-slate-600">
                        {trip.pickupCity} → {trip.destinationCity}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 font-medium text-slate-800">
                      {trip.customerName}
                    </td>

                    <td className="px-4 py-3.5 text-right font-mono font-bold text-slate-900">
                      {formatPKR(trip.freightAmount)}
                    </td>

                    <td className="px-4 py-3.5 text-right font-mono text-rose-700 font-semibold">
                      {formatPKR(trip.totalExp)}
                    </td>

                    <td className="px-4 py-3.5 text-right font-mono font-bold text-emerald-800">
                      {formatPKR(trip.netProfit)}
                    </td>

                    <td className="px-4 py-3.5 text-center">
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        {trip.margin.toFixed(0)}%
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-center">
                      <button
                        onClick={() => onOpenTripDetail(trip.id)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs"
                      >
                        View Trip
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
  );
};
