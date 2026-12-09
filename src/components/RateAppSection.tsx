import React, { useEffect, useState } from 'react';
import { CheckCheck, CheckCircle2, Edit3, HeartHandshake, Star } from 'lucide-react';
import { AppRating } from '../types';

interface RateAppSectionProps {
  id?: string;
  appRating: AppRating | null;
  onSubmitAppRating: (rating: AppRating) => void;
}

const APP_STAR_LABELS: Record<number, string> = {
  1: '1 Star · Sudhar ki Zarurat',
  2: '2 Stars · Theek Nahi Laga',
  3: '3 Stars · Achha Hai',
  4: '4 Stars · Bahut Badhiya',
  5: '5 Stars · Ekdum Shandaar!',
};

const APP_QUICK_TAGS = [
  'Fast Truck Booking',
  'Sahi Bhada Estimator',
  'Live GPS Tracking',
  'Easy Bilty & Wallet',
  'Mandi Rates Useful',
];

export const RateAppSection: React.FC<RateAppSectionProps> = ({
  id = 'rate-the-app',
  appRating,
  onSubmitAppRating,
}) => {
  const [stars, setStars] = useState<number>(appRating?.stars ?? 5);
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>(
    appRating?.tags ?? ['Fast Truck Booking']
  );
  const [feedback, setFeedback] = useState<string>(appRating?.feedback ?? '');
  const [isEditing, setIsEditing] = useState<boolean>(!appRating);

  useEffect(() => {
    if (appRating) {
      setStars(appRating.stars);
      setSelectedTags(appRating.tags);
      setFeedback(appRating.feedback);
    }
  }, [appRating]);

  const activeStarDisplay = hoveredStar ?? stars;

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ratedAt = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    onSubmitAppRating({
      stars,
      feedback: feedback.trim(),
      tags: selectedTags,
      ratedAt: `Aaj, ${ratedAt}`,
    });
    setIsEditing(false);
  };

  return (
    <section id={id} aria-labelledby="rate-app-heading" className="space-y-3 pt-1">
      {/* Centered WhatsApp Divider */}
      <div className="flex justify-center">
        <span className="px-3 py-1 rounded-lg bg-white/95 text-[#54656F] text-[11px] font-bold shadow-2xs tracking-wide">
          RATE THE APP · AAPKI RAAY
        </span>
      </div>

      {/* Incoming WhatsApp Bubble: Prompt / Form */}
      <div className="pl-2">
        <div className="wa-bubble-in p-4 sm:p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-11 h-11 rounded-full bg-[#E7FCEB] text-[#008069] flex items-center justify-center shrink-0">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2
                  id="rate-app-heading"
                  className="text-base sm:text-lg font-extrabold text-[#111B21] leading-snug"
                >
                  SIM App Kaisa Laga? Rate the App
                </h2>
                <p className="text-xs sm:text-sm text-[#667781] mt-0.5 tabular-nums">
                  4.8/5 Average · 2,400+ Vyapari &amp; Transporter Reviews
                </p>
              </div>
            </div>
          </div>

          {isEditing || !appRating ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Interactive 1-5 Star Selector */}
              <div className="rounded-xl bg-[#F0F2F5] border border-[#E9EDEF] p-3.5 text-center space-y-2">
                <div className="text-xs font-bold text-[#54656F]">
                  1 se 5 Star chunein aur apna anubhav batayein
                </div>
                <div
                  className="flex items-center justify-center gap-1.5 sm:gap-2"
                  role="radiogroup"
                  aria-label="Rate the SIM App from 1 to 5 stars"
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
                        className="w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center hover:bg-amber-50 active:scale-95 transition-transform cursor-pointer"
                      >
                        <Star
                          className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                            filled
                              ? 'text-amber-500 fill-amber-400'
                              : 'text-[#D1D7DB] fill-white'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                <div className="text-sm font-bold text-[#008069]">
                  {APP_STAR_LABELS[activeStarDisplay]}
                </div>
              </div>

              {/* Feature Tag Toggles */}
              <div>
                <span className="block text-xs font-bold text-[#54656F] mb-2">
                  Kya Sabse Achha Laga? (Optional)
                </span>
                <div className="flex flex-wrap gap-2">
                  {APP_QUICK_TAGS.map((tag) => {
                    const active = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        aria-pressed={active}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-full border text-xs font-bold transition-colors cursor-pointer ${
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

              {/* Optional Text Feedback */}
              <div>
                <label
                  htmlFor="app-rating-feedback"
                  className="block text-xs font-bold text-[#54656F] mb-1"
                >
                  Sujhav ya Review Likhein (Optional)
                </label>
                <textarea
                  id="app-rating-feedback"
                  rows={2}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="App ko aur behtar banane ke liye apna sujhav likhein..."
                  className="w-full rounded-xl border border-[#D1D7DB] bg-[#F0F2F5] focus:bg-white focus:border-[#008069] p-3 text-sm text-[#111B21] placeholder:text-[#667781]"
                />
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="submit"
                  className="flex-1 min-h-[46px] rounded-full bg-[#008069] hover:bg-[#075E54] active:scale-[0.99] text-white font-bold text-sm px-5 py-2.5 flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {appRating ? `Update ${stars}-Star Rating` : `Submit ${stars}-Star Rating`}
                  </span>
                </button>
                {appRating && (
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="min-h-[46px] rounded-full border border-[#D1D7DB] bg-[#F0F2F5] hover:bg-[#E9EDEF] text-[#111B21] font-bold text-sm px-4 py-2.5 cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          ) : (
            <div className="text-xs sm:text-sm text-[#54656F] flex items-center justify-between gap-3">
              <span>Dhanyavaad! Aapki rating SIM team tak pahunch gayi hai.</span>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="min-h-[40px] px-3.5 py-1.5 rounded-full border border-[#BBEBC0] bg-[#E7FCEB] hover:bg-[#D9FDD3] text-[#075E54] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Rating</span>
              </button>
            </div>
          )}

          <div className="flex items-center justify-end gap-1 text-[10px] text-[#667781]">
            <span>Verified User Feedback</span>
            <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />
          </div>
        </div>
      </div>

      {/* Outgoing WhatsApp Confirmation Bubble once Submitted */}
      {appRating && !isEditing && (
        <div className="pr-2 ml-4 sm:ml-12">
          <div className="wa-bubble-out p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-4 h-4 ${
                      n <= appRating.stars
                        ? 'text-amber-500 fill-amber-400'
                        : 'text-[#8696A0]/40 fill-transparent'
                    }`}
                  />
                ))}
                <span className="text-xs font-extrabold text-[#075E54] ml-1.5 tabular-nums">
                  {appRating.stars}/5 · {APP_STAR_LABELS[appRating.stars]}
                </span>
              </div>
            </div>

            {(appRating.tags.length > 0 || appRating.feedback) && (
              <p className="text-xs sm:text-sm text-[#111B21] leading-relaxed">
                {appRating.tags.join(' · ')}
                {appRating.feedback ? ` — "${appRating.feedback}"` : ''}
              </p>
            )}

            <div className="flex items-center justify-end gap-1 text-[10px] text-[#54656F] tabular-nums">
              <span>{appRating.ratedAt}</span>
              <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
