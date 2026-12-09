import { TRUCK_OPTIONS } from '../data/simData';
import { TruckOption } from '../types';

const CITY_DISTANCES_KM: Record<string, number> = {
  'jabalpur-katni': 92,
  'jabalpur-satna': 205,
  'jabalpur-rewa': 230,
  'jabalpur-bhopal': 315,
  'jabalpur-indore': 505,
  'jabalpur-nagpur': 280,
  'jabalpur-raipur': 375,
  'jabalpur-sagar': 175,
  'jabalpur-chhindwara': 135,
  'katni-satna': 112,
  'katni-rewa': 142,
  'katni-bhopal': 390,
  'katni-indore': 580,
  'katni-nagpur': 365,
  'katni-raipur': 415,
  'katni-sagar': 195,
  'bhopal-indore': 195,
  'bhopal-sagar': 172,
  'bhopal-nagpur': 355,
  'indore-nagpur': 470,
  'satna-rewa': 55,
  'nagpur-raipur': 285,
  'nagpur-chhindwara': 130,
};

export interface FareQuote {
  fromCity: string;
  toCity: string;
  truck: TruckOption;
  distanceKm: number;
  estimatedHours: number;
  baseCharge: number;
  distanceCharge: number;
  tollAndPermit: number;
  planDiscount: number;
  totalFare: number;
}

export function estimateDistanceKm(fromCity: string, toCity: string): number {
  const a = fromCity.trim().toLowerCase();
  const b = toCity.trim().toLowerCase();
  if (!a || !b) return 90;
  if (a === b) return 22;

  const key1 = `${a}-${b}`;
  const key2 = `${b}-${a}`;
  if (CITY_DISTANCES_KM[key1]) return CITY_DISTANCES_KM[key1];
  if (CITY_DISTANCES_KM[key2]) return CITY_DISTANCES_KM[key2];

  // Deterministic realistic fallback for any custom city names
  let hash = 0;
  const combined = a < b ? `${a}|${b}` : `${b}|${a}`;
  for (let i = 0; i < combined.length; i += 1) {
    hash = (hash * 31 + combined.charCodeAt(i)) % 420;
  }
  return 85 + hash;
}

export function calculateFareQuote(
  fromCity: string,
  toCity: string,
  truckId: string,
  activePlanId: string | null = null
): FareQuote {
  const truck = TRUCK_OPTIONS.find((t) => t.id === truckId) ?? TRUCK_OPTIONS[0];
  const cleanFrom = fromCity.trim() || 'Jabalpur';
  const cleanTo = toCity.trim() || 'Katni';
  const distanceKm = estimateDistanceKm(cleanFrom, cleanTo);

  const avgSpeedKmh =
    truck.id === 'truck-10-ton' || truck.id === 'truck-15-ton'
      ? 42
      : truck.id === 'truck-40-ton' || truck.id === 'truck-50-ton'
        ? 34
        : 38;
  const estimatedHours = Math.max(1, Math.round((distanceKm / avgSpeedKmh) * 10) / 10);

  const baseCharge = Math.round(truck.minFare * 0.45);
  const distanceCharge = Math.round(distanceKm * truck.baseFarePerKm);
  const tollAndPermit = distanceKm > 60 ? Math.round((distanceKm / 100) * 220) : 0;

  const rawSubtotal = Math.max(truck.minFare, baseCharge + distanceCharge + tollAndPermit);
  const roundedSubtotal = Math.round(rawSubtotal / 50) * 50;

  const discountRate =
    activePlanId === 'special-offer'
      ? 0.12
      : activePlanId === 'business' || activePlanId === 'premium'
        ? 0.08
        : activePlanId
          ? 0.05
          : 0;

  const planDiscount = Math.round((roundedSubtotal * discountRate) / 10) * 10;
  const totalFare = Math.max(truck.minFare, roundedSubtotal - planDiscount);

  return {
    fromCity: cleanFrom,
    toCity: cleanTo,
    truck,
    distanceKm,
    estimatedHours,
    baseCharge,
    distanceCharge,
    tollAndPermit,
    planDiscount,
    totalFare,
  };
}

const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  jabalpur: { lat: 23.1815, lng: 79.9864 },
  katni: { lat: 23.8343, lng: 80.3919 },
  satna: { lat: 24.6005, lng: 80.8322 },
  rewa: { lat: 24.5362, lng: 81.3037 },
  bhopal: { lat: 23.2599, lng: 77.4126 },
  indore: { lat: 22.7196, lng: 75.8577 },
  nagpur: { lat: 21.1458, lng: 79.0882 },
  raipur: { lat: 21.2514, lng: 81.6296 },
  sagar: { lat: 23.8388, lng: 78.7378 },
  chhindwara: { lat: 22.0574, lng: 78.9382 },
};

export interface GpsCoordinates {
  lat: number;
  lng: number;
  formatted: string;
}

export function getBookingGpsCoordinates(
  fromCity: string,
  toCity: string,
  progressPercent: number
): GpsCoordinates {
  const start = CITY_COORDS[fromCity.trim().toLowerCase()] ?? CITY_COORDS.jabalpur;
  const end = CITY_COORDS[toCity.trim().toLowerCase()] ?? CITY_COORDS.katni;
  const ratio = Math.max(0, Math.min(1, progressPercent / 100));

  const lat = Number((start.lat + (end.lat - start.lat) * ratio).toFixed(4));
  const lng = Number((start.lng + (end.lng - start.lng) * ratio).toFixed(4));

  return {
    lat,
    lng,
    formatted: `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`,
  };
}

export interface BookingCostBreakdown {
  distanceKm: number;
  estimatedHours: number;
  baseFreight: number;
  distanceCharge: number;
  tollCharges: number;
  stateTax: number;
  totalFare: number;
}

export function getBookingCostBreakdown(
  fromCity: string,
  toCity: string,
  fareAmount: number,
  truckType: string
): BookingCostBreakdown {
  const distanceKm = estimateDistanceKm(fromCity, toCity);
  const avgSpeedKmh = truckType.includes('40 Ton') || truckType.includes('50 Ton') ? 34 : 40;
  const estimatedHours = Math.max(1, Math.round((distanceKm / avgSpeedKmh) * 10) / 10);

  // Allocate exact components that sum cleanly to fareAmount
  const tollCharges = distanceKm > 60 ? Math.min(Math.round(fareAmount * 0.12), Math.round((distanceKm / 100) * 240)) : 0;
  const stateTax = Math.round(fareAmount * 0.05);
  const baseFreight = Math.round(fareAmount * 0.25);
  const distanceCharge = Math.max(0, fareAmount - baseFreight - tollCharges - stateTax);

  return {
    distanceKm,
    estimatedHours,
    baseFreight,
    distanceCharge,
    tollCharges,
    stateTax,
    totalFare: fareAmount,
  };
}

