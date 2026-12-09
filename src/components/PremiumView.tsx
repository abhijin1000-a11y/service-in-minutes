import React, { useEffect, useState } from 'react';
import {
  CheckCheck,
  CheckCircle2,
  Crown,
  IndianRupee,
  MessageCircle,
  ShieldCheck,
  Truck,
  Users,
  Wheat,
  Zap,
} from 'lucide-react';
import { SubscriptionPlan } from '../types';
import { MandiRatesGroupModal } from './MandiRatesGroupModal';
import { SubscriptionSection } from './SubscriptionSection';

interface PremiumViewProps {
  plans: SubscriptionPlan[];
  activePlan: SubscriptionPlan | null;
  activePlanId: string | null;
  onChoosePlan: (plan: SubscriptionPlan) => void;
}

const PREMIUM_FEATURES = [
  {
    num: '1',
    title: 'Priority Truck Find',
    desc: 'Sabse pehle aur turant nazdeeki verified truck allocation — peak mandi season mein bhi zero waiting.',
    icon: Zap,
  },
  {
    num: '2',
    title: 'Plans Ke Anusar Bhada Dene Ki Suvidha',
    desc: 'Aapke active subscription plan slab ke hisaab se special discounted rates aur flexible payment suvidha.',
    icon: IndianRupee,
  },
  {
    num: '3',
    title: 'No Need Of Advance Payment',
    desc: 'Truck book karte waqt koi advance token ya upfront deposit dene ki zarurat nahi — bilty aur delivery par bhada dein.',
    icon: ShieldCheck,
  },
  {
    num: '4',
    title: 'Latest Mandi Rates of All Commodities',
    desc: 'Rozana taza mandi bhav — Pulses (Dalhan), Rice (Chawal), Oil & Grains (Tilhan/Anaj), aur Spices (Masale) ke live rates.',
    icon: Wheat,
  },
] as const;

export const PremiumView: React.FC<PremiumViewProps> = ({
  plans,
  activePlan,
  activePlanId,
  onChoosePlan,
}) => {
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isGroupJoined, setIsGroupJoined] = useState<boolean>(() => {
    try {
      const raw = window.localStorage.getItem('sim_mandi_group_joined_v1');
      return raw !== null ? (JSON.parse(raw) as boolean) : true;
    } catch {
      return true;
    }
  });
  const [hasOpenedGroup, setHasOpenedGroup] = useState<boolean>(() => {
    try {
      const raw = window.localStorage.getItem('sim_mandi_group_opened_v1');
      return raw !== null ? (JSON.parse(raw) as boolean) : false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('sim_mandi_group_joined_v1', JSON.stringify(isGroupJoined));
      window.localStorage.setItem('sim_mandi_group_opened_v1', JSON.stringify(hasOpenedGroup));
    } catch {
      // Ignore storage quota errors
    }
  }, [isGroupJoined, hasOpenedGroup]);

  return (
    <div className="space-y-4">
      {/* Premium Hero Banner (WhatsApp Business Premium Style) */}
      <div className="rounded-2xl bg-[#075E54] text-white p-5 shadow-sm space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[11px] font-extrabold uppercase tracking-wide">
              <Crown className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
              SIM Premium Membership
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold mt-2 leading-tight">
              Premium Subscription Plans &amp; Suvidhayein
            </h1>
            <p className="text-xs sm:text-sm text-[#D9FDD3] mt-1">
              Vyapari aur fleet owners ke liye Priority Truck, Zero Advance aur Live Mandi Rates
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0">
            <Crown className="w-6 h-6 text-amber-300 fill-amber-300" />
          </div>
        </div>

        {activePlan && (
          <div className="rounded-xl bg-[#D9FDD3] text-[#075E54] px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
            <span className="font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#008069] shrink-0" />
              Active Plan: {activePlan.name} ({activePlan.quotaLabel})
            </span>
            <span className="font-extrabold tabular-nums">{activePlan.priceLabel}</span>
          </div>
        )}
      </div>

      {/* WhatsApp Group Option: Service in Minutes - Mandi Rates (Same to Same WhatsApp Group Pattern) */}
      <div className="bg-white rounded-2xl border border-[#E9EDEF] shadow-xs overflow-hidden">
        <div className="px-4 py-2.5 bg-[#F0F2F5] border-b border-[#E9EDEF] flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[#075E54] flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#008069]" />
            WHATSAPP MANDI GROUP · PREMIUM ACCESS
          </span>
          <span className="text-[11px] font-bold text-[#008069] tabular-nums">
            2,456 members
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setHasOpenedGroup(true);
            setIsGroupModalOpen(true);
          }}
          className="w-full px-4 py-3.5 flex items-center gap-3.5 text-left hover:bg-[#F7F8FA] active:bg-[#F0F2F5] transition-colors cursor-pointer"
        >
          {/* WhatsApp Group Avatar */}
          <div className="relative w-13 h-13 rounded-full bg-[#00A884] text-white flex items-center justify-center shrink-0 shadow-xs">
            <Wheat className="w-6 h-6" />
          </div>

          {/* Group Name & Latest Message Preview */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[15px] font-extrabold text-[#111B21] truncate">
                  Service in Minutes - Mandi Rates
                </span>
                <CheckCheck className="w-4 h-4 text-[#53BDEB] shrink-0" />
              </div>
              <span
                className={`text-[11px] font-bold shrink-0 tabular-nums ${
                  hasOpenedGroup ? 'text-[#667781]' : 'text-[#25D366]'
                }`}
              >
                01:40 PM
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 mt-1">
              <p className="text-xs sm:text-[13px] text-[#667781] truncate">
                <span className="font-semibold text-[#111B21]">Indore Mandi:</span> सोयाबीन ₹4,820 (▲ 1.8%) · चना ₹5,450 · गेहूँ ₹2,675...
              </p>
              {!hasOpenedGroup ? (
                <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#25D366] text-white text-[11px] font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                  14
                </span>
              ) : (
                <span className="text-[11px] font-bold text-[#008069] shrink-0">
                  {isGroupJoined ? 'Joined' : 'Open'}
                </span>
              )}
            </div>
          </div>
        </button>

        <div className="px-4 pb-3.5 pt-0.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-[#667781]">
            Click karein — Bilkul WhatsApp Group jaisa live mandi bhav chat khulega
          </span>
          <button
            type="button"
            onClick={() => {
              setHasOpenedGroup(true);
              setIsGroupModalOpen(true);
            }}
            className="min-h-[40px] px-4 py-1.5 rounded-full bg-[#00A884] hover:bg-[#008069] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Open Mandi Rates Group</span>
          </button>
        </div>
      </div>

      {/* 4 Premium Features Highlight Card (WhatsApp Incoming Bubble) */}
      <div className="pl-2">
        <div className="wa-bubble-in p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold text-[#008069]">
                SIM PREMIUM BENEFITS
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#111B21]">
                Premium Plans Mein Kya-Kya Suvidha Milegi?
              </h2>
            </div>
            <Truck className="w-5 h-5 text-[#008069] shrink-0" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PREMIUM_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.num}
                  className="rounded-xl bg-[#F0F2F5] border border-[#E9EDEF] p-3.5 flex items-start gap-3"
                >
                  <div className="w-10 h-10 rounded-full bg-[#D9FDD3] text-[#075E54] flex items-center justify-center shrink-0 font-extrabold text-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-[#111B21] leading-snug">
                      {feat.num}. {feat.title}
                    </div>
                    <p className="text-xs text-[#54656F] mt-1 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-1 text-[10px] text-[#667781]">
            <span>All 4 Premium Benefits Included</span>
            <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />
          </div>
        </div>
      </div>

      {/* Centered WhatsApp Divider before 7 Subscription Plans */}
      <div className="flex justify-center">
        <span className="px-3 py-1 rounded-lg bg-white/95 text-[#54656F] text-[11px] font-bold shadow-2xs uppercase tracking-wide">
          SUBSCRIPTION PLANS · CHOOSE YOUR SLAB
        </span>
      </div>

      {/* 7-Slab Subscription Plans */}
      <SubscriptionSection
        plans={plans}
        activePlanId={activePlanId}
        onChoosePlan={onChoosePlan}
      />

      {/* WhatsApp Group Chat Modal for Service in Minutes - Mandi Rates */}
      <MandiRatesGroupModal
        isOpen={isGroupModalOpen}
        isJoined={isGroupJoined}
        onToggleJoin={() => setIsGroupJoined((prev) => !prev)}
        onClose={() => setIsGroupModalOpen(false)}
      />
    </div>
  );
};
