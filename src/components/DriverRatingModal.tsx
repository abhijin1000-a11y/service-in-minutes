import React, { useEffect, useState } from 'react';
import { CheckCircle2, Star, Truck, X } from 'lucide-react';
import { Booking, DriverRating } from '../types';

interface DriverRatingModalProps {
  booking: Booking | null;
  onClose: () => void;
  onSubmitRating: (bookingId: string, rating: DriverRating) => void;
}

const STAR_LABELS: Record<number, string> = {
  1: '1 Star · Bahut Kharab',
  2: '2 Stars · Theek Nahi',
  3: '3 Stars · Theek Tha',
  4: '4 Stars · Achha Anubhav',
  5: '5 Stars · Bahut Badhiya!',
};

const QUICK_TAGS = [
  'Time par delivery',
  'Safe driving',
  'Polite vyavahar',
  'Saman surakshit',
  'Clean truck',
];

export const DriverRatingModal: React.FC<DriverRatingModalProps> = ({
  booking,
  onClose,
  onSubmitRating,
}) => {
  const [stars, setStars] = useState<number>(5);
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>(['Time par delivery']);
  const [feedback, setFeedback] = useState<string>('');

  useEffect(() => {
    if (booking) {
      if (booking.driverRating) {
        setStars(booking.driverRating.stars);
        setSelectedTags(booking.driverRating.tags);
        setFeedback(booking.driverRating.feedback);
      } else {
        setStars(5);
        setSelectedTags(['Time par delivery']);
        setFeedback('');
      }
    }
  }, [booking]);

  if (!booking) return null;

  const activeStarDisplay = hoveredStar ?? stars;

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ratedAt = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });
    onSubmitRating(booking.id, {
      stars,
      feedback: feedback.trim(),
      tags: selectedTags,
      ratedAt,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111B21]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rate-driver-title"
    >
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#E9EDEF] max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 flex items-center justify-between gap-3 bg-[#075E54] text-white">
          <div className="min-w-0">
            <h2 id="rate-driver-title" className="text-base font-bold truncate">
              Rate Your Driver · {booking.id}
            </h2>
            <p className="text-xs text-[#D9FDD3] truncate">
              {booking.routeLabel} · {booking.truckType}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer shrink-0"
            aria-label="Close Driver Rating"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          {/* Driver & Truck Photo Info */}
          <div className="rounded-2xl bg-[#F0F2F5] border border-[#E9EDEF] p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-[#E7FCEB] text-[#008069] flex items-center justify-center shrink-0 border-2 border-[#25D366]">
                {booking.driverPhotoUrl ? (
                  <img
                    src={booking.driverPhotoUrl}
                    alt={`Driver ${booking.driverName}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Truck className="w-6 h-6" />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-[#111B21] truncate">
                  {booking.driverName}
                </div>
                <div className="text-xs font-mono-num text-[#54656F] mt-0.5 truncate">
                  {booking.truckType} · {booking.vehicleNumber}
                </div>
              </div>
            </div>
            {booking.truckPhotoUrl && (
              <img
                src={booking.truckPhotoUrl}
                alt={booking.truckType}
                referrerPolicy="no-referrer"
                className="w-16 h-11 rounded-lg object-cover border border-[#D1D7DB] bg-white shrink-0"
              />
            )}
          </div>

          {/* 1-5 Star Selector */}
          <div className="text-center space-y-2">
            <div className="text-xs font-bold text-[#54656F]">
              Delivery kaisi rahi? (1 se 5 Star chunein)
            </div>
            <div
              className="flex items-center justify-center gap-2"
              role="radiogroup"
              aria-label="Driver star rating"
            >
              {[1, 2, 3, 4, 5].map((value) => {
                const filled = value <= activeStarDisplay;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={stars === value}
                    aria-label={`${value} star`}
                    onMouseEnter={() => setHoveredStar(value)}
                    onMouseLeave={() => setHoveredStar(null)}
                    onClick={() => setStars(value)}
                    className="w-12 h-12 rounded-full flex items-center justify-center hover:bg-amber-50 active:scale-95 transition-all cursor-pointer"
                  >
                    <Star
                      className={`w-8 h-8 transition-colors ${
                        filled
                          ? 'text-amber-500 fill-amber-400'
                          : 'text-[#D1D7DB] fill-[#F0F2F5]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <div className="text-sm font-bold text-[#008069]">
              {STAR_LABELS[activeStarDisplay]}
            </div>
          </div>

          {/* Quick Feedback Tags */}
          <div>
            <span className="block text-xs font-bold text-[#54656F] mb-2">
              Kya Achha Laga? (Optional)
            </span>
            <div className="flex flex-wrap gap-2">
              {QUICK_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    aria-pressed={active}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-full border text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#008069] text-white border-[#008069]'
                        : 'bg-[#F0F2F5] text-[#111B21] border-[#D1D7DB] hover:border-[#008069]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Written Feedback */}
          <div>
            <label
              htmlFor="driver-feedback-input"
              className="block text-xs font-bold text-[#54656F] mb-1"
            >
              Apna Feedback Likhein (Optional)
            </label>
            <textarea
              id="driver-feedback-input"
              rows={3}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Driver ke vyavahar, samay aur saman ki suraksha ke baare mein likhein..."
              className="w-full rounded-2xl border border-[#D1D7DB] bg-[#F0F2F5] focus:bg-white focus:border-[#008069] p-3 text-sm text-[#111B21]"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-full bg-[#008069] hover:bg-[#075E54] active:scale-[0.99] text-white font-bold text-sm px-4 py-3 flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Submit {stars}-Star Rating</span>
          </button>
        </form>
      </div>
    </div>
  );
};
