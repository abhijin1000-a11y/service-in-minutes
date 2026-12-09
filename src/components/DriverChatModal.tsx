import React, { useEffect, useRef, useState } from 'react';
import { CheckCheck, Phone, Send, Truck, User, X } from 'lucide-react';
import { Booking } from '../types';

export interface DriverChatMessage {
  id: string;
  sender: 'user' | 'driver';
  text: string;
  time: string;
}

interface DriverChatModalProps {
  booking: Booking | null;
  messages: DriverChatMessage[];
  onSendMessage: (booking: Booking, text: string) => void;
  onClose: () => void;
}

const QUICK_MESSAGES = [
  'Where are you?',
  'Arrival time?',
  'Need assistance',
  'Call when you reach',
];

export const DriverChatModal: React.FC<DriverChatModalProps> = ({
  booking,
  messages,
  onSendMessage,
  onClose,
}) => {
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (booking && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [booking, messages]);

  if (!booking) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(booking, trimmed);
    setDraft('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="driver-chat-modal-title"
    >
      <div className="w-full max-w-md bg-[#EFEAE2] rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#D1D7DB] max-h-[88vh] flex flex-col overflow-hidden">
        {/* WhatsApp Top Contact Bar */}
        <div className="px-3.5 py-2.5 bg-[#075E54] text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-[#128C7E] border border-white/30 flex items-center justify-center shrink-0">
              {booking.driverPhotoUrl ? (
                <img
                  src={booking.driverPhotoUrl}
                  alt={booking.driverName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-5 h-5 text-white" />
              )}
            </div>
            <div className="min-w-0">
              <h2 id="driver-chat-modal-title" className="text-sm sm:text-base font-bold truncate leading-tight">
                {booking.driverName}
              </h2>
              <p className="text-[11px] text-emerald-100 truncate">
                online · {booking.id} · {booking.vehicleNumber}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <a
              href={`tel:${booking.driverPhone.replace(/\s+/g, '')}`}
              aria-label={`Call ${booking.driverName}`}
              className="w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors"
            >
              <Phone className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Driver Chat"
              className="w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* WhatsApp Business Context Banner */}
        <div className="px-3.5 py-1.5 bg-white/90 border-b border-[#E9EDEF] flex items-center justify-between gap-2 text-[11px] text-[#54656F]">
          <span className="font-semibold flex items-center gap-1.5 truncate text-[#111B21]">
            <Truck className="w-3.5 h-3.5 text-[#008069] shrink-0" />
            {booking.routeLabel} ({booking.truckType})
          </span>
          <span className="font-bold text-[#008069] shrink-0">{booking.status}</span>
        </div>

        {/* WhatsApp Wallpaper Message Thread */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-3.5 space-y-2.5 wa-wallpaper min-h-[220px] max-h-[320px]"
        >
          <div className="flex justify-center pb-1">
            <span className="px-3 py-1 rounded-lg bg-[#FFF3C4] text-[#54656F] text-[10px] font-semibold shadow-2xs">
              SIM Verified Trip Chat · {booking.dateLabel}
            </span>
          </div>

          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end pr-1.5' : 'justify-start pl-1.5'}`}
              >
                <div
                  className={`max-w-[84%] px-3 py-2 text-xs sm:text-sm leading-snug text-[#111B21] ${
                    isUser ? 'wa-bubble-out' : 'wa-bubble-in'
                  }`}
                >
                  <div>{msg.text}</div>
                  <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-[#667781] tabular-nums">
                    <span>{msg.time}</span>
                    {isUser && <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* WhatsApp Quick Reply Bar */}
        <div className="px-3 pt-2.5 pb-1.5 bg-[#F0F2F5] border-t border-[#E9EDEF] space-y-1.5">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_MESSAGES.map((text) => (
              <button
                key={text}
                type="button"
                onClick={() => onSendMessage(booking, text)}
                className="min-h-[34px] px-3 py-1 rounded-full bg-white border border-[#D1D7DB] hover:border-[#008069] hover:bg-[#E7FCEB] active:scale-[0.98] text-[#008069] text-xs font-bold transition-all cursor-pointer shadow-2xs"
              >
                {text}
              </button>
            ))}
          </div>
        </div>

        {/* WhatsApp Rounded Composer */}
        <form
          onSubmit={handleSubmit}
          className="px-3 py-2.5 bg-[#F0F2F5] flex items-center gap-2"
        >
          <label htmlFor="mini-driver-chat-input" className="sr-only">
            Type a message to driver
          </label>
          <input
            id="mini-driver-chat-input"
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Message"
            className="flex-1 min-h-[44px] px-4 rounded-full bg-white border border-[#D1D7DB] focus:border-[#008069] text-sm text-[#111B21] placeholder:text-[#667781]"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Send message"
            className="w-11 h-11 rounded-full bg-[#00A884] hover:bg-[#008069] disabled:bg-slate-300 text-white flex items-center justify-center cursor-pointer disabled:cursor-not-allowed shrink-0 shadow-xs transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
