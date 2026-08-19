import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  Fuel,
  MapPin,
  Phone,
  Plus,
  Route,
  Search,
  ShieldCheck,
  Truck,
  User,
  Users,
  Wrench
} from 'lucide-react';
import { useTransport } from '../../context/TransportContext';
import { formatDate, formatPKR } from '../../utils/formatters';

interface FleetManagementProps {
  onOpenAddTruck: () => void;
  onOpenTripDetail: (tripId: string) => void;
}

export const FleetManagement: React.FC<FleetManagementProps> = ({
  onOpenAddTruck,
  onOpenTripDetail,
}) => {
  const { trucks, drivers, trips } = useTransport();

  const [activeSubTab, setActiveSubTab] = useState<'trucks' | 'drivers'>('trucks');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const filteredTrucks = trucks.filter(trk => {
    const matchesSearch =
      trk.truckNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trk.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (trk.assignedDriverName && trk.assignedDriverName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = statusFilter === 'All' || trk.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredDrivers = drivers.filter(drv => {
    const matchesSearch =
      drv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drv.phone.includes(searchQuery) ||
      drv.cnic.includes(searchQuery);

    const matchesStatus = statusFilter === 'All' || drv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl flex items-center gap-2">
            <span>Fleet & Driver Directory (گاڑیاں اور ڈرائیور)</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
              {trucks.length} Trucks • {drivers.length} Drivers
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Fleet vehicle tracking, driver contact directory, vehicle fitness & trip histories
          </p>
        </div>

        <button
          onClick={onOpenAddTruck}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition-all self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add Truck / Driver</span>
        </button>
      </div>

      {/* Sub Tabs & Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        {/* Toggle subtabs */}
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
          <button
            onClick={() => {
              setActiveSubTab('trucks');
              setStatusFilter('All');
            }}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
              activeSubTab === 'trucks'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Truck className="h-3.5 w-3.5" />
            <span>Trucks ({trucks.length})</span>
          </button>
          <button
            onClick={() => {
              setActiveSubTab('drivers');
              setStatusFilter('All');
            }}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
              activeSubTab === 'drivers'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Drivers ({drivers.length})</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder={
              activeSubTab === 'trucks'
                ? 'Search Truck # (e.g. LEA-1234)...'
                : 'Search Driver Name, Phone, CNIC...'
            }
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* TRUCKS VIEW */}
      {activeSubTab === 'trucks' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTrucks.map(truck => {
            const currentTrip = trips.find(t => t.id === truck.currentTripId) || (truck.status === 'On Route' ? trips.find(t => t.truckNumber === truck.truckNumber && t.status === 'On Route') : null);
            const isHighlight = truck.truckNumber === 'LEA-1234';

            return (
              <div
                key={truck.id}
                className={`rounded-2xl border p-4 shadow-xs transition-all ${
                  isHighlight
                    ? 'border-emerald-400 bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/20 ring-1 ring-emerald-400/30'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                {/* Truck Registration & Status */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-xs font-black text-amber-400 tracking-wider">
                      {truck.truckNumber}
                    </span>
                    {isHighlight && (
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800">
                        Demo
                      </span>
                    )}
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      truck.status === 'On Route'
                        ? 'bg-blue-100 text-blue-800'
                        : truck.status === 'Available'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    ● {truck.status}
                  </span>
                </div>

                {/* Model & Type */}
                <div className="mt-3">
                  <h3 className="font-bold text-slate-900 text-sm">{truck.model}</h3>
                  <p className="text-xs text-slate-500">{truck.truckType} • Capacity: {truck.capacityTons} Tons</p>
                </div>

                {/* Driver */}
                <div className="mt-3 rounded-xl bg-slate-50 p-2.5 border border-slate-100 text-xs">
                  <div className="text-slate-500 text-[10px] font-bold uppercase">Assigned Ustad / Driver</div>
                  <div className="font-bold text-slate-800 mt-0.5">{truck.assignedDriverName || 'Unassigned'}</div>
                </div>

                {/* Current Trip Info if active */}
                {currentTrip && (
                  <div className="mt-3 rounded-xl bg-blue-50/80 p-2.5 border border-blue-200 text-xs space-y-1">
                    <div className="flex items-center justify-between font-bold text-blue-950">
                      <span>Active Route:</span>
                      <span className="text-[11px] text-blue-700">#{currentTrip.paperwork.biltyNumber}</span>
                    </div>
                    <div className="text-slate-700">
                      {currentTrip.pickupCity} → {currentTrip.destinationCity} ({currentTrip.customerName})
                    </div>
                    <button
                      onClick={() => onOpenTripDetail(currentTrip.id)}
                      className="text-[11px] font-bold text-emerald-700 hover:underline pt-0.5 block"
                    >
                      View Live Trip Details →
                    </button>
                  </div>
                )}

                {/* Compliance info */}
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[10px] text-slate-500">
                  <span>Fitness: {formatDate(truck.fitnessExpiry)}</span>
                  <span>Token Tax: {formatDate(truck.tokenTaxExpiry)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* DRIVERS VIEW */}
      {activeSubTab === 'drivers' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDrivers.map(driver => (
            <div
              key={driver.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs hover:border-slate-300 transition-all space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{driver.name}</h3>
                  <p className="text-xs text-slate-500">Exp: {driver.experienceYears} Years</p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    driver.status === 'On Trip'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {driver.status}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div className="flex justify-between">
                  <span>Mobile:</span>
                  <a
                    href={`tel:${driver.phone}`}
                    className="font-bold text-emerald-700 font-mono flex items-center gap-1 hover:underline"
                  >
                    <Phone className="h-3 w-3" />
                    {driver.phone}
                  </a>
                </div>
                <div className="flex justify-between">
                  <span>CNIC:</span>
                  <span className="font-mono text-slate-700">{driver.cnic}</span>
                </div>
                <div className="flex justify-between">
                  <span>License:</span>
                  <span className="font-mono text-slate-700">{driver.licenseNumber}</span>
                </div>
                {driver.assignedTruck && (
                  <div className="flex justify-between pt-1 border-t border-slate-200">
                    <span>Assigned Truck:</span>
                    <span className="font-bold font-mono text-slate-900 bg-slate-200 px-1.5 py-0.2 rounded">
                      {driver.assignedTruck}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
