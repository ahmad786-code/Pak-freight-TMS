import React, { useState } from 'react';
import { Check, Truck, User, X } from 'lucide-react';
import { useTransport } from '../../context/TransportContext';

interface AddTruckDriverModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddTruckDriverModal: React.FC<AddTruckDriverModalProps> = ({ isOpen, onClose }) => {
  const { addTruck, addDriver, drivers } = useTransport();
  const [tab, setTab] = useState<'truck' | 'driver'>('truck');

  // Truck State
  const [truckNumber, setTruckNumber] = useState('');
  const [model, setModel] = useState('Hino 500 Prime Mover (2022)');
  const [truckType, setTruckType] = useState<any>('22-Wheeler Trailer');
  const [capacityTons, setCapacityTons] = useState(40);
  const [assignedDriverId, setAssignedDriverId] = useState('');

  // Driver State
  const [driverName, setDriverName] = useState('');
  const [driverPhone, setDriverPhone] = useState('0300-');
  const [cnic, setCnic] = useState('35201-');
  const [licenseNumber, setLicenseNumber] = useState('LHR-HTV-');
  const [experienceYears, setExperienceYears] = useState(8);

  if (!isOpen) return null;

  const handleTruckSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const drv = drivers.find(d => d.id === assignedDriverId);
    addTruck({
      truckNumber: truckNumber.toUpperCase(),
      model,
      truckType,
      capacityTons: Number(capacityTons),
      status: 'Available',
      assignedDriverId: drv?.id,
      assignedDriverName: drv?.name,
      fitnessExpiry: '2027-01-01',
      tokenTaxExpiry: '2026-12-31',
    });
    onClose();
  };

  const handleDriverSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addDriver({
      name: driverName,
      phone: driverPhone,
      cnic,
      licenseNumber,
      status: 'Available',
      experienceYears: Number(experienceYears),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-4 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header with Switcher */}
        <div className="border-b border-slate-200 bg-slate-900 px-5 py-4 text-white">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base flex items-center gap-2">
              {tab === 'truck' ? <Truck className="h-5 w-5 text-amber-400" /> : <User className="h-5 w-5 text-blue-400" />}
              <span>{tab === 'truck' ? 'Add New Truck to Fleet' : 'Register New Driver'}</span>
            </h3>
            <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-3 flex rounded-xl bg-slate-800 p-1 text-xs">
            <button
              type="button"
              onClick={() => setTab('truck')}
              className={`flex-1 rounded-lg py-1.5 font-bold transition-colors ${
                tab === 'truck' ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-white'
              }`}
            >
              + New Vehicle (گاڑی)
            </button>
            <button
              type="button"
              onClick={() => setTab('driver')}
              className={`flex-1 rounded-lg py-1.5 font-bold transition-colors ${
                tab === 'driver' ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-white'
              }`}
            >
              + New Driver (استاد / ڈرائیور)
            </button>
          </div>
        </div>

        {tab === 'truck' ? (
          <form onSubmit={handleTruckSubmit} className="p-5 space-y-4 text-xs flex-1 overflow-y-auto">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Truck Registration # (e.g. FDN-9988) *</label>
              <input
                type="text"
                placeholder="e.g. LEA-1234 or KHI-8921"
                value={truckNumber}
                onChange={e => setTruckNumber(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-mono font-bold text-slate-900 focus:border-emerald-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Make / Model *</label>
              <input
                type="text"
                value={model}
                onChange={e => setModel(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900 focus:border-emerald-500 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Vehicle Type *</label>
                <select
                  value={truckType}
                  onChange={e => setTruckType(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900 focus:border-emerald-500 focus:bg-white"
                >
                  <option value="22-Wheeler Trailer">22-Wheeler Trailer</option>
                  <option value="10-Wheeler">10-Wheeler</option>
                  <option value="6-Wheeler Flatbed">6-Wheeler Flatbed</option>
                  <option value="Mazda / Shehzore">Mazda / Shehzore</option>
                  <option value="Bowser (Oil Tanker)">Bowser (Oil Tanker)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Capacity (Tons) *</label>
                <input
                  type="number"
                  value={capacityTons}
                  onChange={e => setCapacityTons(Number(e.target.value))}
                  min={1}
                  max={60}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 font-mono text-slate-900 focus:border-emerald-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Assign Default Driver</label>
              <select
                value={assignedDriverId}
                onChange={e => setAssignedDriverId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-900 focus:border-emerald-500 focus:bg-white"
              >
                <option value="">-- Leave Unassigned --</option>
                {drivers.map(d => (
                  <option key={d.id} value={d.id}>{d.name} ({d.phone})</option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100">
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white shadow-xs hover:bg-emerald-700">
                Save Vehicle
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleDriverSubmit} className="p-5 space-y-4 text-xs flex-1 overflow-y-auto">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Driver Full Name (استاد کا نام) *</label>
              <input
                type="text"
                placeholder="e.g. Ustad Rafiq Khan"
                value={driverName}
                onChange={e => setDriverName(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-bold text-slate-900 focus:border-emerald-500 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Phone (Mobile) *</label>
                <input
                  type="text"
                  value={driverPhone}
                  onChange={e => setDriverPhone(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 font-mono text-slate-900 focus:border-emerald-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">CNIC Number *</label>
                <input
                  type="text"
                  value={cnic}
                  onChange={e => setCnic(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 font-mono text-slate-900 focus:border-emerald-500 focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">HTV License #</label>
                <input
                  type="text"
                  value={licenseNumber}
                  onChange={e => setLicenseNumber(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 font-mono text-slate-900 focus:border-emerald-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Experience (Years)</label>
                <input
                  type="number"
                  value={experienceYears}
                  onChange={e => setExperienceYears(Number(e.target.value))}
                  min={1}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2 font-mono text-slate-900 focus:border-emerald-500 focus:bg-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100">
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 font-bold text-white shadow-xs hover:bg-blue-700">
                Save Driver
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
