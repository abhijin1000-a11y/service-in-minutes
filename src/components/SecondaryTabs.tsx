import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  Camera,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  Crown,
  Download,
  FileCheck2,
  Headphones,
  MessageSquare,
  Navigation,
  Phone,
  Plus,
  Receipt,
  RefreshCw,
  Send,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import {
  AppRating,
  AutoRefillConfig,
  Booking,
  SosAlert,
  SubscriptionPlan,
  WalletTransaction,
} from '../types';
import { DeliveryDistanceBar } from './DeliveryDistanceBar';
import { DriverVehicleCard } from './DriverVehicleCard';

interface BookingsViewProps {
  bookings: Booking[];
  onLiveTrack: (booking: Booking) => void;
  onDownloadBilty: (booking: Booking) => void;
  onRateDriver: (booking: Booking) => void;
  onScanDocuments: (booking: Booking) => void;
  onChatDriver: (booking: Booking) => void;
  onOpenSummary?: (booking: Booking) => void;
  onBookNew: () => void;
}

export const BookingsView: React.FC<BookingsViewProps> = ({
  bookings,
  onLiveTrack,
  onDownloadBilty,
  onRateDriver,
  onScanDocuments,
  onChatDriver,
  onOpenSummary,
  onBookNew,
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | 'In Transit' | 'Scheduled' | 'Delivered'>('All');

  const filtered = bookings.filter((b) =>
    statusFilter === 'All' ? true : b.status === statusFilter
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 px-1">
        <div>
          <h1 className="text-xl font-extrabold text-[#111B21]">Aapki Bookings</h1>
          <p className="text-sm text-[#667781]">Sabhi active, scheduled aur past trips</p>
        </div>
        <button
          type="button"
          onClick={onBookNew}
          className="min-h-[44px] px-4 py-2 rounded-full bg-[#00A884] hover:bg-[#008069] text-white font-bold text-sm flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Naya Truck
        </button>
      </div>

      {/* Classic WhatsApp Filter Chips (like All / Unread / Groups) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(['All', 'In Transit', 'Scheduled', 'Delivered'] as const).map((tab) => {
          const active = statusFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer border ${
                active
                  ? 'bg-[#D9FDD3] text-[#075E54] border-[#B2E8AA]'
                  : 'bg-white text-[#54656F] border-[#E9EDEF] hover:text-[#111B21]'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Booking Chat-Bubbles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pl-2">
        {filtered.map((booking) => (
          <article
            key={booking.id}
            onClick={(e) => {
              if (!onOpenSummary) return;
              if ((e.target as HTMLElement).closest('button, a')) return;
              onOpenSummary(booking);
            }}
            className={`wa-bubble-in p-4 space-y-3 ${
              onOpenSummary ? 'cursor-pointer hover:ring-1 hover:ring-[#008069]/40 transition-all' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#667781]">
                  <span className="font-mono-num font-bold text-[#008069]">{booking.id}</span>
                  <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB] shrink-0" />
                  <span aria-hidden="true">·</span>
                  <span>{booking.dateLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{booking.status}</span>
                </div>
                <h2 className="text-base font-bold text-[#111B21] mt-1">
                  {booking.routeLabel}
                </h2>
                <p className="text-sm text-[#54656F] mt-0.5">
                  {booking.truckType}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="font-mono-num">{booking.vehicleNumber}</span>
                </p>
                {(booking.pickupAddress || booking.dropAddress) && (
                  <p className="text-xs text-[#667781] mt-1 leading-snug">
                    {booking.pickupAddress && <span>Pickup: {booking.pickupAddress}</span>}
                    {booking.pickupAddress && booking.dropAddress && <span className="mx-1.5">→</span>}
                    {booking.dropAddress && <span>Drop: {booking.dropAddress}</span>}
                  </p>
                )}
              </div>
              <div className="text-right shrink-0">
                <div className="text-base font-extrabold text-[#111B21] tabular-nums">
                  Rs {booking.fareAmount.toLocaleString('en-IN')}
                </div>
                <div className="text-xs text-[#008069] font-semibold mt-0.5">{booking.paymentMode}</div>
                {onOpenSummary && (
                  <button
                    type="button"
                    onClick={() => onOpenSummary(booking)}
                    className="text-[11px] font-bold text-[#008069] hover:underline mt-0.5 cursor-pointer"
                  >
                    Trip Summary →
                  </button>
                )}
              </div>
            </div>

            <div className="text-xs text-[#111B21] bg-[#D9FDD3] rounded-xl rounded-tr-sm px-3 py-2 border border-[#BBEBC0] flex items-center justify-between gap-2">
              <span className="truncate">{booking.etaText}</span>
              <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB] shrink-0" />
            </div>

            <DeliveryDistanceBar booking={booking} />

            <DriverVehicleCard booking={booking} onChatDriver={onChatDriver} />

            {booking.driverRating && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-amber-900">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
                  <span>{booking.driverRating.stars}/5</span>
                  {booking.driverRating.feedback && (
                    <span className="font-normal text-amber-900/80 truncate">
                      · &ldquo;{booking.driverRating.feedback}&rdquo;
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onRateDriver(booking)}
                  className="font-bold text-[#008069] hover:underline shrink-0 cursor-pointer"
                >
                  Edit
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              {booking.status === 'Delivered' ? (
                <button
                  type="button"
                  onClick={() => onRateDriver(booking)}
                  className="min-h-[44px] rounded-full bg-[#008069] hover:bg-[#075E54] text-white font-bold text-sm px-3 py-2 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Star className="w-4 h-4 shrink-0" />
                  {booking.driverRating ? 'Update Rating' : 'Rate Driver'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onLiveTrack(booking)}
                  className="min-h-[44px] rounded-full bg-[#008069] hover:bg-[#075E54] text-white font-bold text-sm px-3 py-2 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Navigation className="w-4 h-4 shrink-0" />
                  Live Track
                </button>
              )}
              <button
                type="button"
                onClick={() => onDownloadBilty(booking)}
                className="min-h-[44px] rounded-full border border-[#D1D7DB] bg-[#F0F2F5] hover:bg-[#E9EDEF] text-[#111B21] font-bold text-sm px-3 py-2 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0 text-[#008069]" />
                Bilty Download
              </button>
            </div>

            <button
              type="button"
              onClick={() => onScanDocuments(booking)}
              className="w-full min-h-[42px] rounded-full border border-[#BBEBC0] bg-[#E7FCEB] hover:bg-[#D9FDD3] text-[#075E54] font-bold text-xs sm:text-sm px-3 py-2 flex items-center justify-center gap-2 cursor-pointer"
            >
              {booking.documents && booking.documents.length > 0 ? (
                <>
                  <FileCheck2 className="w-4 h-4 shrink-0" />
                  <span>
                    POD / LR Uploaded ({booking.documents.length}) · Scan More
                  </span>
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4 shrink-0" />
                  <span>Scan &amp; Upload POD / LR</span>
                </>
              )}
            </button>
          </article>
        ))}
      </div>
    </div>
  );
};

interface WalletViewProps {
  balance: number;
  transactions: WalletTransaction[];
  autoRefillConfig: AutoRefillConfig;
  onSaveAutoRefill: (config: AutoRefillConfig) => void;
  onTriggerAutoRefillNow: () => void;
  onAddMoney: (amount: number) => void;
  onDownloadReceipt: (tx: WalletTransaction) => void;
}

export const WalletView: React.FC<WalletViewProps> = ({
  balance,
  transactions,
  autoRefillConfig,
  onSaveAutoRefill,
  onTriggerAutoRefillNow,
  onAddMoney,
  onDownloadReceipt,
}) => {
  const [topUpSuccess, setTopUpSuccess] = useState<number | null>(null);
  const [draftEnabled, setDraftEnabled] = useState<boolean>(autoRefillConfig.enabled);
  const [draftThreshold, setDraftThreshold] = useState<number>(autoRefillConfig.minThreshold);
  const [draftTopUp, setDraftTopUp] = useState<number>(autoRefillConfig.topUpAmount);
  const [draftMethod, setDraftMethod] = useState<string>(autoRefillConfig.paymentMethod);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  const handleQuickAdd = (amt: number) => {
    onAddMoney(amt);
    setTopUpSuccess(amt);
    setTimeout(() => setTopUpSuccess(null), 2500);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const safeThreshold = Math.max(500, Number(draftThreshold) || 5000);
    const safeTopUp = Math.max(1000, Number(draftTopUp) || 10000);
    onSaveAutoRefill({
      ...autoRefillConfig,
      enabled: draftEnabled,
      minThreshold: safeThreshold,
      topUpAmount: safeTopUp,
      paymentMethod: draftMethod,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const isBelowThreshold = draftEnabled && balance < draftThreshold;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-[#075E54] text-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-semibold text-[#D9FDD3] uppercase tracking-wider">
            SIM Business Wallet &amp; Raseed
          </div>
          <span className="text-[11px] font-bold text-[#D9FDD3] tabular-nums">
            {autoRefillConfig.enabled
              ? `Auto-Refill ON (< Rs ${autoRefillConfig.minThreshold.toLocaleString('en-IN')})`
              : 'Auto-Refill OFF'}
          </span>
        </div>
        <div className="text-3xl font-extrabold tabular-nums mt-1">
          Rs {balance.toLocaleString('en-IN')}
        </div>
        <p className="text-xs text-[#D9FDD3] mt-1 flex items-center gap-1.5">
          <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />
          WhatsApp Pay Style · Instant UPI top-up · Zero fee
        </p>

        <div className="grid grid-cols-3 gap-2 mt-4">
          {[1000, 2500, 5000].map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => handleQuickAdd(amt)}
              className="min-h-[44px] rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold text-sm tabular-nums cursor-pointer transition-colors"
            >
              + Rs {amt}
            </button>
          ))}
        </div>

        {topUpSuccess !== null && (
          <div
            role="status"
            className="mt-3 rounded-xl bg-[#D9FDD3] text-[#075E54] px-3 py-2 text-xs font-bold flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Rs {topUpSuccess.toLocaleString('en-IN')} Wallet mein add ho gaye!
          </div>
        )}
      </div>

      {/* Auto-Refill Configuration Bubble */}
      <div className="pl-2">
        <form
          onSubmit={handleSaveSettings}
          className="wa-bubble-in p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#E7FCEB] text-[#008069] flex items-center justify-center shrink-0">
                  <RefreshCw className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold text-[#111B21]">
                  Auto-Refill · Instant Booking Guard
                </h2>
              </div>
              <p className="text-xs text-[#667781] mt-1">
                Minimum balance threshold se kam hone par automatic top-up request trigger hogi
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={draftEnabled}
              aria-label="Enable Auto-Refill"
              onClick={() => setDraftEnabled((prev) => !prev)}
              className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 ${
                draftEnabled ? 'bg-[#00A884]' : 'bg-[#D1D7DB]'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  draftEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className={`space-y-4 ${draftEnabled ? 'opacity-100' : 'opacity-60'}`}>
            {/* Minimum Balance Threshold */}
            <div className="space-y-2">
              <label
                htmlFor="auto-refill-threshold"
                className="block text-xs font-bold text-[#54656F]"
              >
                Minimum Balance Threshold (Rs)
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[3000, 5000, 10000, 15000].map((val) => {
                  const active = draftThreshold === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setDraftThreshold(val)}
                      className={`min-h-[40px] rounded-full border text-xs font-bold tabular-nums cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#008069] text-white border-[#008069]'
                          : 'bg-[#F0F2F5] text-[#111B21] border-[#D1D7DB] hover:border-[#008069]'
                      }`}
                    >
                      Rs {val.toLocaleString('en-IN')}
                    </button>
                  );
                })}
              </div>
              <input
                id="auto-refill-threshold"
                type="number"
                min={500}
                step={500}
                value={draftThreshold}
                onChange={(e) => setDraftThreshold(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D1D7DB] bg-[#F0F2F5] focus:bg-white focus:border-[#008069] text-sm font-bold text-[#111B21] tabular-nums"
              />
            </div>

            {/* Auto Top-Up Amount */}
            <div className="space-y-2">
              <label
                htmlFor="auto-refill-topup"
                className="block text-xs font-bold text-[#54656F]"
              >
                Automatic Top-Up Amount (Rs)
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[5000, 10000, 15000, 20000].map((val) => {
                  const active = draftTopUp === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setDraftTopUp(val)}
                      className={`min-h-[40px] rounded-full border text-xs font-bold tabular-nums cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#008069] text-white border-[#008069]'
                          : 'bg-[#F0F2F5] text-[#111B21] border-[#D1D7DB] hover:border-[#008069]'
                      }`}
                    >
                      + Rs {val.toLocaleString('en-IN')}
                    </button>
                  );
                })}
              </div>
              <input
                id="auto-refill-topup"
                type="number"
                min={1000}
                step={500}
                value={draftTopUp}
                onChange={(e) => setDraftTopUp(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D1D7DB] bg-[#F0F2F5] focus:bg-white focus:border-[#008069] text-sm font-bold text-[#111B21] tabular-nums"
              />
            </div>

            {/* Payment Source */}
            <div>
              <label
                htmlFor="auto-refill-method"
                className="block text-xs font-bold text-[#54656F] mb-1"
              >
                UPI AutoPay Mandate
              </label>
              <select
                id="auto-refill-method"
                value={draftMethod}
                onChange={(e) => setDraftMethod(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D1D7DB] bg-[#F0F2F5] focus:bg-white text-sm font-semibold text-[#111B21]"
              >
                <option value="HDFC Business UPI AutoPay">HDFC Business UPI AutoPay</option>
                <option value="ICICI Fleet Mandate">ICICI Fleet Mandate</option>
                <option value="SBI Corporate UPI">SBI Corporate UPI</option>
              </select>
            </div>
          </div>

          {/* Status Note */}
          <div
            className={`rounded-xl px-3.5 py-2.5 text-xs border ${
              isBelowThreshold
                ? 'bg-amber-50 border-amber-200 text-amber-950 font-semibold'
                : 'bg-[#D9FDD3] border-[#BBEBC0] text-[#111B21]'
            }`}
          >
            {draftEnabled ? (
              isBelowThreshold ? (
                <span>
                  Balance (Rs {balance.toLocaleString('en-IN')}) threshold Rs{' '}
                  {draftThreshold.toLocaleString('en-IN')} se kam hai — save karte hi Rs{' '}
                  {draftTopUp.toLocaleString('en-IN')} ka auto top-up trigger hoga.
                </span>
              ) : (
                <span>
                  Rule Active: Jab bhi balance{' '}
                  <strong className="text-[#075E54]">
                    Rs {draftThreshold.toLocaleString('en-IN')}
                  </strong>{' '}
                  se neeche aayega,{' '}
                  <strong className="text-[#075E54]">
                    + Rs {draftTopUp.toLocaleString('en-IN')}
                  </strong>{' '}
                  automatic add ho jayenge.
                </span>
              )
            ) : (
              <span>Auto-Refill abhi band hai. Instant booking protection ke liye ON karein.</span>
            )}
            {autoRefillConfig.lastTriggeredAt && (
              <div className="text-[11px] text-[#667781] mt-1">
                Last Auto-Refill triggered: {autoRefillConfig.lastTriggeredAt}
              </div>
            )}
          </div>

          {savedNotice && (
            <div
              role="status"
              className="rounded-xl bg-[#E7FCEB] border border-[#BBEBC0] px-3 py-2 text-xs font-bold text-[#075E54] flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Auto-Refill settings save ho gayi!
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="submit"
              className="min-h-[44px] rounded-full bg-[#008069] hover:bg-[#075E54] text-white font-bold text-sm px-4 cursor-pointer"
            >
              Save Auto-Refill Settings
            </button>
            <button
              type="button"
              onClick={onTriggerAutoRefillNow}
              className="min-h-[44px] rounded-full border border-[#BBEBC0] bg-[#D9FDD3] hover:bg-[#c6f6bf] text-[#075E54] font-bold text-sm px-4 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 shrink-0" />
              Trigger Top-Up Now
            </button>
          </div>
        </form>
      </div>

      {/* WhatsApp Pay Style Transaction History */}
      <div className="bg-white rounded-2xl border border-[#E9EDEF] p-4 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#111B21]">
            Payment / Raseed History
          </h2>
          <span className="text-xs text-[#667781] tabular-nums">
            {transactions.length} records
          </span>
        </div>

        <div className="divide-y divide-[#E9EDEF]">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    tx.type === 'credit'
                      ? 'bg-[#D9FDD3] text-[#075E54]'
                      : 'bg-[#F0F2F5] text-[#54656F]'
                  }`}
                >
                  {tx.type === 'credit' ? (
                    <ArrowDownLeft className="w-5 h-5" />
                  ) : (
                    <ArrowUpRight className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#111B21] truncate">
                    {tx.title}
                  </div>
                  <div className="text-xs text-[#667781] truncate">
                    {tx.subtitle} · {tx.date}
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div
                  className={`text-sm font-extrabold tabular-nums ${
                    tx.type === 'credit' ? 'text-[#008069]' : 'text-[#111B21]'
                  }`}
                >
                  {tx.type === 'credit' ? '+' : '-'} Rs {tx.amount.toLocaleString('en-IN')}
                </div>
                <button
                  type="button"
                  onClick={() => onDownloadReceipt(tx)}
                  className="text-xs font-bold text-[#008069] hover:underline inline-flex items-center gap-1 mt-0.5 cursor-pointer min-h-[28px]"
                >
                  <Receipt className="w-3.5 h-3.5" />
                  Raseed
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface SupportViewProps {
  sosAlerts?: SosAlert[];
}

export const SupportView: React.FC<SupportViewProps> = ({ sosAlerts = [] }) => {
  const [issueText, setIssueText] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  const handleRequestCallback = (e: React.FormEvent) => {
    e.preventDefault();
    const ticketId = `SIM-${Math.floor(4100 + Math.random() * 900)}`;
    setSubmittedTicket(ticketId);
    setIssueText('');
  };

  return (
    <div className="space-y-4">
      {sosAlerts.length > 0 && (
        <div className="rounded-2xl border border-red-300 bg-red-50 p-4 space-y-2.5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-extrabold text-red-800">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>Active SOS Alerts ({sosAlerts.length})</span>
          </div>
          <div className="space-y-2">
            {sosAlerts.map((alert) => (
              <div
                key={alert.id}
                className="rounded-xl bg-white border border-red-200 p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2 font-bold text-[#111B21]">
                  <span className="text-red-700">
                    {alert.alertMessage} · {alert.bookingId}
                  </span>
                  <span className="font-mono-num text-[#667781]">{alert.id}</span>
                </div>
                <div className="text-[#111B21]">
                  {alert.driverName} ({alert.vehicleNumber}) · {alert.routeLabel}
                </div>
                <div className="font-mono-num text-[#667781]">
                  GPS: {alert.coordinatesLabel} · {alert.sentAt}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* WhatsApp Support Chat Conversation */}
      <div className="flex justify-center">
        <span className="px-3 py-1 rounded-lg bg-white/95 text-[#54656F] text-[11px] font-bold shadow-2xs uppercase tracking-wide">
          SIM 24x7 Support Chat
        </span>
      </div>

      <div className="pl-2 space-y-3">
        <div className="wa-bubble-in p-4 space-y-3 max-w-xl">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-full bg-[#E7FCEB] text-[#008069] flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-[#008069] flex items-center gap-1">
                <span>SIM Verified Support</span>
                <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />
              </div>
              <h1 className="text-base sm:text-lg font-extrabold text-[#111B21]">
                24x7 Truck &amp; Business Support
              </h1>
              <p className="text-xs sm:text-sm text-[#667781] mt-0.5">
                Namaste! Hindi aur English dono mein turant sahayata uplabdh hai.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href="tel:+9118001204545"
              className="min-h-[46px] rounded-full bg-[#008069] hover:bg-[#075E54] text-white font-bold text-sm px-4 py-2.5 flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4" />
              Helpline: 1800-120-4545
            </a>
            <button
              type="button"
              onClick={() => setIssueText('Booking JB-1290 driver location update chahiye')}
              className="min-h-[46px] rounded-full border border-[#BBEBC0] bg-[#D9FDD3] hover:bg-[#c6f6bf] text-[#075E54] font-bold text-sm px-4 py-2.5 flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-[#008069]" />
              JB-1290 Madad Chahiye
            </button>
          </div>
        </div>
      </div>

      <div className="pr-2 ml-4 sm:ml-10">
        <form
          onSubmit={handleRequestCallback}
          className="wa-bubble-out p-4 sm:p-5 space-y-3"
        >
          <h2 className="text-base font-bold text-[#075E54]">
            Callback Request Bhejein
          </h2>
          <div className="flex flex-wrap gap-2">
            {[
              'Bilty / GST Invoice issue',
              'Gaadi late hai',
              'Subscription plan upgrade',
              'Payment Raseed chahiye',
            ].map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => setIssueText(topic)}
                className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-[#B2E8AA] bg-white hover:bg-[#E7FCEB] text-xs font-semibold text-[#111B21] cursor-pointer"
              >
                {topic}
              </button>
            ))}
          </div>

          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              value={issueText}
              onChange={(e) => setIssueText(e.target.value)}
              placeholder="Apni samasya likhein (e.g., Booking ID ya route)..."
              className="flex-1 rounded-2xl border border-[#B2E8AA] bg-white focus:border-[#008069] p-3 text-sm text-[#111B21]"
              required
            />
            <button
              type="submit"
              aria-label="Send Call Back Request"
              className="w-12 h-12 rounded-full bg-[#008069] hover:bg-[#075E54] text-white flex items-center justify-center cursor-pointer shrink-0 shadow-xs"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] rounded-full bg-[#008069] hover:bg-[#075E54] text-white font-bold text-sm cursor-pointer"
          >
            Call Back Request Karein
          </button>

          {submittedTicket && (
            <div
              role="status"
              className="rounded-xl bg-white border border-[#BBEBC0] p-3 text-sm font-semibold text-[#075E54] flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Ticket {submittedTicket} darj ho gaya hai. Hamari team 5 minute mein call karegi.
              </span>
              <CheckCheck className="w-4 h-4 text-[#53BDEB] shrink-0" />
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

interface ProfileViewProps {
  activePlan: SubscriptionPlan | null;
  totalBookings: number;
  appRating?: AppRating | null;
  onManagePlans: () => void;
  onRateApp?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  activePlan,
  totalBookings,
  appRating = null,
  onManagePlans,
  onRateApp,
}) => {
  return (
    <div className="space-y-4">
      {/* Classic WhatsApp Business Profile Header Card */}
      <div className="bg-white rounded-2xl border border-[#E9EDEF] p-5 shadow-xs space-y-4">
        <div className="flex flex-col items-center text-center gap-2.5 pb-4 border-b border-[#E9EDEF]">
          <div className="w-20 h-20 rounded-full bg-[#075E54] border-[3px] border-[#25D366] text-white flex items-center justify-center font-extrabold text-2xl shadow-sm">
            AV
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#111B21] flex items-center justify-center gap-1.5">
              <span>Abhishek Verma Enterprises</span>
              <CheckCheck className="w-4 h-4 text-[#53BDEB] shrink-0" />
            </h1>
            <p className="text-sm text-[#667781]">
              +91 98260 11024 · Jabalpur Mandi, MP
            </p>
          </div>
        </div>

        {/* WhatsApp Settings-style Detail Rows */}
        <div className="divide-y divide-[#E9EDEF] text-sm">
          <div className="py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Building2 className="w-5 h-5 text-[#008069] shrink-0" />
              <div className="min-w-0">
                <div className="text-xs text-[#667781]">GSTIN &amp; Business Hub</div>
                <div className="font-mono-num font-bold text-[#111B21]">
                  23AAICS4912K1Z5 · Jabalpur - Katni
                </div>
              </div>
            </div>
          </div>

          <div className="py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Truck className="w-5 h-5 text-[#008069] shrink-0" />
              <div>
                <div className="text-xs text-[#667781]">Total Bookings</div>
                <div className="font-extrabold text-[#111B21] tabular-nums">
                  {totalBookings} trips
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#8696A0]" />
          </div>

          {onRateApp && (
            <button
              type="button"
              onClick={onRateApp}
              className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F7F8FA] rounded-xl px-1 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Star className="w-5 h-5 text-amber-500 fill-amber-400 shrink-0" />
                <div>
                  <div className="text-xs text-[#667781]">Rate the SIM App</div>
                  <div className="font-extrabold text-[#111B21] tabular-nums">
                    {appRating
                      ? `Rated ${appRating.stars}/5 Stars`
                      : 'Apna 1–5 Star Feedback Dein'}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#8696A0]" />
            </button>
          )}
        </div>
      </div>

      {/* Active Subscription Card (WhatsApp Catalog Row) */}
      <div className="bg-white rounded-2xl border border-[#E9EDEF] p-5 space-y-3 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {activePlan?.isBestValue ? (
              <Crown className="w-5 h-5 text-amber-600" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-[#008069]" />
            )}
            <h2 className="text-base font-bold text-[#111B21]">
              Active Subscription Plan
            </h2>
          </div>
          <button
            type="button"
            onClick={onManagePlans}
            className="text-sm font-bold text-[#008069] hover:underline cursor-pointer min-h-[36px]"
          >
            Upgrade Plan
          </button>
        </div>

        {activePlan ? (
          <div className="rounded-xl bg-[#D9FDD3] border border-[#BBEBC0] p-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="text-base font-extrabold text-[#111B21]">{activePlan.name}</div>
              <div className="text-sm font-semibold text-[#075E54]">{activePlan.quotaLabel}</div>
            </div>
            <div className="text-right">
              <div className="text-base font-extrabold text-[#111B21] tabular-nums">
                {activePlan.priceLabel}
              </div>
              <div className="text-xs text-[#54656F]">{activePlan.durationText}</div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-[#F0F2F5] border border-[#E9EDEF] p-3.5 flex items-center justify-between gap-3">
            <span className="text-sm text-[#54656F]">
              Abhi koi monthly plan active nahi hai
            </span>
            <button
              type="button"
              onClick={onManagePlans}
              className="min-h-[40px] px-4 py-2 rounded-full bg-[#008069] hover:bg-[#075E54] text-white text-xs font-bold cursor-pointer shrink-0"
            >
              Choose Plan
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
