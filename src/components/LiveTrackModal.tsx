import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCheck,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Navigation,
  RefreshCw,
  Send,
  Truck,
  X,
} from 'lucide-react';
import { Booking, SosAlert } from '../types';
import { getBookingGpsCoordinates, GpsCoordinates } from '../utils/fareCalculator';
import { DriverVehicleCard } from './DriverVehicleCard';

interface ChatMessage {
  id: string;
  sender: 'user' | 'driver';
  text: string;
  time: string;
}

const PRESET_MESSAGES = [
  'Where are you?',
  'Arrive on time',
  'Need help',
  'Call me when near',
] as const;

interface LiveTrackModalProps {
  booking: Booking | null;
  activeSosAlert?: SosAlert | null;
  onTriggerSos: (booking: Booking, gps: GpsCoordinates) => void;
  onMarkDelivered?: (booking: Booking) => void;
  onClose: () => void;
  onDownloadBilty: (booking: Booking) => void;
}

function getCurrentTimeLabel(): string {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getDriverAutoReply(messageText: string, booking: Booking): string {
  const lower = messageText.toLowerCase();
  if (lower.includes('where')) {
    return `Abhi ${booking.currentLocation} par hoon. ${booking.etaText}.`;
  }
  if (lower.includes('time') || lower.includes('arrive')) {
    return `Ji bilkul, ${booking.toCity} time par pahunch jaunga (${booking.etaText}).`;
  }
  if (lower.includes('help')) {
    return `Koi dikkat nahi ji, bataiye kya madad chahiye? Aap mujhe ${booking.driverPhone} par call bhi kar sakte hain.`;
  }
  if (lower.includes('call') || lower.includes('near')) {
    return `Theek hai ji, ${booking.toCity} pahunchne se 15 min pehle call kar dunga.`;
  }
  return `Ji samajh gaya (${booking.driverName}). Gaadi ${booking.toCity} route par sahi chal rahi hai.`;
}

export const LiveTrackModal: React.FC<LiveTrackModalProps> = ({
  booking,
  activeSosAlert = null,
  onTriggerSos,
  onMarkDelivered,
  onClose,
  onDownloadBilty,
}) => {
  const [refreshCount, setRefreshCount] = useState(0);
  const [chatByBooking, setChatByBooking] = useState<Record<string, ChatMessage[]>>({});
  const [draftMessage, setDraftMessage] = useState('');
  const [isDriverReplying, setIsDriverReplying] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const replyTimerRef = useRef<number | null>(null);

  const bookingId = booking?.id ?? '';

  const messages: ChatMessage[] = booking
    ? chatByBooking[booking.id] ?? [
        {
          id: `init-${booking.id}`,
          sender: 'driver',
          text:
            booking.status === 'Scheduled'
              ? `Namaste ji, ${booking.driverName} bol raha hoon. ${booking.dateLabel} loading ke liye gaadi ready hai.`
              : `Namaste ji, main ${booking.currentLocation} ke paas hoon. ${booking.toCity} ki taraf chal raha hoon.`,
          time: '09:10 AM',
        },
      ]
    : [];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, bookingId]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  if (!booking) return null;

  const adjustedProgress = Math.min(98, booking.progressPercent + refreshCount * 3);
  const currentGps = getBookingGpsCoordinates(
    booking.fromCity,
    booking.toCity,
    booking.status === 'Scheduled' ? 0 : adjustedProgress
  );

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const currentBooking = booking;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      time: getCurrentTimeLabel(),
    };

    setChatByBooking((prev) => {
      const existing = prev[currentBooking.id] ?? messages;
      return {
        ...prev,
        [currentBooking.id]: [...existing, userMsg],
      };
    });
    setDraftMessage('');
    setIsDriverReplying(true);

    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }

    replyTimerRef.current = window.setTimeout(() => {
      const replyMsg: ChatMessage = {
        id: `d-${Date.now()}`,
        sender: 'driver',
        text: getDriverAutoReply(trimmed, currentBooking),
        time: getCurrentTimeLabel(),
      };
      setChatByBooking((prev) => {
        const existing = prev[currentBooking.id] ?? [userMsg];
        return {
          ...prev,
          [currentBooking.id]: [...existing, replyMsg],
        };
      });
      setIsDriverReplying(false);
    }, 550);
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(draftMessage);
  };

  const checkpoints = [
    {
      label: `${booking.fromCity} Loading Point`,
      time: '08:15 AM',
      done: true,
    },
    {
      label: booking.status === 'Scheduled' ? 'Dispatch Scheduled' : booking.currentLocation,
      time: booking.status === 'Scheduled' ? booking.dateLabel : 'Live Now',
      done: booking.status !== 'Scheduled',
    },
    {
      label: `${booking.toCity} Unloading Hub`,
      time: booking.status === 'Delivered' ? 'Completed' : booking.etaText,
      done: booking.status === 'Delivered',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111B21]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-track-title"
    >
      <div className="w-full max-w-lg bg-[#EFEAE2] rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#E9EDEF] max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 flex items-center justify-between gap-3 bg-[#075E54] text-white">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Navigation className="w-4 h-4 text-[#25D366] shrink-0" />
              <h2 id="live-track-title" className="text-base font-bold truncate">
                Live Track · {booking.id}
              </h2>
            </div>
            <p className="text-xs text-[#D9FDD3] mt-0.5 truncate">
              {booking.routeLabel} · {booking.truckType} ({booking.vehicleNumber})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer shrink-0"
            aria-label="Close Live Track"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 wa-wallpaper">
          {/* Interactive SVG Route Visualizer */}
          <div className="rounded-2xl rounded-tl-sm bg-white border border-[#E9EDEF] p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold text-[#54656F] mb-2">
              <span>{booking.fromCity}</span>
              <span className="text-[#008069] tabular-nums">
                {booking.status === 'Scheduled' ? '0% · Scheduled' : `${adjustedProgress}% Complete`}
              </span>
              <span>{booking.toCity}</span>
            </div>

            <div className="relative h-14 flex items-center">
              <svg
                viewBox="0 0 360 56"
                className="w-full h-14 overflow-visible"
                aria-hidden="true"
              >
                <path
                  d="M 16 32 Q 180 8 344 32"
                  fill="none"
                  stroke="#D1D7DB"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray="6 6"
                />
                <path
                  d="M 16 32 Q 180 8 344 32"
                  fill="none"
                  stroke="#008069"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray="340"
                  strokeDashoffset={340 - (340 * (booking.status === 'Scheduled' ? 4 : adjustedProgress)) / 100}
                />
                <circle cx="16" cy="32" r="7" fill="#008069" stroke="white" strokeWidth="2.5" />
                <circle cx="344" cy="32" r="7" fill={booking.status === 'Delivered' ? '#008069' : '#8696A0'} stroke="white" strokeWidth="2.5" />
              </svg>

              {/* Moving Truck Indicator */}
              <div
                className="absolute top-1 -translate-x-1/2 transition-all duration-300"
                style={{
                  left: `${Math.max(8, Math.min(92, booking.status === 'Scheduled' ? 8 : adjustedProgress))}%`,
                }}
              >
                <div className="w-9 h-9 rounded-full bg-[#008069] text-white shadow-md border-2 border-white flex items-center justify-center">
                  <Truck className="w-4 h-4" />
                </div>
              </div>
            </div>

            <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[#111B21]">
              <div className="min-w-0">
                <span className="font-semibold flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#008069] shrink-0" />
                  <span className="truncate">{booking.currentLocation}</span>
                </span>
                <div className="text-[11px] font-mono-num text-[#54656F] mt-0.5 pl-5">
                  GPS: {currentGps.formatted}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRefreshCount((c) => c + 1)}
                className="inline-flex items-center gap-1 text-[#075E54] bg-[#D9FDD3] hover:bg-[#c6f6bf] rounded-full font-bold cursor-pointer min-h-[32px] px-3 shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh GPS
              </button>
            </div>
          </div>

          {/* Driver & Truck Photo Card */}
          <div className="rounded-2xl bg-white border border-[#E9EDEF] p-3 shadow-xs">
            <DriverVehicleCard booking={booking} />
          </div>

          {/* Emergency Panic / SOS Section */}
          <div className="rounded-2xl border border-red-200 bg-red-50 p-3.5 space-y-2.5 shadow-xs">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-red-800 uppercase tracking-wide">
                  Emergency Safety Alert
                </div>
                <p className="text-xs text-red-900/80 mt-0.5">
                  Turant Support Team ko live GPS coordinates ke saath SOS bhejein
                </p>
              </div>
              <button
                type="button"
                onClick={() => onTriggerSos(booking, currentGps)}
                className="min-h-[44px] px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-sm cursor-pointer shrink-0 transition-all"
              >
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Panic / SOS</span>
              </button>
            </div>

            {activeSosAlert && (
              <div
                role="alert"
                className="rounded-xl bg-white border border-red-300 p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-red-700 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    {activeSosAlert.alertMessage} — Support Team Notified
                  </span>
                  <span className="text-[11px] font-mono-num font-bold text-[#54656F]">
                    {activeSosAlert.id}
                  </span>
                </div>
                <div className="text-xs text-[#111B21] font-mono-num">
                  GPS Sent: {activeSosAlert.coordinatesLabel} ({activeSosAlert.latitude}, {activeSosAlert.longitude})
                </div>
                <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-[#54656F]">
                  <span>Sent at {activeSosAlert.sentAt}</span>
                  <a
                    href="tel:+9118001204545"
                    className="font-bold text-red-700 hover:underline"
                  >
                    Call Support: 1800-120-4545
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Driver Quick Chat Interface (WhatsApp Bubble Thread) */}
          <div
            aria-label="Chat with assigned driver"
            className="rounded-2xl border border-[#E9EDEF] bg-white p-3.5 space-y-3 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#008069]" />
                <h3 className="text-sm font-bold text-[#111B21]">
                  Driver Chat · {booking.driverName}
                </h3>
              </div>
              <span className="text-[11px] font-medium text-[#008069]">
                Quick Message
              </span>
            </div>

            {/* Scrollable Message Thread */}
            <div className="max-h-44 overflow-y-auto space-y-2 p-2.5 rounded-xl wa-wallpaper border border-[#E9EDEF]">
              {messages.map((msg) => {
                const isUser = msg.sender === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end pr-1.5' : 'items-start pl-1.5'}`}
                  >
                    <div
                      className={`max-w-[85%] px-3.5 py-2 text-xs sm:text-sm leading-snug text-[#111B21] ${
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

              {isDriverReplying && (
                <div className="text-xs text-[#075E54] font-medium px-1">
                  {booking.driverName} typing...
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Preset Message Pills */}
            <div className="flex flex-wrap gap-1.5">
              {PRESET_MESSAGES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => sendMessage(preset)}
                  className="min-h-[36px] px-3 py-1 rounded-full bg-[#F0F2F5] hover:bg-[#D9FDD3] border border-[#D1D7DB] hover:border-[#008069] text-xs font-bold text-[#075E54] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {preset}
                </button>
              ))}
            </div>

            {/* Custom Message Form */}
            <form onSubmit={handleChatSubmit} className="flex items-center gap-2">
              <label htmlFor="driver-chat-input" className="sr-only">
                Driver ko message likhein
              </label>
              <input
                id="driver-chat-input"
                type="text"
                value={draftMessage}
                onChange={(e) => setDraftMessage(e.target.value)}
                placeholder="Driver ko message likhein..."
                className="flex-1 min-h-[44px] px-4 rounded-full bg-[#F0F2F5] border border-[#D1D7DB] focus:bg-white focus:border-[#008069] text-sm text-[#111B21] placeholder:text-[#54656F]"
              />
              <button
                type="submit"
                disabled={!draftMessage.trim()}
                aria-label="Send message to driver"
                className="w-11 h-11 rounded-full bg-[#00A884] hover:bg-[#008069] disabled:bg-[#D1D7DB] text-white flex items-center justify-center cursor-pointer disabled:cursor-not-allowed shrink-0 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Route Checkpoints */}
          <div className="rounded-2xl bg-white border border-[#E9EDEF] p-4 space-y-3 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#54656F]">
              Route Timeline
            </h3>
            <div className="space-y-2.5">
              {checkpoints.map((cp, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="mt-0.5 shrink-0">
                    <CheckCircle2
                      className={`w-5 h-5 ${
                        cp.done ? 'text-[#008069]' : 'text-[#D1D7DB]'
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0 border-b border-[#E9EDEF] pb-2.5 last:border-b-0 last:pb-0">
                    <div className="text-sm font-semibold text-[#111B21]">
                      {cp.label}
                    </div>
                    <div className="text-xs text-[#54656F] mt-0.5 tabular-nums">
                      {cp.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-[#E9EDEF] bg-[#F0F2F5] flex flex-wrap items-center gap-2.5">
          {booking.status === 'In Transit' && onMarkDelivered && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onMarkDelivered(booking);
              }}
              className="w-full min-h-[44px] rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 font-bold text-sm px-4 flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-amber-700" />
              Mark Delivered &amp; Rate Driver
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              onDownloadBilty(booking);
            }}
            className="flex-1 min-h-[46px] rounded-full border border-[#D1D7DB] bg-white hover:bg-[#E9EDEF] text-[#111B21] font-bold text-sm px-4 cursor-pointer"
          >
            Bilty Download
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[46px] rounded-full bg-[#008069] hover:bg-[#075E54] text-white font-bold text-sm px-4 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
