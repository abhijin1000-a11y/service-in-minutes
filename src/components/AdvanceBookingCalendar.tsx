import React, { useMemo } from 'react';
import { ArrowRight, CalendarDays, CheckCheck } from 'lucide-react';

interface AdvanceBookingCalendarProps {
  selectedIsoDate: string;
  onSelectDate: (isoDate: string, label: string) => void;
  onBookForSelectedDate: (isoDate: string, label: string) => void;
}

interface DayEntry {
  iso: string;
  dayNum: string;
  monthShort: string;
  weekdayShort: string;
  quickLabel: string;
  offset: number;
}

export const AdvanceBookingCalendar: React.FC<AdvanceBookingCalendarProps> = ({
  selectedIsoDate,
  onSelectDate,
  onBookForSelectedDate,
}) => {
  const days = useMemo<DayEntry[]>(() => {
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    const list: DayEntry[] = [];
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    for (let i = 0; i < 30; i += 1) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const iso = `${yyyy}-${mm}-${dd}`;
      const dayNum = String(d.getDate());
      const monthShort = months[d.getMonth()];
      const weekdayShort = weekdays[d.getDay()];
      let quickLabel = `${dayNum} ${monthShort}`;
      if (i === 0) quickLabel = 'Aaj';
      if (i === 1) quickLabel = 'Kal';
      if (i === 2) quickLabel = 'Parso';

      list.push({
        iso,
        dayNum,
        monthShort,
        weekdayShort,
        quickLabel,
        offset: i,
      });
    }
    return list;
  }, []);

  const selectedDay = days.find((d) => d.iso === selectedIsoDate) ?? days[0];

  return (
    <section
      aria-labelledby="advance-booking-heading"
      className="px-2"
    >
      <div className="wa-bubble-in p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3 mb-3.5">
          <div>
            <div className="text-[11px] font-bold text-[#008069] mb-0.5">
              SIM Advance Dispatch
            </div>
            <h2
              id="advance-booking-heading"
              className="text-base sm:text-lg font-bold text-[#111B21] leading-snug text-balance"
            >
              Advance Booking - Kal / Parso Ki Booking Aaj Hi Karo
            </h2>
            <p className="text-xs sm:text-sm text-[#667781] mt-0.5">
              Rate lock karein aur time par truck payein
            </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#E7FCEB] text-[#008069] flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
        </div>

        {/* Quick Buttons: Aaj, Kal, Parso */}
        <div className="grid grid-cols-3 gap-2.5 mb-4">
          {days.slice(0, 3).map((d) => {
            const isSelected = selectedDay.iso === d.iso;
            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => onSelectDate(d.iso, d.quickLabel)}
                className={`min-h-[48px] px-3 py-2 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center ${
                  isSelected
                    ? 'bg-[#008069] text-white border-[#008069] shadow-xs'
                    : 'bg-[#F0F2F5] text-[#111B21] border-[#E9EDEF] hover:border-[#008069] hover:bg-[#E7FCEB]'
                }`}
              >
                <span className="text-sm font-bold leading-tight">{d.quickLabel}</span>
                <span
                  className={`text-[11px] tabular-nums mt-0.5 ${
                    isSelected ? 'text-[#D9FDD3]' : 'text-[#667781]'
                  }`}
                >
                  {d.dayNum} {d.monthShort}
                </span>
              </button>
            );
          })}
        </div>

        {/* Custom Date - 1 Mahine Tak (Next 30 Days Calendar Picker) */}
        <div className="rounded-xl bg-[#F0F2F5] border border-[#E9EDEF] p-3.5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[#111B21]">
                Custom Date - 1 Mahine Tak
              </h3>
              <p className="text-xs font-semibold text-[#008069]">
                Agle 30 din uplabdh
              </p>
            </div>
            <span className="text-xs font-semibold text-[#54656F] tabular-nums shrink-0">
              Selected: {selectedDay.dayNum} {selectedDay.monthShort} ({selectedDay.quickLabel})
            </span>
          </div>

          {/* 30-day calendar grid */}
          <div
            role="grid"
            aria-label="Next 30 days availability calendar"
            className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 gap-1.5"
          >
            {days.map((d) => {
              const isSelected = selectedDay.iso === d.iso;
              return (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => onSelectDate(d.iso, d.quickLabel)}
                  aria-pressed={isSelected}
                  aria-label={`${d.weekdayShort} ${d.dayNum} ${d.monthShort}`}
                  className={`min-h-[44px] rounded-xl border flex flex-col items-center justify-center py-1 px-1 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#008069] text-white border-[#008069] font-bold shadow-xs'
                      : 'bg-white text-[#111B21] border-[#E9EDEF] hover:border-[#008069] hover:bg-[#E7FCEB]'
                  }`}
                >
                  <span
                    className={`text-[10px] leading-none ${
                      isSelected ? 'text-[#D9FDD3]' : 'text-[#667781]'
                    }`}
                  >
                    {d.weekdayShort}
                  </span>
                  <span className="text-sm font-bold tabular-nums leading-tight mt-0.5">
                    {d.dayNum}
                  </span>
                  <span
                    className={`text-[9px] leading-none mt-0.5 ${
                      isSelected ? 'text-[#D9FDD3]' : 'text-[#667781]'
                    }`}
                  >
                    {d.monthShort}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onBookForSelectedDate(selectedDay.iso, selectedDay.quickLabel)}
            className="mt-3.5 w-full min-h-[46px] rounded-full bg-[#008069] hover:bg-[#075E54] active:scale-[0.99] text-white font-bold text-sm px-4 py-2.5 flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
          >
            <span>
              {selectedDay.quickLabel} ({selectedDay.dayNum} {selectedDay.monthShort}) Ke Liye Truck Book Karein
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-1 mt-2 text-[10px] text-[#667781]">
          <span>30-Day Calendar</span>
          <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />
        </div>
      </div>
    </section>
  );
};
