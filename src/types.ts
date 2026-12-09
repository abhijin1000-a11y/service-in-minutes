export type NavTab = 'home' | 'bookings' | 'wallet' | 'premium' | 'support' | 'profile';

export type BookingStatus = 'In Transit' | 'Scheduled' | 'Delivered';

export interface DriverRating {
  stars: number;
  feedback: string;
  tags: string[];
  ratedAt: string;
}

export interface ScannedDocument {
  id: string;
  docType: 'POD' | 'LR';
  imageDataUrl: string;
  capturedAt: string;
  fileName: string;
}

export interface Booking {
  id: string;
  routeLabel: string;
  fromCity: string;
  toCity: string;
  pickupAddress?: string;
  dropAddress?: string;
  truckType: string;
  vehicleNumber: string;
  driverName: string;
  driverPhone: string;
  driverPhotoUrl?: string;
  truckPhotoUrl?: string;
  driverRatingAvg?: string;
  driverExperience?: string;
  driverVerifiedId?: string;
  dateLabel: string;
  isoDate: string;
  status: BookingStatus;
  progressPercent: number;
  etaText: string;
  currentLocation: string;
  fareAmount: number;
  material: string;
  weightTons: string;
  paymentMode: 'Paid' | 'Pending' | 'Plan Credit';
  driverRating?: DriverRating;
  documents?: ScannedDocument[];
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  quotaLabel: string;
  priceLabel: string;
  priceAmount: number;
  durationText: string;
  highlightNote: string;
  isBestValue?: boolean;
}

export interface TruckOption {
  id: string;
  name: string;
  capacity: string;
  sizeFeet: string;
  baseFarePerKm: number;
  minFare: number;
  imageUrl?: string;
}

export interface WalletTransaction {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  amount: number;
  type: 'debit' | 'credit';
  receiptId: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
  bookingId?: string;
}

export interface SosAlert {
  id: string;
  bookingId: string;
  driverName: string;
  vehicleNumber: string;
  routeLabel: string;
  alertMessage: string;
  latitude: number;
  longitude: number;
  coordinatesLabel: string;
  sentAt: string;
}

export interface AutoRefillConfig {
  enabled: boolean;
  minThreshold: number;
  topUpAmount: number;
  paymentMethod: string;
  lastTriggeredAt?: string;
}

export interface MandiRateItem {
  id: string;
  category: 'Pulses' | 'Rice' | 'Oil & Grains' | 'Spices';
  commodity: string;
  mandi: string;
  pricePerQuintal: number;
  changeLabel: string;
  trend: 'up' | 'down' | 'steady';
  updatedAt: string;
}

export interface AppRating {
  stars: number;
  feedback: string;
  tags: string[];
  ratedAt: string;
}

