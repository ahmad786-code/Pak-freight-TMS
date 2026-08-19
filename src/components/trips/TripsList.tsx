import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  FileCheck2,
  FileText,
  Filter,
  Fuel,
  MapPin,
  Phone,
  Plus,
  Receipt,
  Route,
  Search,
  Sparkles,
  Truck,
  Wallet
} from 'lucide-react';
import { useTransport } from '../../context/TransportContext';
import { formatDate, formatPKR } from '../../utils/formatters';

interface TripsListProps {
  onOpenNewTrip: () => void;
  onOpenTripDetail: (tripId: string) => void;
  onOpenRecordPayment: (tripId: string, customerId: string) => void;
  onOpenBiltyPreview: (tripId: string) => void;
}

export const TripsList: React.FC<TripsListProps> = ({
  onOpenNewTrip,
  onOpenTripDetail,
  onOpenRecordPayment,
  onOpenBiltyPreview,
}) => {
  const { trips } = useTransport();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'On Route' | 'Delivered' | 'Pending'>('All');
  const [cityFilter, setCityFilter] = useState<string>('All');

  const filteredTrips = trips.filter(trip => {
    const matchesSearch =
      trip.truckNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.driverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.paperwork.biltyNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.pickupCity.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.destinationCity.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'All' || trip.status === statusFilter;
    const matchesCity =
      cityFilter === 'All' ||
      trip.pickupCity === cityFilter ||
      trip.destinationCity === cityFilter;

    return matchesSearch && matchesStatus && matchesCity;
  });

  return (
    <div className="space-y-5">
      {/* Module Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl flex items-center gap-2">
            <span>Trips & Route Management</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
              {trips.length} Total
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage live routes, driver dispatches, bilty documents, and trip financials
          </p>
        </div>

        <button
          id="trips-create-new-btn"
          onClick={onOpenNewTrip}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition-all self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Dispatch New Trip / Bilty (نئی ٹرپ)</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="trip-search-input"
            type="text"
            placeholder="Search Truck # (e.g. LEA-1234), Bilty #, Driver, Party..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
        </div>

        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', 'On Route', 'Delivered', 'Pending'] as const).map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                statusFilter === st
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'All' ? 'All Trips' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Trips Table / Cards */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Truck & Driver</th>
                <th className="px-4 py-3">Customer (Party)</th>
                <th className="px-4 py-3">Route & Distance</th>
                <th className="px-4 py-3">Bilty # / Date</th>
                <th className="px-4 py-3 text-right">Freight & Recovery</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTrips.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    No trips match your search criteria.
                  </td>
                </tr>
              ) : (
                filteredTrips.map(trip => {
                  const isHighlight = trip.truckNumber === 'LEA-1234';
                  return (
                    <tr
                      key={trip.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isHighlight ? 'bg-emerald-50/40 font-medium' : ''
                      }`}
                    >
                      {/* Truck & Driver */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-xs font-bold text-amber-400">
                            {trip.truckNumber}
                          </span>
                          {isHighlight && (
                            <span className="flex h-2 w-2 rounded-full bg-emerald-500" title="Demo Scenario" />
                          )}
                        </div>
                        <div className="mt-1 text-[11px] text-slate-700 font-semibold">
                          {trip.driverName}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {trip.driverPhone}
                        </div>
                      </td>

                      {/* Customer */}
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900">{trip.customerName}</div>
                        <div className="text-[11px] text-slate-500 truncate max-w-[180px]">
                          {trip.cargoDescription}
                        </div>
                      </td>

                      {/* Route */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                          <span>{trip.pickupCity}</span>
                          <ArrowRight className="h-3 w-3 text-slate-400" />
                          <span>{trip.destinationCity}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          {trip.routeDistanceKm ? `${trip.routeDistanceKm} km` : 'National Highway'}
                        </div>
                      </td>

                      {/* Bilty & Date */}
                      <td className="px-4 py-3.5">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-800">
                          #{trip.paperwork.biltyNumber}
                        </span>
                        <div className="text-[10px] text-slate-500 mt-1">
                          {formatDate(trip.tripDate)}
                        </div>
                      </td>

                      {/* Freight & Recovery */}
                      <td className="px-4 py-3.5 text-right">
                        <div className="font-bold font-mono text-slate-900">
                          {formatPKR(trip.freightAmount)}
                        </div>
                        <div className="text-[10px] text-emerald-700 font-medium">
                          Paid: {formatPKR(trip.advancePaid)}
                        </div>
                        {trip.pendingRecovery > 0 ? (
                          <div className="text-[10px] text-amber-700 font-bold">
                            Due: {formatPKR(trip.pendingRecovery)}
                          </div>
                        ) : (
                          <div className="text-[10px] text-emerald-600 font-bold">
                            ✓ Cleared
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            trip.status === 'On Route'
                              ? 'bg-blue-100 text-blue-800'
                              : trip.status === 'Delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {trip.status === 'On Route' && (
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
                          )}
                          {trip.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            id={`view-trip-${trip.id}-btn`}
                            onClick={() => onOpenTripDetail(trip.id)}
                            className="rounded-lg bg-slate-100 p-1.5 text-slate-700 hover:bg-slate-200 transition-colors"
                            title="View Full Trip Detail"
                          >
                            <Eye className="h-4 w-4" />
                          </button>

                          <button
                            onClick={() => onOpenBiltyPreview(trip.id)}
                            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 transition-colors"
                            title="View / Print Bilty Document"
                          >
                            <FileText className="h-4 w-4" />
                          </button>

                          {trip.pendingRecovery > 0 && (
                            <button
                              onClick={() => onOpenRecordPayment(trip.id, trip.customerId)}
                              className="rounded-lg bg-amber-600 p-1.5 text-white hover:bg-amber-700 transition-colors"
                              title="Record Recovery Payment"
                            >
                              <Wallet className="h-4 w-4" />
                            </button>
                          )}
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
