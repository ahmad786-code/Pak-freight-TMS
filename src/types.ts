export type TripStatus = 'Pending' | 'On Route' | 'Delivered' | 'Cancelled';

export type DocumentStatus = 'Bilty Issued' | 'Missing Receiving (POD)' | 'Received & Verified' | 'Pending Munshi Entry';

export type RecoveryStatus = 'Fully Paid' | 'Partial Paid' | 'Pending' | 'Overdue';

export type ExpenseCategory = 'Fuel / Diesel' | 'Toll / Motorway' | 'Kanta / Weighbridge' | 'Loading / Mazdoori' | 'Maintenance & Tires' | 'Munshiana & Commission' | 'Driver Kharcha / Dasti' | 'Challan & Misc';

export interface Driver {
  id: string;
  name: string;
  phone: string;
  cnic: string;
  licenseNumber: string;
  status: 'Available' | 'On Trip' | 'On Leave';
  experienceYears: number;
  assignedTruck?: string;
  photoUrl?: string;
}

export interface Truck {
  id: string;
  truckNumber: string; // e.g. "LEA-1234"
  model: string; // e.g. "Hino 500 / Isuzu Giga / Bedford"
  truckType: '22-Wheeler Trailer' | '10-Wheeler' | '6-Wheeler Flatbed' | 'Mazda / Shehzore' | 'Bowser (Oil Tanker)';
  capacityTons: number;
  status: 'On Route' | 'Available' | 'In Workshop' | 'Loading';
  assignedDriverId?: string;
  assignedDriverName?: string;
  currentTripId?: string;
  totalTripsCount: number;
  fitnessExpiry: string;
  tokenTaxExpiry: string;
}

export interface Customer {
  id: string;
  name: string; // e.g. "Al-Madina Ghee Mills"
  contactPerson: string;
  phone: string;
  city: string;
  address: string;
  totalBilledFreight: number;
  totalPaid: number;
  pendingBalance: number;
  creditDaysLimit: number;
}

export interface ExpenseItem {
  id: string;
  tripId?: string;
  truckNumber: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  description: string;
  litersDiesel?: number;
  dieselRatePerLiter?: number;
  receiptNumber?: string;
  paidBy: 'Munshi Cash' | 'Company Bank' | 'Driver Cash';
  receiptAttached?: boolean;
}

export interface Paperwork {
  id: string;
  tripId: string;
  biltyNumber: string; // e.g. "LR-9421" or "B-9421"
  truckNumber: string;
  driverName: string;
  driverPhone: string;
  customerName: string;
  consignor: string; // Shipper
  consignee: string; // Receiver
  pickupCity: string;
  destinationCity: string;
  goodsDescription: string;
  packagesCount: number;
  weightTons: number;
  loadingDate: string;
  deliveryDate?: string;
  documentStatus: DocumentStatus;
  hasBiltyCopy: boolean;
  hasKantaSlip: boolean;
  hasReceiverSignaturePOD: boolean;
  munshiName: string; // e.g. "Munshi Aslam"
  remarks?: string;
  scannedBiltyUrl?: string;
  scannedPodUrl?: string;
}

export interface PaymentRecord {
  id: string;
  tripId?: string;
  customerId: string;
  customerName: string;
  truckNumber?: string;
  amountPaid: number;
  paymentDate: string;
  paymentMode: 'Bank Transfer' | 'Cash (Munshi)' | 'Cross Cheque' | 'Online JazzCash/Easypaisa';
  referenceNo: string;
  collectedByMunshi: string;
  notes?: string;
}

export interface Trip {
  id: string;
  tripNumber: string; // e.g. "TRIP-2026-081"
  truckNumber: string;
  truckType: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  pickupLocation: string; // e.g. "Port Qasim Berth #4, Karachi"
  destinationLocation: string; // e.g. "Sundar Industrial Estate, Lahore"
  pickupCity: string;
  destinationCity: string;
  routeDistanceKm?: number;
  tripDate: string;
  expectedDeliveryDate: string;
  actualDeliveryDate?: string;
  cargoDescription: string; // e.g. "38 Tons Imported Palm Oil Drums"
  cargoWeightTons: number;
  freightAmount: number; // Total agreed freight
  advancePaid: number; // Recovered/Advance so far
  pendingRecovery: number; // Remaining freight to collect
  status: TripStatus;
  recoveryStatus: RecoveryStatus;
  paperwork: Paperwork;
  expenses: ExpenseItem[];
  paymentHistory: PaymentRecord[];
  munshiName: string;
  currentLocationUpdate?: string;
  remarks: string;
  isDemoHighlight?: boolean;
}

export interface MunshiLog {
  id: string;
  munshiName: string;
  action: string;
  timestamp: string;
  relatedEntity: string;
  type: 'trip' | 'paperwork' | 'recovery' | 'expense';
}

export interface TransportAlert {
  id: string;
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'info';
  category: 'recovery' | 'paperwork' | 'trip' | 'compliance';
  actionLabel?: string;
  relatedId?: string;
  tabTarget?: 'trips' | 'paperwork' | 'recovery' | 'fleet' | 'expenses';
}
