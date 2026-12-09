import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BellOff,
  CheckCheck,
  Info,
  LogOut,
  Send,
  ShieldCheck,
  Users,
  Wheat,
} from 'lucide-react';
import { MANDI_RATES } from '../data/simData';

export interface MandiGroupMessage {
  id: string;
  senderName: string;
  senderColorClass: string;
  isSelf?: boolean;
  isAdmin?: boolean;
  text: string;
  rates?: {
    name: string;
    mandi: string;
    price: string;
    change: string;
    up: boolean;
  }[];
  time: string;
}

interface MandiRatesGroupModalProps {
  isOpen: boolean;
  isJoined: boolean;
  onToggleJoin: () => void;
  onClose: () => void;
}

const INITIAL_GROUP_MESSAGES: MandiGroupMessage[] = [
  {
    id: 'mg-1',
    senderName: 'SIM Mandi Admin',
    senderColorClass: 'text-[#008069]',
    isAdmin: true,
    text: 'Namaste Vyapari Bhaiyon! Service in Minutes - Mandi Rates WhatsApp Group mein aapka swagat hai. Yahan aapko rozana sabhi mandiyon ke taza Anaj, Dalhan, Chawal, Tilhan aur Masalon ke bhav milenge.',
    time: '08:45 AM',
  },
  {
    id: 'mg-2',
    senderName: 'Delhi & Raipur Mandi Desk',
    senderColorClass: 'text-[#0369A1]',
    isAdmin: true,
    text: 'Aaj ke Morning Anaj & Rice Bhav (₹ / Quintal):',
    rates: [
      { name: 'गेहूँ (Gehun / Wheat)', mandi: 'Delhi Mandi', price: '₹2,675', change: '1.2%', up: true },
      { name: 'चावल (Chawal / Rice)', mandi: 'Raipur Mandi', price: '₹3,420', change: '0.8%', up: true },
      { name: 'मसूर (Masoor)', mandi: 'Delhi Mandi', price: '₹6,400', change: '0.4%', up: true },
    ],
    time: '09:30 AM',
  },
  {
    id: 'mg-3',
    senderName: 'Indore, Jaipur & Jalgaon Desk',
    senderColorClass: 'text-[#B45309]',
    text: 'MP & Rajasthan Mandi Update — Soyabean aur Chana mein tezi:',
    rates: [
      { name: 'सोयाबीन (Soyabean)', mandi: 'Indore Mandi', price: '₹4,820', change: '1.8%', up: true },
      { name: 'चना (Chana / Gram)', mandi: 'Indore Mandi', price: '₹5,450', change: '1.1%', up: true },
      { name: 'सरसों (Sarso / Mustard)', mandi: 'Jaipur Mandi', price: '₹5,650', change: '1.0%', up: true },
      { name: 'बाजरा (Bajra)', mandi: 'Jaipur Mandi', price: '₹2,380', change: '1.5%', up: true },
      { name: 'मक्का (Makka / Maize)', mandi: 'Jalgaon Mandi', price: '₹2,250', change: '0.5%', up: false },
      { name: 'मूंग (Moong)', mandi: 'Jalgaon Mandi', price: '₹7,200', change: '0.7%', up: false },
      { name: 'जौ (Jau / Barley)', mandi: 'Indore Mandi', price: '₹2,150', change: '0.3%', up: false },
    ],
    time: '11:15 AM',
  },
  {
    id: 'mg-4',
    senderName: 'Akola & Nashik Krishi Desk',
    senderColorClass: 'text-[#7C3AED]',
    text: 'Maharashtra Mandi Rates — Tur, Kapas, Jowar & Ragi:',
    rates: [
      { name: 'तूर / अरहर (Tur / Arhar)', mandi: 'Akola Mandi', price: '₹7,850', change: '0.9%', up: true },
      { name: 'कपास (Kapas / Cotton)', mandi: 'Akola Mandi', price: '₹7,210', change: '0.5%', up: true },
      { name: 'ज्वार (Jowar / Sorghum)', mandi: 'Akola Mandi', price: '₹3,100', change: '0.6%', up: true },
      { name: 'रागी (Ragi / Finger Millet)', mandi: 'Nashik Mandi', price: '₹3,850', change: '2.1%', up: true },
    ],
    time: '12:50 PM',
  },
  {
    id: 'mg-5',
    senderName: 'Spices & Dalhan Desk',
    senderColorClass: 'text-[#0F766E]',
    text: 'Spices, Basmati Rice & Oil Grains Special Bhav:',
    rates: MANDI_RATES.slice(0, 5).map((item) => ({
      name: `${item.commodity} (${item.category})`,
      mandi: item.mandi,
      price: `₹${item.pricePerQuintal.toLocaleString('en-IN')}`,
      change: item.changeLabel.replace(/[+-]/g, ''),
      up: item.trend !== 'down',
    })),
    time: '01:40 PM',
  },
];

const QUICK_PROMPTS = [
  'Gehun ka bhav?',
  'Soyabean Indore rate?',
  'Chana aur Tur rate?',
  'Spices & Rice rates',
];

const GROUP_PARTICIPANTS = [
  { name: 'You (Abhishek Verma Enterprises)', role: 'Premium Member', initials: 'AV' },
  { name: 'SIM Mandi Admin', role: 'Group Admin', initials: 'SM' },
  { name: 'Delhi Anaj Mandi Desk', role: 'Group Admin', initials: 'DL' },
  { name: 'Indore Mandi Bhav', role: 'Verified Reporter', initials: 'IN' },
  { name: 'Akola & Jalgaon Krishi Desk', role: 'Verified Reporter', initials: 'AK' },
  { name: 'Jaipur & Raipur Mandi Desk', role: 'Verified Reporter', initials: 'JP' },
];

function loadGroupStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const MandiRatesGroupModal: React.FC<MandiRatesGroupModalProps> = ({
  isOpen,
  isJoined,
  onToggleJoin,
  onClose,
}) => {
  const [messages, setMessages] = useState<MandiGroupMessage[]>(() =>
    loadGroupStored('sim_mandi_group_messages_v1', INITIAL_GROUP_MESSAGES)
  );
  const [draft, setDraft] = useState('');
  const [showGroupInfo, setShowGroupInfo] = useState(false);
  const [isMuted, setIsMuted] = useState<boolean>(() =>
    loadGroupStored('sim_mandi_group_muted_v1', false)
  );
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem('sim_mandi_group_messages_v1', JSON.stringify(messages));
      window.localStorage.setItem('sim_mandi_group_muted_v1', JSON.stringify(isMuted));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages, isMuted]);

  useEffect(() => {
    if (isOpen && !showGroupInfo) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages.length, showGroupInfo]);

  if (!isOpen) return null;

  const getRateReplyForQuery = (q: string): MandiGroupMessage => {
    const lower = q.toLowerCase();
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (lower.includes('gehun') || lower.includes('wheat')) {
      return {
        id: `mg-reply-${Date.now()}`,
        senderName: 'Delhi Anaj Mandi Desk',
        senderColorClass: 'text-[#0369A1]',
        text: 'Aaj Gehun (Wheat) ka live rate:',
        rates: [{ name: 'गेहूँ (Gehun / Wheat)', mandi: 'Delhi Mandi', price: '₹2,675', change: '1.2%', up: true }],
        time: nowTime,
      };
    }

    if (lower.includes('soya') || lower.includes('indore')) {
      return {
        id: `mg-reply-${Date.now()}`,
        senderName: 'Indore Mandi Bhav',
        senderColorClass: 'text-[#B45309]',
        text: 'Indore Mandi ke taza bhav:',
        rates: [
          { name: 'सोयाबीन (Soyabean)', mandi: 'Indore Mandi', price: '₹4,820', change: '1.8%', up: true },
          { name: 'चना (Chana / Gram)', mandi: 'Indore Mandi', price: '₹5,450', change: '1.1%', up: true },
          { name: 'जौ (Jau / Barley)', mandi: 'Indore Mandi', price: '₹2,150', change: '0.3%', up: false },
        ],
        time: nowTime,
      };
    }

    if (lower.includes('chana') || lower.includes('tur') || lower.includes('dal')) {
      return {
        id: `mg-reply-${Date.now()}`,
        senderName: 'Akola & Indore Desk',
        senderColorClass: 'text-[#7C3AED]',
        text: 'Aaj ke Dalhan (Pulses) Mandi Bhav:',
        rates: [
          { name: 'तूर / अरहर (Tur / Arhar)', mandi: 'Akola Mandi', price: '₹7,850', change: '0.9%', up: true },
          { name: 'चना (Chana / Gram)', mandi: 'Indore Mandi', price: '₹5,450', change: '1.1%', up: true },
          { name: 'मूंग (Moong)', mandi: 'Jalgaon Mandi', price: '₹7,200', change: '0.7%', up: false },
        ],
        time: nowTime,
      };
    }

    if (lower.includes('spice') || lower.includes('rice') || lower.includes('haldi') || lower.includes('jeera')) {
      return {
        id: `mg-reply-${Date.now()}`,
        senderName: 'Spices & Rice Desk',
        senderColorClass: 'text-[#0F766E]',
        text: 'Spices & Rice ke taza mandi bhav:',
        rates: [
          { name: 'चावल (Chawal / Rice)', mandi: 'Raipur Mandi', price: '₹3,420', change: '0.8%', up: true },
          { name: 'Jeera (Cumin)', mandi: 'Indore Mandi', price: '₹24,800', change: '420', up: true },
          { name: 'Haldi (Turmeric Finger)', mandi: 'Nagpur Mandi', price: '₹14,200', change: '280', up: true },
        ],
        time: nowTime,
      };
    }

    return {
      id: `mg-reply-${Date.now()}`,
      senderName: 'SIM Mandi Admin',
      senderColorClass: 'text-[#008069]',
      isAdmin: true,
      text: `Aapka message "${q}" group mein share ho gaya hai! Hamare mandi desk reporters turant update bhej rahe hain. Quick rates ke liye upar ki list dekhein ya kisi fasal ka naam likhein (jaise Gehun, Soyabean, Chana, Rice).`,
      time: nowTime,
    };
  };

  const handleSend = (textToSend?: string) => {
    const clean = (textToSend ?? draft).trim();
    if (!clean) return;
    if (!isJoined) {
      onToggleJoin();
    }
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const outgoing: MandiGroupMessage = {
      id: `mg-me-${Date.now()}`,
      senderName: 'You',
      senderColorClass: 'text-[#075E54]',
      isSelf: true,
      text: clean,
      time: nowTime,
    };
    const reply = getRateReplyForQuery(clean);
    setMessages((prev) => [...prev, outgoing, reply]);
    if (!textToSend) setDraft('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111B21]/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-mandi-group-title"
    >
      <div className="w-full max-w-lg h-[94vh] sm:h-[88vh] bg-[#EFEAE2] rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#D1D7DB] flex flex-col overflow-hidden">
        {/* Classic WhatsApp Group Top Header */}
        <div className="px-2.5 sm:px-3.5 py-2.5 bg-[#075E54] text-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => {
                if (showGroupInfo) {
                  setShowGroupInfo(false);
                } else {
                  onClose();
                }
              }}
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/15 cursor-pointer shrink-0"
              aria-label={showGroupInfo ? 'Back to Group Chat' : 'Close Group'}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setShowGroupInfo((prev) => !prev)}
              className="flex items-center gap-2.5 min-w-0 flex-1 text-left hover:bg-white/10 rounded-xl px-1.5 py-1 transition-colors cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-[#00A884] border border-white/30 flex items-center justify-center shrink-0">
                <Wheat className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <h2
                  id="wa-mandi-group-title"
                  className="text-sm sm:text-[15px] font-bold text-white truncate leading-tight"
                >
                  Service in Minutes - Mandi Rates
                </h2>
                <p className="text-[11px] text-[#D9FDD3] truncate mt-0.5">
                  {showGroupInfo
                    ? 'Group info · 2,456 participants'
                    : 'You, Delhi Mandi, Indore, Akola, +2,450...'}
                </p>
              </div>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowGroupInfo((prev) => !prev)}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/15 cursor-pointer shrink-0"
            aria-label="Group Info"
            title="Group Info"
          >
            <Info className="w-5 h-5" />
          </button>
        </div>

        {showGroupInfo ? (
          /* WhatsApp Group Info Screen */
          <div className="flex-1 overflow-y-auto bg-[#F0F2F5] space-y-3 pb-6">
            <div className="bg-white px-5 py-6 flex flex-col items-center text-center border-b border-[#E9EDEF]">
              <div className="w-20 h-20 rounded-full bg-[#00A884] text-white flex items-center justify-center shadow-sm">
                <Wheat className="w-10 h-10" />
              </div>
              <h3 className="text-lg font-extrabold text-[#111B21] mt-3">
                Service in Minutes - Mandi Rates
              </h3>
              <p className="text-xs text-[#667781] mt-0.5 tabular-nums">
                Group · 2,456 participants
              </p>

              <div className="flex items-center gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  className="min-h-[40px] px-4 py-1.5 rounded-full border border-[#D1D7DB] bg-white hover:bg-[#F7F8FA] text-xs font-bold text-[#111B21] flex items-center gap-1.5 cursor-pointer"
                >
                  {isMuted ? (
                    <>
                      <BellOff className="w-4 h-4 text-[#667781]" />
                      <span>Unmute</span>
                    </>
                  ) : (
                    <>
                      <Bell className="w-4 h-4 text-[#008069]" />
                      <span>Mute</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onToggleJoin}
                  className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    isJoined
                      ? 'bg-red-50 border border-red-200 text-red-700 hover:bg-red-100'
                      : 'bg-[#008069] text-white hover:bg-[#075E54]'
                  }`}
                >
                  {isJoined ? (
                    <>
                      <LogOut className="w-4 h-4" />
                      <span>Exit Group</span>
                    </>
                  ) : (
                    <>
                      <Users className="w-4 h-4" />
                      <span>Join Group</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="bg-white px-5 py-4 border-y border-[#E9EDEF] space-y-1">
              <div className="text-xs font-bold text-[#008069]">Group Description</div>
              <p className="text-sm text-[#111B21] leading-relaxed">
                Service In Minutes Pvt Ltd ka official WhatsApp Mandi Rates group. Yahan rozana
                Anaj (Wheat, Maize, Bajra, Soyabean), Pulses, Rice, Oil Grains aur Spices ke live
                wholesale bhav update kiye jate hain.
              </p>
            </div>

            <div className="bg-white px-5 py-4 border-y border-[#E9EDEF] space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-[#667781]">
                <span>2,456 participants</span>
                <span className="text-[#008069] inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified Mandi Reporters
                </span>
              </div>
              <div className="divide-y divide-[#E9EDEF]">
                {GROUP_PARTICIPANTS.map((member) => (
                  <div key={member.name} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-[#D9FDD3] text-[#075E54] font-extrabold text-xs flex items-center justify-center shrink-0">
                        {member.initials}
                      </div>
                      <span className="text-sm font-semibold text-[#111B21] truncate">
                        {member.name}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-[#008069] shrink-0">
                      {member.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Authentic WhatsApp Group Chat Thread */
          <>
            <div className="flex-1 overflow-y-auto wa-wallpaper px-3 sm:px-4 py-3 space-y-3">
              {/* WhatsApp System Date & Group Creation Pills */}
              <div className="flex flex-col items-center gap-1.5">
                <span className="px-3 py-1 rounded-lg bg-white/95 text-[#54656F] text-[11px] font-bold shadow-2xs uppercase">
                  TODAY
                </span>
                <span className="px-3 py-1 rounded-lg bg-[#FFF7D6] text-[#54656F] text-[11px] font-medium shadow-2xs text-center max-w-[90%]">
                  Service In Minutes created group &ldquo;Service in Minutes - Mandi Rates&rdquo;
                </span>
                {isJoined && (
                  <span className="px-3 py-0.5 rounded-lg bg-white/95 text-[#075E54] text-[11px] font-semibold shadow-2xs">
                    You joined using SIM Premium
                  </span>
                )}
              </div>

              {/* Group Chat Messages */}
              {messages.map((msg) =>
                msg.isSelf ? (
                  <div key={msg.id} className="flex justify-end pr-2">
                    <div className="wa-bubble-out max-w-[85%] px-3.5 py-2 space-y-1">
                      <p className="text-sm text-[#111B21] leading-relaxed">{msg.text}</p>
                      <div className="flex items-center justify-end gap-1 text-[10px] text-[#54656F] tabular-nums">
                        <span>{msg.time}</span>
                        <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="flex justify-start pl-2">
                    <div className="wa-bubble-in max-w-[92%] sm:max-w-[88%] px-3.5 py-2.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-extrabold ${msg.senderColorClass}`}>
                          {msg.senderName}
                        </span>
                        {msg.isAdmin && (
                          <span className="text-[10px] font-semibold text-[#667781]">
                            Group Admin
                          </span>
                        )}
                      </div>

                      <p className="text-xs sm:text-sm text-[#111B21] leading-relaxed">
                        {msg.text}
                      </p>

                      {msg.rates && msg.rates.length > 0 && (
                        <div className="rounded-xl bg-[#F7F8FA] border border-[#E9EDEF] divide-y divide-[#E9EDEF] overflow-hidden">
                          {msg.rates.map((r) => (
                            <div
                              key={`${msg.id}-${r.name}`}
                              className="px-3 py-2 flex items-center justify-between gap-2 text-xs"
                            >
                              <div className="min-w-0">
                                <div className="font-bold text-[#111B21] truncate">{r.name}</div>
                                <div className="text-[11px] text-[#667781]">{r.mandi}</div>
                              </div>
                              <div className="text-right shrink-0 tabular-nums">
                                <div className="font-extrabold text-[#111B21]">{r.price}/qtl</div>
                                <div
                                  className={`text-[11px] font-bold ${
                                    r.up ? 'text-[#008069]' : 'text-red-600'
                                  }`}
                                >
                                  {r.up ? '▲' : '▼'} {r.change}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex justify-end text-[10px] text-[#667781] tabular-nums">
                        <span>{msg.time}</span>
                      </div>
                    </div>
                  </div>
                )
              )}
              <div ref={listEndRef} />
            </div>

            {/* Quick-Ask Commodity Chips */}
            <div className="bg-[#F0F2F5] px-3 pt-2 flex items-center gap-1.5 overflow-x-auto border-t border-[#E9EDEF]">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="min-h-[32px] px-3 py-1 rounded-full bg-white border border-[#D1D7DB] hover:border-[#008069] text-[11px] font-bold text-[#111B21] whitespace-nowrap cursor-pointer shrink-0"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Classic WhatsApp Bottom Composer Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="bg-[#F0F2F5] px-3 py-2.5 flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Fasal ka naam likhein (e.g. Gehun, Soyabean)..."
                className="flex-1 min-h-[42px] rounded-full bg-white border border-[#E9EDEF] focus:border-[#008069] px-4 text-sm text-[#111B21] placeholder:text-[#667781]"
              />
              <button
                type="submit"
                aria-label="Send message to Mandi Rates group"
                className="w-11 h-11 rounded-full bg-[#00A884] hover:bg-[#008069] text-white flex items-center justify-center shrink-0 shadow-xs cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
