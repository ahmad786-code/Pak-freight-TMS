import React, { useState } from 'react';
import { ArrowRight, Check, DollarSign, Fuel, MapPin, Package, Plus, Route, Truck, User, X } from 'lucide-react';
import { useTransport } from '../../context/TransportContext';
import { PAKISTANI_CITIES } from '../../data/initialData';
import { formatPKR } from '../../utils/formatters';

interface NewTripModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewTripModal: React.FC<NewTripModalProps> = ({ isOpen, onClose }) => {
  const { trucks, drivers, customers, addTrip } = useTransport();

  const [truckNumber, setTruckNumber] = useState('LEA-1234');
  const [driverId, setDriverId] = useState(drivers[0]?.id || 'drv-1');
  const [customerId, setCustomerId] = useState(customers[0]?.id || 'cust-1');
  const [pickupCity, setPickupCity] = useState('Karachi');
  const [destinationCity, setDestinationCity] = useState('Lahore');
  const [pickupLocation, setPickupLocation] = useState('Port Qasim Berth #4, Karachi');
  const [destinationLocation, setDestinationLocation] = useState('Sundar Industrial Estate, Lahore');
  const [cargoDescription, setCargoDescription] = useState('38 Tons Industrial Goods');
  const [cargoWeightTons, setCargoWeightTons] = useState(38);
  const [freightAmount, setFreightAmount] = useState(185000);
  const [advancePaid, setAdvancePaid] = useState(80000);
  const [remarks, setRemarks] = useState('Munshi recorded Bilty and advance at dispatch.');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const selectedDriver = drivers.find(d => d.id === driverId);
    const selectedCustomer = customers.find(c => c.id === customerId);
    const selectedTruck = trucks.find(t => t.truckNumber === truckNumber);

    addTrip({
      truckNumber,
      truckType: selectedTruck?.truckType || '22-Wheeler Trailer',
      driverId,
      driverName: selectedDriver?.name || 'Driver',
      driverPhone: selectedDriver?.phone || '0300-0000000',
      customerId,
      customerName: selectedCustomer?.name || 'Customer',
      customerPhone: selectedCustomer?.phone || '0321-0000000',
      pickupCity,
      destinationCity,
      pickupLocation,
      destinationLocation,
      cargoDescription,
      cargoWeightTons,
      freightAmount: Number(freightAmount),
      advancePaid: Number(advancePaid),
      status: 'On Route',
      remarks,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-4 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-5 py-4 text-white">
          <div>
            <h2 className="text-base font-bold sm:text-lg flex items-center gap-2">
              <Truck className="h-5 w-5 text-amber-400" />
              <span>Dispatch New Trip & Generate Bilty (نئی ٹرپ)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Munshi entry for truck loading, route freight, and advance recovery
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {/* Row 1: Vehicle & Driver Selection */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Select Truck (گاڑی نمبر) *
              </label>
              <select
                value={truckNumber}
                onChange={e => setTruckNumber(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              >
                {trucks.map(trk => (
                  <option key={trk.id} value={trk.truckNumber}>
                    {trk.truckNumber} — {trk.model} ({trk.status})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Assigned Driver (ڈرائیور) *
              </label>
              <select
                value={driverId}
                onChange={e => setDriverId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              >
                {drivers.map(drv => (
                  <option key={drv.id} value={drv.id}>
                    {drv.name} ({drv.phone})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Customer / Party */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Customer / Party (پارٹی کا نام) *
            </label>
            <select
              value={customerId}
              onChange={e => setCustomerId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            >
              {customers.map(cust => (
                <option key={cust.id} value={cust.id}>
                  {cust.name} ({cust.city}) — Pending: {formatPKR(cust.pendingBalance)}
                </option>
              ))}
            </select>
          </div>

          {/* Row 3: Pickup City & Destination City */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Pickup City (کہاں سے) *
              </label>
              <select
                value={pickupCity}
                onChange={e => setPickupCity(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-slate-900 focus:border-emerald-500 focus:bg-white"
              >
                {PAKISTANI_CITIES.map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Destination City (کہاں تک) *
              </label>
              <select
                value={destinationCity}
                onChange={e => setDestinationCity(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 text-slate-900 focus:border-emerald-500 focus:bg-white"
              >
                {PAKISTANI_CITIES.map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 4: Exact Addresses */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-medium text-slate-600 mb-1">
                Pickup Loading Point Address
              </label>
              <input
                type="text"
                value={pickupLocation}
                onChange={e => setPickupLocation(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900 focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 mb-1">
                Delivery Unloading Point Address
              </label>
              <input
                type="text"
                value={destinationLocation}
                onChange={e => setDestinationLocation(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900 focus:border-emerald-500 focus:bg-white"
              />
            </div>
          </div>

          {/* Row 5: Cargo Details */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">
                Cargo Description (مال کی تفصیل) *
              </label>
              <input
                type="text"
                value={cargoDescription}
                onChange={e => setCargoDescription(e.target.value)}
                placeholder="e.g. 38 Tons Edible Oil Drums / Cotton Yarn Bales"
                required
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900 focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Weight (Tons) *
              </label>
              <input
                type="number"
                value={cargoWeightTons}
                onChange={e => setCargoWeightTons(Number(e.target.value))}
                min={1}
                max={60}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 font-mono text-slate-900 focus:border-emerald-500 focus:bg-white"
              />
            </div>
          </div>

          {/* Row 6: Freight & Advance Recovery (PKR) */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 space-y-3">
            <h4 className="font-bold text-emerald-950 flex items-center gap-1.5">
              <DollarSign className="h-4 w-4 text-emerald-700" />
              <span>Freight Rate & Advance Wasooli (کرایہ اور پیشگی رقم)</span>
            </h4>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Total Freight (کل کرایہ PKR) *
                </label>
                <input
                  type="number"
                  value={freightAmount}
                  onChange={e => setFreightAmount(Number(e.target.value))}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 font-bold font-mono text-slate-900 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Advance Collected (پیشگی وصولی PKR)
                </label>
                <input
                  type="number"
                  value={advancePaid}
                  onChange={e => setAdvancePaid(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 font-bold font-mono text-emerald-700 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Pending Balance (باقیہ رقم)
                </label>
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-2.5 font-bold font-mono text-amber-900 text-sm">
                  {formatPKR(Math.max(0, freightAmount - advancePaid))}
                </div>
              </div>
            </div>
          </div>

          {/* Remarks */}
          <div>
            <label className="block font-medium text-slate-600 mb-1">
              Munshi Remarks / Loading Notes
            </label>
            <input
              type="text"
              value={remarks}
              onChange={e => setRemarks(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900 focus:border-emerald-500 focus:bg-white"
            />
          </div>

          {/* Submit Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition-colors"
            >
              <Check className="h-4 w-4" />
              <span>Issue Bilty & Dispatch Trip</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
