import React, { useMemo } from 'react';
import {
  Clock,
  Download,
  Navigation,
  Receipt,
  Route,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import { Booking } from '../types';
import { getBookingCostBreakdown } from '../utils/fareCalculator';

interface TripSummaryModalProps {
  booking: Booking | null;
  onClose: () => void;
  onLiveTrack: (booking: Booking) => void;
  onDownloadBilty: (booking: Booking) => void;
}

export const TripSummaryModal: React.FC<TripSummaryModalProps> = ({
  booking,
  onClose,
  onLiveTrack,
  onDownloadBilty,
}) => {
  const breakdown = useMemo(() => {
    if (!booking) return null;
    return getBookingCostBreakdown(
      booking.fromCity,
      booking.toCity,
      booking.fareAmount,
      booking.truckType
    );
  }, [booking]);

  if (!booking || !breakdown) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111B21]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trip-summary-title"
    >
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#E9EDEF] max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 flex items-center justify-between gap-3 bg-[#075E54] text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="trip-summary-title" className="text-base font-bold truncate">
                Trip Summary · {booking.id}
              </h2>
              <p className="text-xs text-[#D9FDD3] truncate">
                {booking.routeLabel} · {booking.dateLabel} ({booking.status})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer shrink-0"
            aria-label="Close Trip Summary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 wa-wallpaper">
          {/* Distance & Route Highlight Strip */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-[#D9FDD3] border border-[#BBEBC0] p-3">
              <div className="text-[11px] font-semibold text-[#075E54] flex items-center gap-1">
                <Route className="w-3.5 h-3.5 text-[#008069]" />
                Distance
              </div>
              <div className="text-base sm:text-lg font-extrabold text-[#111B21] tabular-nums mt-0.5">
                {breakdown.distanceKm} km
              </div>
            </div>

            <div className="rounded-xl bg-white border border-[#E9EDEF] p-3">
              <div className="text-[11px] font-semibold text-[#54656F] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#008069]" />
                Est. Time
              </div>
              <div className="text-base sm:text-lg font-extrabold text-[#111B21] tabular-nums mt-0.5">
                ~{breakdown.estimatedHours} hrs
              </div>
            </div>

            <div className="rounded-xl bg-white border border-[#E9EDEF] p-3">
              <div className="text-[11px] font-semibold text-[#54656F] flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#008069]" />
                Truck
              </div>
              <div className="text-sm sm:text-base font-extrabold text-[#111B21] truncate mt-0.5">
                {booking.truckType}
              </div>
            </div>
          </div>

          {/* Itemized Fare, Toll & State Tax Breakdown */}
          <div className="rounded-2xl rounded-tl-sm border border-[#E9EDEF] bg-white overflow-hidden shadow-xs">
            <div className="px-4 py-3 bg-[#F0F2F5] border-b border-[#E9EDEF] flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#54656F]">
                Fare, Toll &amp; State Tax Breakdown
              </h3>
              <span className="text-xs font-bold text-[#008069]">
                {booking.paymentMode}
              </span>
            </div>

            <div className="p-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#54656F]">Base Loading &amp; Fleet Charge</span>
                <span className="font-bold text-[#111B21] tabular-nums">
                  Rs {breakdown.baseFreight.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-[#54656F]">
                  Distance Bhada ({breakdown.distanceKm} km)
                </span>
                <span className="font-bold text-[#111B21] tabular-nums">
                  Rs {breakdown.distanceCharge.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-[#54656F]">
                  Estimated Highway Toll Charges
                </span>
                <span className="font-bold text-[#111B21] tabular-nums">
                  Rs {breakdown.tollCharges.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-[#54656F]">
                  State Border Tax &amp; Permit (5%)
                </span>
                <span className="font-bold text-[#111B21] tabular-nums">
                  Rs {breakdown.stateTax.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="pt-3 mt-1 border-t border-[#E9EDEF] rounded-xl bg-[#D9FDD3] p-3 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-extrabold text-[#111B21]">
                    Calculated Total Fare
                  </div>
                  <div className="text-[11px] text-[#075E54] flex items-center gap-1 mt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#008069]" />
                    All-inclusive · Zero hidden charges
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-[#075E54] tabular-nums">
                  Rs {breakdown.totalFare.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          </div>

          {/* Shipment & Driver Summary */}
          <div className="rounded-xl bg-white border border-[#E9EDEF] p-3.5 grid grid-cols-2 gap-3 text-xs">
            <div>
              <div className="text-[#54656F]">Material &amp; Weight</div>
              <div className="font-bold text-[#111B21] mt-0.5">
                {booking.material} ({booking.weightTons})
              </div>
            </div>
            <div>
              <div className="text-[#54656F]">Driver &amp; Vehicle</div>
              <div className="font-bold text-[#111B21] mt-0.5">
                {booking.driverName} · <span className="font-mono-num">{booking.vehicleNumber}</span>
              </div>
            </div>
            {booking.pickupAddress && (
              <div>
                <div className="text-[#54656F]">Pickup Address</div>
                <div className="font-semibold text-[#111B21] mt-0.5">{booking.pickupAddress}</div>
              </div>
            )}
            {booking.dropAddress && (
              <div>
                <div className="text-[#54656F]">Drop Address</div>
                <div className="font-semibold text-[#111B21] mt-0.5">{booking.dropAddress}</div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E9EDEF] bg-[#F0F2F5] flex items-center gap-2.5">
          {booking.status !== 'Delivered' && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onLiveTrack(booking);
              }}
              className="flex-1 min-h-[46px] rounded-full bg-[#008069] hover:bg-[#075E54] text-white font-bold text-sm px-4 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Navigation className="w-4 h-4 shrink-0" />
              <span>Live Track</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              onDownloadBilty(booking);
            }}
            className="flex-1 min-h-[46px] rounded-full border border-[#D1D7DB] bg-white hover:bg-[#E9EDEF] text-[#111B21] font-bold text-sm px-4 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0 text-[#008069]" />
            <span>Bilty Download</span>
          </button>
        </div>
      </div>
    </div>
  );
};
