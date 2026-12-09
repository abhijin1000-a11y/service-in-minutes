import React from 'react';
import { CheckCheck, CheckCircle2, Crown, ShieldCheck } from 'lucide-react';
import { SubscriptionPlan } from '../types';

interface SubscriptionSectionProps {
  plans: SubscriptionPlan[];
  activePlanId: string | null;
  onChoosePlan: (plan: SubscriptionPlan) => void;
}

export const SubscriptionSection: React.FC<SubscriptionSectionProps> = ({
  plans,
  activePlanId,
  onChoosePlan,
}) => {
  return (
    <section
      aria-labelledby="subscription-heading"
      className="px-2"
    >
      <div className="wa-bubble-in p-4 sm:p-5 space-y-3.5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold text-[#008069] mb-0.5">
              SIM Business Catalog
            </div>
            <h2
              id="subscription-heading"
              className="text-base sm:text-lg font-bold text-[#111B21] leading-snug"
            >
              Monthly Subscription Plans
            </h2>
            <p className="text-xs sm:text-sm text-[#667781] mt-0.5">
              Har truck booking par bachat · 7 easy slabs
            </p>
          </div>
          <span className="text-xs font-semibold text-[#008069] flex items-center gap-1 shrink-0">
            <ShieldCheck className="w-4 h-4" />
            GST Invoice
          </span>
        </div>

        {/* 4 Key Premium Suvidhayein Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
          {[
            '1. Priority Truck Find',
            '2. Plan Anusar Bhada Suvidha',
            '3. No Advance Payment Needed',
            '4. Latest Mandi Rates (Dal, Rice, Oil, Spices)',
          ].map((benefit) => (
            <div
              key={benefit}
              className="rounded-xl bg-[#E7FCEB] border border-[#BBEBC0] px-3 py-2 font-bold text-[#075E54] flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#008069] shrink-0" />
              <span className="leading-snug">{benefit}</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {plans.map((plan) => {
            const isCurrent = activePlanId === plan.id;
            const isSpecial = Boolean(plan.isBestValue);

            if (isSpecial) {
              return (
                <article
                  key={plan.id}
                  className="sm:col-span-2 lg:col-span-3 relative rounded-2xl bg-gradient-to-br from-amber-100 via-amber-50 to-yellow-100 border-2 border-amber-400 p-4 sm:p-5 shadow-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-amber-900 font-extrabold text-base sm:text-lg">
                          <Crown className="w-5 h-5 text-amber-600 fill-amber-400 shrink-0" />
                          <span>{plan.name}</span>
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-900 text-amber-50 text-[11px] font-extrabold tracking-wide uppercase">
                          BEST VALUE
                        </span>
                        {isCurrent && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#075E54]">
                            <CheckCircle2 className="w-4 h-4" />
                            Active Plan
                          </span>
                        )}
                      </div>

                      <p className="text-sm sm:text-base font-bold text-amber-950">
                        {plan.quotaLabel}
                        <span className="mx-2 text-amber-700" aria-hidden="true">·</span>
                        <span className="font-normal text-amber-900">{plan.durationText}</span>
                      </p>
                      <p className="text-xs sm:text-sm text-amber-900/90">
                        {plan.highlightNote}
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                      <div className="text-left sm:text-right">
                        <div className="text-2xl sm:text-3xl font-extrabold text-amber-950 tabular-nums leading-none">
                          {plan.priceLabel}
                        </div>
                        <div className="text-[11px] font-medium text-amber-800 mt-1">
                          All India &amp; MP Permit Ready
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onChoosePlan(plan)}
                        className="min-h-[44px] px-5 py-2.5 rounded-full bg-amber-900 hover:bg-amber-950 active:scale-[0.98] text-white font-bold text-sm transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
                      >
                        {isCurrent ? 'Selected Plan' : 'Choose Plan'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            }

            return (
              <article
                key={plan.id}
                className={`rounded-2xl p-4 border transition-colors flex flex-col justify-between gap-3 ${
                  isCurrent
                    ? 'bg-[#D9FDD3] border-[#008069] ring-1 ring-[#008069]'
                    : 'bg-[#F0F2F5] border-[#E9EDEF] hover:border-[#008069] hover:bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-[#111B21]">
                        {plan.name}
                      </h3>
                      {isCurrent && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#008069]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[#008069] mt-0.5">
                      {plan.quotaLabel}
                    </p>
                    <p className="text-xs text-[#667781] mt-1">
                      {plan.highlightNote}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-lg font-extrabold text-[#111B21] tabular-nums whitespace-nowrap">
                      {plan.priceLabel}
                    </div>
                    <div className="text-[11px] text-[#667781] mt-0.5 whitespace-nowrap">
                      {plan.durationText}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onChoosePlan(plan)}
                  className={`w-full min-h-[44px] rounded-full font-bold text-sm px-4 py-2 transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-white text-[#075E54] border border-[#008069] hover:bg-[#E7FCEB]'
                      : 'bg-[#008069] hover:bg-[#075E54] active:scale-[0.99] text-white'
                  }`}
                >
                  {isCurrent ? 'Plan Active' : 'Choose Plan'}
                </button>
              </article>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-1 text-[10px] text-[#667781]">
          <span>Catalog · 7 Plans</span>
          <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />
        </div>
      </div>
    </section>
  );
};
