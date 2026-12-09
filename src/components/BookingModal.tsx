import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Home, MapPin, Truck, X } from 'lucide-react';
import { POPULAR_CITIES, TRUCK_OPTIONS } from '../data/simData';
import { Booking } from '../types';
import { calculateFareQuote } from '../utils/fareCalculator';

interface BookingModalProps {
  isOpen: boolean;
  initialIsoDate: string;
  initialDateLabel: string;
  initialFromCity?: string;
  initialToCity?: string;
  initialTruckId?: string;
  activePlanId?: string | null;
  onClose: () => void;
  onConfirmBooking: (booking: Booking) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  initialIsoDate,
  initialDateLabel,
  initialFromCity = 'Jabalpur',
  initialToCity = 'Katni',
  initialTruckId = TRUCK_OPTIONS[0].id,
  activePlanId = null,
  onClose,
  onConfirmBooking,
}) => {
  const [fromCity, setFromCity] = useState(initialFromCity);
  const [toCity, setToCity] = useState(initialToCity);
  const [pickupAddress, setPickupAddress] = useState('');
  const [dropAddress, setDropAddress] = useState('');
  const [selectedTruckId, setSelectedTruckId] = useState(initialTruckId);
  const [material, setMaterial] = useState('Vyapar & Kirana Saman');
  const [weightTons, setWeightTons] = useState('10 Ton');

  useEffect(() => {
    if (isOpen) {
      setFromCity(initialFromCity);
      setToCity(initialToCity);
      setPickupAddress('');
      setDropAddress('');
      setSelectedTruckId(initialTruckId);
      const matchedTruck = TRUCK_OPTIONS.find((t) => t.id === initialTruckId);
      if (matchedTruck) {
        setWeightTons(matchedTruck.capacity);
      }
    }
  }, [isOpen, initialFromCity, initialToCity, initialTruckId]);

  const quote = useMemo(
    () => calculateFareQuote(fromCity, toCity, selectedTruckId, activePlanId),
    [fromCity, toCity, selectedTruckId, activePlanId]
  );

  const selectedTruck = quote.truck;
  const estimatedFare = quote.totalFare;

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const randomNum = Math.floor(1291 + Math.random() * 690);
    const todayIso = new Date().toISOString().slice(0, 10);
    const isToday = initialIsoDate === todayIso;
    const cleanFrom = fromCity.trim() || 'Jabalpur';
    const cleanTo = toCity.trim() || 'Katni';
    const cleanPickupAddress = pickupAddress.trim();
    const cleanDropAddress = dropAddress.trim();

    const newBooking: Booking = {
      id: `JB-${randomNum}`,
      routeLabel: `${cleanFrom} se ${cleanTo}`,
      fromCity: cleanFrom,
      toCity: cleanTo,
      pickupAddress: cleanPickupAddress || `${cleanFrom} Transport Nagar`,
      dropAddress: cleanDropAddress || `${cleanTo} Main Market`,
      truckType: selectedTruck.name,
      vehicleNumber: 'MP 20 LA 5520',
      driverName: 'Kamlesh Dubey',
      driverPhone: '+91 98265 71022',
      driverPhotoUrl: '/src/assets/images/driver_santosh_patel_1795455584312.jpg',
      truckPhotoUrl: selectedTruck.imageUrl || '/src/assets/images/truck_tata_407_1795455584695.jpg',
      driverRatingAvg: '4.8',
      driverExperience: '7 yrs exp',
      driverVerifiedId: 'DL Verified',
      dateLabel: initialDateLabel || (isToday ? 'Aaj' : initialIsoDate),
      isoDate: initialIsoDate,
      status: isToday ? 'In Transit' : 'Scheduled',
      progressPercent: isToday ? 18 : 0,
      etaText: isToday ? 'Loading complete · Nikal rahi hai' : `${initialDateLabel} Subah 09:00 AM`,
      currentLocation: cleanPickupAddress
        ? `${cleanFrom} (${cleanPickupAddress})`
        : `${cleanFrom} Transport Nagar`,
      fareAmount: estimatedFare,
      material: material.trim() || 'Commercial Goods',
      weightTons,
      paymentMode: activePlanId ? 'Plan Credit' : 'Paid',
    };

    onConfirmBooking(newBooking);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111B21]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-truck-title"
    >
      <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#E9EDEF] max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 flex items-center justify-between gap-3 bg-[#075E54] text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="book-truck-title" className="text-base font-bold truncate">
                Truck Book Karo
              </h2>
              <p className="text-xs text-[#D9FDD3] truncate">
                SIM Fast Dispatch · Verified Drivers
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer shrink-0"
            aria-label="Close Booking Form"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          {/* Selected Date Banner */}
          <div className="rounded-xl bg-[#D9FDD3] border border-[#BBEBC0] px-3.5 py-2.5 flex items-center justify-between text-sm">
            <span className="font-semibold text-[#111B21] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#075E54]" />
              Booking Date
            </span>
            <span className="font-bold text-[#075E54] tabular-nums">
              {initialDateLabel} ({initialIsoDate})
            </span>
          </div>

          {/* Pickup & Drop */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="from-city" className="block text-xs font-bold text-[#54656F] mb-1">
                Kahan Se (Pickup)
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#008069] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="from-city"
                  type="text"
                  list="booking-city-list"
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                  required
                  className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-[#D1D7DB] bg-[#F0F2F5] focus:bg-white focus:border-[#008069] text-sm font-semibold text-[#111B21]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="to-city" className="block text-xs font-bold text-[#54656F] mb-1">
                Kahan Tak (Drop)
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-amber-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="to-city"
                  type="text"
                  list="booking-city-list"
                  value={toCity}
                  onChange={(e) => setToCity(e.target.value)}
                  required
                  className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-[#D1D7DB] bg-[#F0F2F5] focus:bg-white focus:border-[#008069] text-sm font-semibold text-[#111B21]"
                />
              </div>
            </div>

            <datalist id="booking-city-list">
              {POPULAR_CITIES.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>
          </div>

          {/* Truck Selector */}
          <div>
            <span className="block text-xs font-bold text-[#54656F] mb-2">
              Truck Type Chunein (Ton Capacity)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {TRUCK_OPTIONS.map((truck) => {
                const active = truck.id === selectedTruckId;
                return (
                  <button
                    key={truck.id}
                    type="button"
                    onClick={() => {
                      setSelectedTruckId(truck.id);
                      setWeightTons(truck.capacity);
                    }}
                    className={`min-h-[56px] p-2.5 rounded-xl border text-left transition-colors cursor-pointer flex items-center justify-between gap-2.5 ${
                      active
                        ? 'bg-[#D9FDD3] border-[#008069] ring-1 ring-[#008069]'
                        : 'bg-[#F0F2F5] border-[#E9EDEF] hover:border-[#008069]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {truck.imageUrl && (
                        <img
                          src={truck.imageUrl}
                          alt={truck.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-9 rounded-lg object-cover border border-[#D1D7DB] bg-white shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#111B21] truncate">{truck.name}</div>
                        <div className="text-xs text-[#54656F] truncate tabular-nums">
                          {truck.sizeFeet} · Rs {truck.baseFarePerKm}/km
                        </div>
                      </div>
                    </div>
                    {active && <CheckCircle2 className="w-5 h-5 text-[#008069] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Material */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label htmlFor="material-input" className="block text-xs font-bold text-[#54656F] mb-1">
                Saman (Material)
              </label>
              <input
                id="material-input"
                type="text"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                placeholder="Kirana, Cement, Pipes..."
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D1D7DB] bg-[#F0F2F5] focus:bg-white focus:border-[#008069] text-sm text-[#111B21]"
              />
            </div>
            <div>
              <label htmlFor="weight-input" className="block text-xs font-bold text-[#54656F] mb-1">
                Wajan
              </label>
              <input
                id="weight-input"
                type="text"
                value={weightTons}
                onChange={(e) => setWeightTons(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#D1D7DB] bg-[#F0F2F5] focus:bg-white focus:border-[#008069] text-sm text-[#111B21] tabular-nums"
              />
            </div>
          </div>

          {/* Complete Address Section (Below booking fields) */}
          <div className="rounded-2xl border border-[#E9EDEF] bg-[#F7F8FA] p-3.5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#075E54]">
              <Home className="w-4 h-4 text-[#008069] shrink-0" />
              <span>Complete Address (Pura Pata Dalein)</span>
            </div>

            <div>
              <label
                htmlFor="pickup-complete-address"
                className="block text-xs font-bold text-[#54656F] mb-1"
              >
                Pickup Complete Address ({fromCity || 'Pickup'})
              </label>
              <textarea
                id="pickup-complete-address"
                rows={2}
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                placeholder="Dukaan / Godown No., Gali / Market, Landmark, Pincode..."
                required
                className="w-full rounded-xl border border-[#D1D7DB] bg-white focus:border-[#008069] px-3 py-2 text-sm text-[#111B21] placeholder:text-[#667781]"
              />
            </div>

            <div>
              <label
                htmlFor="drop-complete-address"
                className="block text-xs font-bold text-[#54656F] mb-1"
              >
                Drop Complete Address ({toCity || 'Drop'})
              </label>
              <textarea
                id="drop-complete-address"
                rows={2}
                value={dropAddress}
                onChange={(e) => setDropAddress(e.target.value)}
                placeholder="Unloading Dukaan / Godown, Road / Area, Landmark, Pincode..."
                required
                className="w-full rounded-xl border border-[#D1D7DB] bg-white focus:border-[#008069] px-3 py-2 text-sm text-[#111B21] placeholder:text-[#667781]"
              />
            </div>
          </div>

          {/* Fare Summary */}
          <div className="rounded-xl bg-[#D9FDD3] border border-[#BBEBC0] p-3.5 flex items-center justify-between">
            <div>
              <div className="text-xs text-[#075E54] font-semibold">Estimated Bhada (All-Inclusive)</div>
              <div className="text-xl font-extrabold text-[#111B21] tabular-nums">
                Rs {estimatedFare.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="text-right text-xs font-semibold text-[#075E54]">
              {activePlanId
                ? 'No Advance Payment · Plan Benefit Active'
                : 'Instant Bilty Included'}
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-full bg-[#008069] hover:bg-[#075E54] active:scale-[0.99] text-white font-bold text-base px-4 py-3 cursor-pointer shadow-sm"
          >
            Confirm Truck Booking
          </button>
        </form>
      </div>
    </div>
  );
};
