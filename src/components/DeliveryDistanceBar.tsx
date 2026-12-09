import React from 'react';
import { MapPin, Truck } from 'lucide-react';
import { Booking } from '../types';
import { estimateDistanceKm } from '../utils/fareCalculator';

interface DeliveryDistanceBarProps {
  booking: Booking;
}

export const DeliveryDistanceBar: React.FC<DeliveryDistanceBarProps> = ({ booking }) => {
  const rawPct =
    booking.status === 'Delivered'
      ? 100
      : booking.status === 'Scheduled' && booking.progressPercent === 0
        ? 0
        : booking.progressPercent;
  const pct = Math.max(0, Math.min(100, Math.round(rawPct)));

  const totalKm = estimateDistanceKm(booking.fromCity, booking.toCity);
  const coveredKm = Math.round((totalKm * pct) / 100);
  const remainingKm = Math.max(0, totalKm - coveredKm);

  return (
    <div className="rounded-xl border border-[#E9EDEF] bg-[#F7F8FA] px-3.5 py-3 space-y-2">
      {/* Pickup -> Percentage -> Drop Header Row */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1 min-w-0 font-bold text-[#111B21]">
          <MapPin className="w-3.5 h-3.5 text-[#008069] shrink-0" />
          <span className="truncate">{booking.fromCity}</span>
        </div>

        <span className="font-extrabold text-[#075E54] tabular-nums shrink-0">
          {pct}% Complete
        </span>

        <div className="flex items-center gap-1 min-w-0 font-bold text-[#111B21] justify-end">
          <span className="truncate">{booking.toCity}</span>
          <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        </div>
      </div>

      {/* Visual Linear Progress Track with Truck Marker */}
      <div className="relative py-1">
        <div
          role="progressbar"
          aria-label={`Delivery distance completion between ${booking.fromCity} and ${booking.toCity}`}
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="w-full h-2.5 rounded-full bg-[#E2E8F0] overflow-hidden"
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${pct}%`,
              background:
                pct === 100
                  ? '#008069'
                  : 'linear-gradient(90deg, #00A884 0%, #075E54 100%)',
            }}
          />
        </div>

        {/* Positioned Truck Indicator */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-white border-2 border-[#008069] shadow-xs flex items-center justify-center pointer-events-none transition-all duration-300"
          style={{ left: `clamp(10px, ${pct}%, calc(100% - 10px))` }}
          aria-hidden="true"
        >
          <Truck className="w-2.5 h-2.5 text-[#075E54]" />
        </div>
      </div>

      {/* Distance Readout Row */}
      <div className="flex items-center justify-between gap-2 text-[11px] text-[#54656F] tabular-nums">
        <span>
          Covered: <strong className="text-[#111B21]">{coveredKm} km</strong> / {totalKm} km
        </span>
        <span>
          {pct === 100 ? (
            <strong className="text-[#008069]">Delivery Completed</strong>
          ) : pct === 0 ? (
            <span>Dispatch Pending · {totalKm} km</span>
          ) : (
            <span>
              Baki: <strong className="text-[#111B21]">{remainingKm} km</strong>
            </span>
          )}
        </span>
      </div>
    </div>
  );
};
