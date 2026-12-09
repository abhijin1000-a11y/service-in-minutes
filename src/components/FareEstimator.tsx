import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Calculator,
  CheckCheck,
  Clock,
  MapPin,
  Route,
  Truck,
} from 'lucide-react';
import { POPULAR_CITIES, TRUCK_OPTIONS } from '../data/simData';
import { calculateFareQuote } from '../utils/fareCalculator';

interface FareEstimatorProps {
  activePlanId: string | null;
  onBookWithEstimate: (fromCity: string, toCity: string, truckId: string) => void;
}

export const FareEstimator: React.FC<FareEstimatorProps> = ({
  activePlanId,
  onBookWithEstimate,
}) => {
  const [sourceCity, setSourceCity] = useState('Jabalpur');
  const [destinationCity, setDestinationCity] = useState('Katni');
  const [truckId, setTruckId] = useState(TRUCK_OPTIONS[0].id);

  const quote = useMemo(
    () => calculateFareQuote(sourceCity, destinationCity, truckId, activePlanId),
    [sourceCity, destinationCity, truckId, activePlanId]
  );

  const handleSwapCities = () => {
    setSourceCity(destinationCity);
    setDestinationCity(sourceCity);
  };

  return (
    <section
      id="fare-estimator"
      aria-labelledby="fare-estimator-heading"
      className="space-y-2.5 pl-2 pr-2"
    >
      {/* Incoming WhatsApp Message Bubble: Fare Calculator Controls */}
      <div className="wa-bubble-in p-4 sm:p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold text-[#008069] mb-0.5">
              SIM Fare Calculator
            </div>
            <h2
              id="fare-estimator-heading"
              className="text-base sm:text-lg font-bold text-[#111B21] leading-snug"
            >
              Fare Estimator - Bhada Pata Karein
            </h2>
            <p className="text-xs sm:text-sm text-[#667781] mt-0.5">
              Booking se pehle turant truck rate aur distance dekhein
            </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#E7FCEB] text-[#008069] flex items-center justify-center shrink-0">
            <Calculator className="w-5 h-5" />
          </div>
        </div>

        {/* Inputs: Source City, Swap, Destination City */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2.5 items-end">
          <div>
            <label
              htmlFor="estimator-source-city"
              className="block text-xs font-bold text-[#54656F] mb-1"
            >
              Source City (Kahan Se)
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#008069] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="estimator-source-city"
                type="text"
                list="sim-city-suggestions"
                value={sourceCity}
                onChange={(e) => setSourceCity(e.target.value)}
                placeholder="e.g. Jabalpur"
                className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-[#D1D7DB] bg-[#F0F2F5] focus:bg-white focus:border-[#008069] text-sm font-semibold text-[#111B21] transition-colors"
              />
            </div>
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleSwapCities}
              aria-label="Swap source and destination city"
              className="w-11 h-11 rounded-full border border-[#D1D7DB] bg-[#F0F2F5] hover:bg-[#D9FDD3] hover:border-[#008069] text-[#54656F] hover:text-[#075E54] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          <div>
            <label
              htmlFor="estimator-destination-city"
              className="block text-xs font-bold text-[#54656F] mb-1"
            >
              Destination City (Kahan Tak)
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-amber-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="estimator-destination-city"
                type="text"
                list="sim-city-suggestions"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g. Katni"
                className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-[#D1D7DB] bg-[#F0F2F5] focus:bg-white focus:border-[#008069] text-sm font-semibold text-[#111B21] transition-colors"
              />
            </div>
          </div>

          <datalist id="sim-city-suggestions">
            {POPULAR_CITIES.map((city) => (
              <option key={city} value={city} />
            ))}
          </datalist>
        </div>

        {/* Truck Type Selection */}
        <div>
          <span className="block text-xs font-bold text-[#54656F] mb-2">
            Truck Type Chunein (Ton Capacity)
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {TRUCK_OPTIONS.map((truck) => {
              const isSelected = truck.id === truckId;
              return (
                <button
                  key={truck.id}
                  type="button"
                  onClick={() => setTruckId(truck.id)}
                  aria-pressed={isSelected}
                  className={`min-h-[54px] px-3 py-2 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-center ${
                    isSelected
                      ? 'bg-[#008069] text-white border-[#008069] shadow-xs'
                      : 'bg-[#F0F2F5] text-[#111B21] border-[#E9EDEF] hover:border-[#008069] hover:bg-[#E7FCEB]'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Truck
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected ? 'text-[#D9FDD3]' : 'text-[#008069]'
                      }`}
                    />
                    <span className="text-sm font-extrabold truncate tabular-nums">
                      {truck.name}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] tabular-nums mt-0.5 truncate ${
                      isSelected ? 'text-emerald-100' : 'text-[#667781]'
                    }`}
                  >
                    Rs {truck.baseFarePerKm}/km
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end text-[10px] text-[#667781] tabular-nums">
          <span>Rate Chart · Live</span>
        </div>
      </div>

      {/* Outgoing WhatsApp Mint Bubble: Instant Quote Reply */}
      <div className="ml-4 sm:ml-10 wa-bubble-out p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#B7EEAE]">
          <div>
            <div className="text-xs font-bold text-[#075E54]">
              Instant Fare Quote
            </div>
            <div className="text-base sm:text-lg font-extrabold text-[#111B21] mt-0.5">
              {quote.fromCity} se {quote.toCity}
              <span className="mx-1.5 text-[#54656F]" aria-hidden="true">·</span>
              <span className="text-[#075E54]">{quote.truck.name}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#54656F] mt-1 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Route className="w-3.5 h-3.5 text-[#008069]" />
                {quote.distanceKm} km
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#008069]" />
                ~{quote.estimatedHours} hrs transit
              </span>
              <span>Capacity: {quote.truck.capacity}</span>
            </div>
          </div>

          <div className="sm:text-right shrink-0">
            <div className="text-xs text-[#54656F]">Estimated Total</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#075E54] tabular-nums leading-tight">
              Rs {quote.totalFare.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Breakdown Line */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-[#111B21] tabular-nums">
          <div>
            <span className="text-[#54656F]">Base Loading:</span>{' '}
            <span className="font-bold">Rs {quote.baseCharge.toLocaleString('en-IN')}</span>
          </div>
          <div>
            <span className="text-[#54656F]">Distance ({quote.distanceKm} km):</span>{' '}
            <span className="font-bold">Rs {quote.distanceCharge.toLocaleString('en-IN')}</span>
          </div>
          <div>
            <span className="text-[#54656F]">Toll &amp; Permit:</span>{' '}
            <span className="font-bold">Rs {quote.tollAndPermit.toLocaleString('en-IN')}</span>
          </div>
          {quote.planDiscount > 0 && (
            <div className="col-span-2 sm:col-span-3 font-bold text-[#075E54]">
              Active Plan Discount Applied: - Rs {quote.planDiscount.toLocaleString('en-IN')}
            </div>
          )}
        </div>

        {/* WhatsApp Interactive Action Footer inside bubble */}
        <div className="pt-2 border-t border-[#B7EEAE] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onBookWithEstimate(quote.fromCity, quote.toCity, quote.truck.id)}
            className="flex-1 min-h-[44px] rounded-full bg-[#008069] hover:bg-[#075E54] active:scale-[0.99] text-white font-bold text-sm px-4 py-2 flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
          >
            <span>
              {quote.truck.name} Book Karein (Rs {quote.totalFare.toLocaleString('en-IN')})
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
          <span className="inline-flex items-center gap-1 text-[10px] text-[#54656F] shrink-0 self-end pb-0.5 tabular-nums">
            <span>Just now</span>
            <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />
          </span>
        </div>
      </div>
    </section>
  );
};
