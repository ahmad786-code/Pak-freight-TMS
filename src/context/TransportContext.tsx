import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ALERTS,
  INITIAL_CUSTOMERS,
  INITIAL_DRIVERS,
  INITIAL_MUNSHI_LOGS,
  INITIAL_TRIPS,
  INITIAL_TRUCKS
} from '../data/initialData';
import {
  Customer,
  Driver,
  ExpenseItem,
  MunshiLog,
  PaymentRecord,
  TransportAlert,
  Trip,
  TripStatus,
  Truck
} from '../types';

interface TransportContextType {
  // State
  trips: Trip[];
  trucks: Truck[];
  drivers: Driver[];
  customers: Customer[];
  alerts: TransportAlert[];
  munshiLogs: MunshiLog[];
  activeRole: 'owner' | 'munshi';
  activeTab: string;
  selectedTripId: string | null;
  activeScenarioHighlighted: boolean;

  // Setters & Navigation
  setActiveRole: (role: 'owner' | 'munshi') => void;
  setActiveTab: (tab: string) => void;
  setSelectedTripId: (id: string | null) => void;
  setScenarioHighlighted: (highlighted: boolean) => void;

  // Actions
  addTrip: (tripData: Partial<Trip>) => void;
  updateTripStatus: (tripId: string, newStatus: TripStatus, actualDeliveryDate?: string) => void;
  updatePaperworkStatus: (
    tripId: string,
    documentStatus: 'Bilty Issued' | 'Missing Receiving (POD)' | 'Received & Verified',
    hasPOD?: boolean,
    remarks?: string
  ) => void;
  recordPayment: (paymentData: {
    tripId?: string;
    customerId: string;
    amountPaid: number;
    paymentMode: 'Bank Transfer' | 'Cash (Munshi)' | 'Cross Cheque' | 'Online JazzCash/Easypaisa';
    referenceNo: string;
    collectedByMunshi: string;
    notes?: string;
  }) => void;
  addExpense: (expense: Omit<ExpenseItem, 'id'>) => void;
  addTruck: (truck: Omit<Truck, 'id' | 'totalTripsCount'>) => void;
  addDriver: (driver: Omit<Driver, 'id'>) => void;
  dismissAlert: (alertId: string) => void;
  resetDemoData: () => void;

  // Computed summary metrics
  metrics: {
    totalTrucks: number;
    activeTripsCount: number;
    completedTripsCount: number;
    pendingTripsCount: number;
    totalPendingRecovery: number;
    totalRecoveredAmount: number;
    totalFreightBilled: number;
    todayExpenses: number;
    pendingPaperworkCount: number;
    missingPodCount: number;
  };
}

const TransportContext = createContext<TransportContextType | undefined>(undefined);

const STORAGE_KEY = 'pak_freight_tms_state_v1';

export const TransportProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [trips, setTrips] = useState<Trip[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_trips');
    return saved ? JSON.parse(saved) : INITIAL_TRIPS;
  });

  const [trucks, setTrucks] = useState<Truck[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_trucks');
    return saved ? JSON.parse(saved) : INITIAL_TRUCKS;
  });

  const [drivers, setDrivers] = useState<Driver[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_drivers');
    return saved ? JSON.parse(saved) : INITIAL_DRIVERS;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_customers');
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  });

  const [alerts, setAlerts] = useState<TransportAlert[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_alerts');
    return saved ? JSON.parse(saved) : INITIAL_ALERTS;
  });

  const [munshiLogs, setMunshiLogs] = useState<MunshiLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_logs');
    return saved ? JSON.parse(saved) : INITIAL_MUNSHI_LOGS;
  });

  const [activeRole, setActiveRole] = useState<'owner' | 'munshi'>('owner');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);
  const [activeScenarioHighlighted, setScenarioHighlighted] = useState<boolean>(true);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY + '_trips', JSON.stringify(trips));
      localStorage.setItem(STORAGE_KEY + '_trucks', JSON.stringify(trucks));
      localStorage.setItem(STORAGE_KEY + '_drivers', JSON.stringify(drivers));
      localStorage.setItem(STORAGE_KEY + '_customers', JSON.stringify(customers));
      localStorage.setItem(STORAGE_KEY + '_alerts', JSON.stringify(alerts));
      localStorage.setItem(STORAGE_KEY + '_logs', JSON.stringify(munshiLogs));
    } catch (e) {
      console.warn('Storage sync failed', e);
    }
  }, [trips, trucks, drivers, customers, alerts, munshiLogs]);

  // Compute metrics
  const activeTripsCount = trips.filter(t => t.status === 'On Route').length;
  const completedTripsCount = trips.filter(t => t.status === 'Delivered').length;
  const pendingTripsCount = trips.filter(t => t.status === 'Pending').length;
  
  const totalPendingRecovery = trips.reduce((acc, t) => acc + (t.pendingRecovery || 0), 0);
  const totalRecoveredAmount = trips.reduce((acc, t) => acc + (t.advancePaid || 0), 0);
  const totalFreightBilled = trips.reduce((acc, t) => acc + (t.freightAmount || 0), 0);

  // Today's expenses (all expenses on recent trips or current month)
  const todayExpenses = trips.reduce((acc, trip) => {
    const tripExpenses = trip.expenses?.reduce((sum, exp) => sum + exp.amount, 0) || 0;
    return acc + tripExpenses;
  }, 0);

  const pendingPaperworkCount = trips.filter(
    t => !t.paperwork.hasReceiverSignaturePOD && (t.status === 'Delivered' || t.paperwork.documentStatus === 'Missing Receiving (POD)')
  ).length;

  const missingPodCount = trips.filter(
    t => t.status === 'Delivered' && !t.paperwork.hasReceiverSignaturePOD
  ).length;

  const addTrip = (tripData: Partial<Trip>) => {
    const newId = `trip-${Date.now()}`;
    const newBilty = `B-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTripNumber = `TRP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newTrip: Trip = {
      id: newId,
      tripNumber: newTripNumber,
      truckNumber: tripData.truckNumber || 'LEA-1234',
      truckType: tripData.truckType || '22-Wheeler Trailer',
      driverId: tripData.driverId || 'drv-1',
      driverName: tripData.driverName || 'Driver',
      driverPhone: tripData.driverPhone || '0300-0000000',
      customerId: tripData.customerId || 'cust-1',
      customerName: tripData.customerName || 'Customer',
      customerPhone: tripData.customerPhone || '0321-0000000',
      pickupLocation: tripData.pickupLocation || 'Karachi Port',
      destinationLocation: tripData.destinationLocation || 'Lahore',
      pickupCity: tripData.pickupCity || 'Karachi',
      destinationCity: tripData.destinationCity || 'Lahore',
      routeDistanceKm: tripData.routeDistanceKm || 1200,
      tripDate: tripData.tripDate || new Date().toISOString().split('T')[0],
      expectedDeliveryDate: tripData.expectedDeliveryDate || new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
      cargoDescription: tripData.cargoDescription || 'General Goods Cargo',
      cargoWeightTons: tripData.cargoWeightTons || 35,
      freightAmount: tripData.freightAmount || 150000,
      advancePaid: tripData.advancePaid || 0,
      pendingRecovery: (tripData.freightAmount || 150000) - (tripData.advancePaid || 0),
      status: tripData.status || 'On Route',
      recoveryStatus: (tripData.advancePaid || 0) >= (tripData.freightAmount || 150000) ? 'Fully Paid' : (tripData.advancePaid || 0) > 0 ? 'Partial Paid' : 'Pending',
      munshiName: activeRole === 'munshi' ? 'Munshi Aslam' : 'Munshi Tariq',
      currentLocationUpdate: 'Trip just started from pickup point.',
      remarks: tripData.remarks || 'Recorded by Munshi into system.',
      paperwork: {
        id: `pw-${Date.now()}`,
        tripId: newId,
        biltyNumber: newBilty,
        truckNumber: tripData.truckNumber || 'LEA-1234',
        driverName: tripData.driverName || 'Driver',
        driverPhone: tripData.driverPhone || '0300-0000000',
        customerName: tripData.customerName || 'Customer',
        consignor: tripData.pickupLocation || 'Pickup Point',
        consignee: tripData.destinationLocation || 'Delivery Point',
        pickupCity: tripData.pickupCity || 'Karachi',
        destinationCity: tripData.destinationCity || 'Lahore',
        goodsDescription: tripData.cargoDescription || 'General Cargo',
        packagesCount: 100,
        weightTons: tripData.cargoWeightTons || 35,
        loadingDate: tripData.tripDate || new Date().toISOString().split('T')[0],
        documentStatus: 'Bilty Issued',
        hasBiltyCopy: true,
        hasKantaSlip: true,
        hasReceiverSignaturePOD: false,
        munshiName: 'Munshi Aslam',
      },
      expenses: [],
      paymentHistory: tripData.advancePaid && tripData.advancePaid > 0 ? [
        {
          id: `pay-${Date.now()}`,
          tripId: newId,
          customerId: tripData.customerId || 'cust-1',
          customerName: tripData.customerName || 'Customer',
          truckNumber: tripData.truckNumber,
          amountPaid: tripData.advancePaid,
          paymentDate: tripData.tripDate || new Date().toISOString().split('T')[0],
          paymentMode: 'Cash (Munshi)',
          referenceNo: `ADV-${Math.floor(1000 + Math.random() * 9000)}`,
          collectedByMunshi: 'Munshi Aslam',
          notes: 'Loading advance paid at dispatch.'
        }
      ] : []
    };

    setTrips(prev => [newTrip, ...prev]);

    // Update truck status
    setTrucks(prev => prev.map(trk => trk.truckNumber === newTrip.truckNumber ? { ...trk, status: 'On Route', currentTripId: newId } : trk));

    // Add log
    setMunshiLogs(prev => [
      {
        id: `log-${Date.now()}`,
        munshiName: activeRole === 'munshi' ? 'Munshi Aslam' : 'Munshi Tariq',
        action: `Created Trip ${newTripNumber} & Bilty #${newBilty} for Truck ${newTrip.truckNumber}`,
        timestamp: 'Just now',
        relatedEntity: newTrip.truckNumber,
        type: 'trip'
      },
      ...prev
    ]);
  };

  const updateTripStatus = (tripId: string, newStatus: TripStatus, actualDeliveryDate?: string) => {
    setTrips(prev => prev.map(trip => {
      if (trip.id === tripId) {
        const updated = {
          ...trip,
          status: newStatus,
          actualDeliveryDate: newStatus === 'Delivered' ? (actualDeliveryDate || new Date().toISOString().split('T')[0]) : trip.actualDeliveryDate,
          currentLocationUpdate: newStatus === 'Delivered' ? 'Cargo safely delivered to customer site.' : trip.currentLocationUpdate,
        };

        // If delivered, update paperwork if not already verified
        if (newStatus === 'Delivered' && trip.paperwork.documentStatus === 'Bilty Issued') {
          updated.paperwork = {
            ...updated.paperwork,
            documentStatus: 'Missing Receiving (POD)',
            deliveryDate: actualDeliveryDate || new Date().toISOString().split('T')[0],
          };
        }
        return updated;
      }
      return trip;
    }));

    // Update truck status
    const targetTrip = trips.find(t => t.id === tripId);
    if (targetTrip) {
      if (newStatus === 'Delivered') {
        setTrucks(prev => prev.map(trk => trk.truckNumber === targetTrip.truckNumber ? { ...trk, status: 'Available', currentTripId: undefined } : trk));
      } else if (newStatus === 'On Route') {
        setTrucks(prev => prev.map(trk => trk.truckNumber === targetTrip.truckNumber ? { ...trk, status: 'On Route', currentTripId: tripId } : trk));
      }

      setMunshiLogs(prev => [
        {
          id: `log-${Date.now()}`,
          munshiName: 'Munshi Aslam',
          action: `Updated status of Truck ${targetTrip.truckNumber} to "${newStatus}"`,
          timestamp: 'Just now',
          relatedEntity: targetTrip.truckNumber,
          type: 'trip'
        },
        ...prev
      ]);
    }
  };

  const updatePaperworkStatus = (
    tripId: string,
    documentStatus: 'Bilty Issued' | 'Missing Receiving (POD)' | 'Received & Verified',
    hasPOD = false,
    remarks = ''
  ) => {
    setTrips(prev => prev.map(trip => {
      if (trip.id === tripId) {
        return {
          ...trip,
          paperwork: {
            ...trip.paperwork,
            documentStatus,
            hasReceiverSignaturePOD: hasPOD,
            remarks: remarks || trip.paperwork.remarks,
          }
        };
      }
      return trip;
    }));

    const targetTrip = trips.find(t => t.id === tripId);
    if (targetTrip) {
      setMunshiLogs(prev => [
        {
          id: `log-${Date.now()}`,
          munshiName: 'Munshi Aslam',
          action: `Updated Bilty #${targetTrip.paperwork.biltyNumber} document status to "${documentStatus}" (POD Stamped: ${hasPOD ? 'Yes' : 'No'})`,
          timestamp: 'Just now',
          relatedEntity: targetTrip.truckNumber,
          type: 'paperwork'
        },
        ...prev
      ]);
    }
  };

  const recordPayment = (paymentData: {
    tripId?: string;
    customerId: string;
    amountPaid: number;
    paymentMode: 'Bank Transfer' | 'Cash (Munshi)' | 'Cross Cheque' | 'Online JazzCash/Easypaisa';
    referenceNo: string;
    collectedByMunshi: string;
    notes?: string;
  }) => {
    const paymentId = `pay-${Date.now()}`;
    const today = new Date().toISOString().split('T')[0];

    const customer = customers.find(c => c.id === paymentData.customerId);
    const customerName = customer ? customer.name : 'Customer';

    const newPaymentRecord: PaymentRecord = {
      id: paymentId,
      tripId: paymentData.tripId,
      customerId: paymentData.customerId,
      customerName,
      amountPaid: paymentData.amountPaid,
      paymentDate: today,
      paymentMode: paymentData.paymentMode,
      referenceNo: paymentData.referenceNo,
      collectedByMunshi: paymentData.collectedByMunshi,
      notes: paymentData.notes,
    };

    // Update Trips
    if (paymentData.tripId) {
      setTrips(prev => prev.map(trip => {
        if (trip.id === paymentData.tripId) {
          const newAdvance = (trip.advancePaid || 0) + paymentData.amountPaid;
          const newPending = Math.max(0, (trip.freightAmount || 0) - newAdvance);
          const newRecoveryStatus = newPending === 0 ? 'Fully Paid' : 'Partial Paid';

          return {
            ...trip,
            advancePaid: newAdvance,
            pendingRecovery: newPending,
            recoveryStatus: newRecoveryStatus,
            paymentHistory: [newPaymentRecord, ...(trip.paymentHistory || [])],
          };
        }
        return trip;
      }));
    }

    // Update Customer pending balance
    setCustomers(prev => prev.map(c => {
      if (c.id === paymentData.customerId) {
        return {
          ...c,
          totalPaid: c.totalPaid + paymentData.amountPaid,
          pendingBalance: Math.max(0, c.pendingBalance - paymentData.amountPaid),
        };
      }
      return c;
    }));

    // Add log
    setMunshiLogs(prev => [
      {
        id: `log-${Date.now()}`,
        munshiName: paymentData.collectedByMunshi,
        action: `Collected recovery of Rs. ${paymentData.amountPaid.toLocaleString('en-PK')} from ${customerName} (${paymentData.paymentMode})`,
        timestamp: 'Just now',
        relatedEntity: customerName,
        type: 'recovery'
      },
      ...prev
    ]);
  };

  const addExpense = (expenseData: Omit<ExpenseItem, 'id'>) => {
    const expenseId = `exp-${Date.now()}`;
    const newExpense: ExpenseItem = {
      ...expenseData,
      id: expenseId,
    };

    if (expenseData.tripId) {
      setTrips(prev => prev.map(trip => {
        if (trip.id === expenseData.tripId) {
          return {
            ...trip,
            expenses: [newExpense, ...(trip.expenses || [])],
          };
        }
        return trip;
      }));
    }

    setMunshiLogs(prev => [
      {
        id: `log-${Date.now()}`,
        munshiName: activeRole === 'munshi' ? 'Munshi Aslam' : 'Munshi Tariq',
        action: `Logged ${expenseData.category} expense of Rs. ${expenseData.amount.toLocaleString('en-PK')} for Truck ${expenseData.truckNumber}`,
        timestamp: 'Just now',
        relatedEntity: expenseData.truckNumber,
        type: 'expense'
      },
      ...prev
    ]);
  };

  const addTruck = (truckData: Omit<Truck, 'id' | 'totalTripsCount'>) => {
    const newTruck: Truck = {
      ...truckData,
      id: `trk-${Date.now()}`,
      totalTripsCount: 0,
    };
    setTrucks(prev => [newTruck, ...prev]);
  };

  const addDriver = (driverData: Omit<Driver, 'id'>) => {
    const newDriver: Driver = {
      ...driverData,
      id: `drv-${Date.now()}`,
    };
    setDrivers(prev => [newDriver, ...prev]);
  };

  const dismissAlert = (alertId: string) => {
    setAlerts(prev => prev.filter(a => a.id !== alertId));
  };

  const resetDemoData = () => {
    setTrips(INITIAL_TRIPS);
    setTrucks(INITIAL_TRUCKS);
    setDrivers(INITIAL_DRIVERS);
    setCustomers(INITIAL_CUSTOMERS);
    setAlerts(INITIAL_ALERTS);
    setMunshiLogs(INITIAL_MUNSHI_LOGS);
    setSelectedTripId(null);
    setScenarioHighlighted(true);
    localStorage.removeItem(STORAGE_KEY + '_trips');
    localStorage.removeItem(STORAGE_KEY + '_trucks');
    localStorage.removeItem(STORAGE_KEY + '_drivers');
    localStorage.removeItem(STORAGE_KEY + '_customers');
    localStorage.removeItem(STORAGE_KEY + '_alerts');
    localStorage.removeItem(STORAGE_KEY + '_logs');
  };

  return (
    <TransportContext.Provider
      value={{
        trips,
        trucks,
        drivers,
        customers,
        alerts,
        munshiLogs,
        activeRole,
        activeTab,
        selectedTripId,
        activeScenarioHighlighted,
        setActiveRole,
        setActiveTab,
        setSelectedTripId,
        setScenarioHighlighted,
        addTrip,
        updateTripStatus,
        updatePaperworkStatus,
        recordPayment,
        addExpense,
        addTruck,
        addDriver,
        dismissAlert,
        resetDemoData,
        metrics: {
          totalTrucks: trucks.length,
          activeTripsCount,
          completedTripsCount,
          pendingTripsCount,
          totalPendingRecovery,
          totalRecoveredAmount,
          totalFreightBilled,
          todayExpenses,
          pendingPaperworkCount,
          missingPodCount,
        },
      }}
    >
      {children}
    </TransportContext.Provider>
  );
};

export const useTransport = () => {
  const context = useContext(TransportContext);
  if (!context) {
    throw new Error('useTransport must be used within a TransportProvider');
  }
  return context;
};
