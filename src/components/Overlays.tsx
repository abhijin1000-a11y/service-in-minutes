import React from 'react';
import { Bell, CheckCircle2, Crown, X } from 'lucide-react';
import { NotificationItem, SubscriptionPlan } from '../types';

interface NotificationsModalProps {
  isOpen: boolean;
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onSelectBooking?: (bookingId: string) => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  notifications,
  onClose,
  onMarkAllRead,
  onSelectBooking,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111B21]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-title"
    >
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#E9EDEF] max-h-[85vh] flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 flex items-center justify-between gap-2 bg-[#075E54] text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <h2 id="notifications-title" className="text-base font-bold">
              Notifications &amp; Alerts
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/15 cursor-pointer"
            aria-label="Close Notifications"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto divide-y divide-[#E9EDEF]">
          {notifications.map((item) => (
            <div key={item.id} className="py-3 first:pt-1 last:pb-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#111B21]">
                  {item.title}
                </span>
                <span className="text-[11px] text-[#008069] font-semibold shrink-0">{item.time}</span>
              </div>
              <p className="text-xs text-[#54656F] leading-relaxed">{item.message}</p>
              {item.bookingId && onSelectBooking && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectBooking(item.bookingId!);
                  }}
                  className="text-xs font-bold text-[#008069] hover:underline pt-1 cursor-pointer"
                >
                  Track {item.bookingId} →
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-[#E9EDEF] bg-[#F0F2F5] flex items-center gap-3">
          <button
            type="button"
            onClick={onMarkAllRead}
            className="flex-1 min-h-[44px] rounded-full border border-[#D1D7DB] bg-white hover:bg-[#E9EDEF] text-[#111B21] font-bold text-sm cursor-pointer"
          >
            Mark All Read
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[44px] rounded-full bg-[#008069] hover:bg-[#075E54] text-white font-bold text-sm cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

interface PlanCheckoutModalProps {
  plan: SubscriptionPlan | null;
  onClose: () => void;
  onConfirmPlan: (plan: SubscriptionPlan) => void;
}

export const PlanCheckoutModal: React.FC<PlanCheckoutModalProps> = ({
  plan,
  onClose,
  onConfirmPlan,
}) => {
  if (!plan) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111B21]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plan-checkout-title"
    >
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#E9EDEF] overflow-hidden">
        <div className="px-5 py-3.5 flex items-center justify-between gap-2 bg-[#075E54] text-white">
          <div className="flex items-center gap-2.5">
            {plan.isBestValue ? (
              <Crown className="w-5 h-5 text-amber-300" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#25D366]" />
            )}
            <h2 id="plan-checkout-title" className="text-base font-bold">
              Plan Confirm Karein
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/15 cursor-pointer"
            aria-label="Close Plan Confirmation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div
            className={`rounded-2xl p-4 border ${
              plan.isBestValue
                ? 'bg-amber-50 border-amber-300'
                : 'bg-[#D9FDD3] border-[#BBEBC0]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-lg font-extrabold text-[#111B21]">{plan.name}</div>
                <div className="text-sm font-bold text-[#075E54] mt-0.5">
                  {plan.quotaLabel}
                </div>
                <div className="text-xs text-[#54656F] mt-1">{plan.durationText}</div>
              </div>
              <div className="text-2xl font-extrabold text-[#111B21] tabular-nums">
                {plan.priceLabel}
              </div>
            </div>
            <p className="text-xs text-[#111B21] mt-3 pt-2.5 border-t border-[#E9EDEF]">
              {plan.highlightNote}
            </p>
          </div>

          <div className="text-xs text-[#54656F] space-y-1.5">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#008069] shrink-0" />
              <span>1. Priority Truck Find — sabse pehle verified truck allocation</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#008069] shrink-0" />
              <span>2. Plans ke anusar Bhada dene ki suvidha</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#008069] shrink-0" />
              <span>3. No Need of Advance Payment — booking par koi advance nahi</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#008069] shrink-0" />
              <span>4. Latest Mandi Rates (Pulses, Rice, Oil Grains, Spices)</span>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[46px] rounded-full border border-[#D1D7DB] bg-[#F0F2F5] hover:bg-[#E9EDEF] text-[#111B21] font-bold text-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirmPlan(plan)}
              className="flex-1 min-h-[46px] rounded-full bg-[#008069] hover:bg-[#075E54] text-white font-bold text-sm cursor-pointer shadow-xs"
            >
              Activate · {plan.priceLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
