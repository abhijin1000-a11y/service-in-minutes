import React, { useState } from 'react';
import {
  CheckCheck,
  MessageSquare,
  Phone,
  ShieldCheck,
  Star,
  Truck,
  User,
} from 'lucide-react';
import { Booking } from '../types';

interface DriverVehicleCardProps {
  booking: Booking;
  onChatDriver?: (booking: Booking) => void;
  compact?: boolean;
}

export const DriverVehicleCard: React.FC<DriverVehicleCardProps> = ({
  booking,
  onChatDriver,
  compact = false,
}) => {
  const [driverImgError, setDriverImgError] = useState(false);
  const [truckImgError, setTruckImgError] = useState(false);

  const initials = booking.driverName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="rounded-xl border border-[#E9EDEF] bg-[#F7F8FA] p-2.5 space-y-2">
      {/* WhatsApp Contact & Media Attachment Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {/* Driver Contact Row (WhatsApp Avatar + Verified Tick) */}
        <div className="flex items-center gap-2.5 bg-white rounded-xl border border-[#E9EDEF] p-2.5">
          <div className="relative shrink-0">
            <div className="w-12 h-12 rounded-full overflow-hidden bg-[#D9FDD3] text-[#075E54] flex items-center justify-center border-2 border-[#25D366]">
              {booking.driverPhotoUrl && !driverImgError ? (
                <img
                  src={booking.driverPhotoUrl}
                  alt={`Driver ${booking.driverName}`}
                  referrerPolicy="no-referrer"
                  onError={() => setDriverImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center">
                  <User className="w-4 h-4" />
                  <span className="text-[10px] font-extrabold">{initials}</span>
                </div>
              )}
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-[#667781]">
              <span>Driver Contact</span>
              <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />
            </div>
            <div className="text-sm font-extrabold text-[#111B21] truncate">
              {booking.driverName}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#667781] mt-0.5 tabular-nums">
              <span className="inline-flex items-center gap-0.5 font-bold text-amber-700">
                <Star className="w-3 h-3 text-amber-500 fill-amber-400" />
                {booking.driverRatingAvg || '4.8'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{booking.driverExperience || '6 yrs exp'}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-0.5 font-semibold text-[#008069]">
                <ShieldCheck className="w-3 h-3" />
                {booking.driverVerifiedId || 'DL Verified'}
              </span>
            </div>
            <div className="text-[11px] font-mono-num text-[#667781] mt-0.5 truncate">
              {booking.driverPhone}
            </div>
          </div>
        </div>

        {/* Truck Photo Attachment */}
        <div className="flex items-center gap-2.5 bg-white rounded-xl border border-[#E9EDEF] p-2.5">
          <div className="w-18 h-13 rounded-lg overflow-hidden bg-[#E7FCEB] text-[#008069] flex items-center justify-center shrink-0 border border-[#E9EDEF]">
            {booking.truckPhotoUrl && !truckImgError ? (
              <img
                src={booking.truckPhotoUrl}
                alt={`${booking.truckType} (${booking.vehicleNumber})`}
                referrerPolicy="no-referrer"
                onError={() => setTruckImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <Truck className="w-6 h-6" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-[#667781]">
              Assigned Truck
            </div>
            <div className="text-sm font-extrabold text-[#111B21] truncate">
              {booking.truckType}
            </div>
            <div className="text-xs font-mono-num font-bold text-[#008069] mt-0.5 truncate">
              {booking.vehicleNumber}
            </div>
            <div className="text-[11px] text-[#667781] mt-0.5 truncate">
              {booking.weightTons} · {booking.material}
            </div>
          </div>
        </div>
      </div>

      {/* WhatsApp Interactive Contact Action Row */}
      {!compact && (
        <div className={`grid gap-2 ${onChatDriver ? 'grid-cols-2' : 'grid-cols-1'}`}>
          <a
            href={`tel:${booking.driverPhone.replace(/\s+/g, '')}`}
            aria-label={`Call driver ${booking.driverName} at ${booking.driverPhone}`}
            className="min-h-[42px] px-3 py-2 rounded-full bg-white hover:bg-[#E7FCEB] active:scale-[0.98] text-[#008069] border border-[#D1D7DB] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all"
          >
            <Phone className="w-4 h-4 shrink-0" />
            <span>Call Driver</span>
          </a>
          {onChatDriver && (
            <button
              type="button"
              onClick={() => onChatDriver(booking)}
              className="min-h-[42px] px-3 py-2 rounded-full bg-[#D9FDD3] hover:bg-[#C6F6BF] active:scale-[0.98] text-[#075E54] border border-[#B2E8AA] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>Chat with Driver</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
