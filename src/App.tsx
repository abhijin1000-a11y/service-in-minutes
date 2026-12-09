import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  CheckCheck,
  Download,
  FileCheck2,
  FileText,
  MapPin,
  Navigation,
  Pin,
  Plus,
  Receipt,
  Search,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { AdvanceBookingCalendar } from './components/AdvanceBookingCalendar';
import { BiltyModal } from './components/BiltyModal';
import { BookingModal } from './components/BookingModal';
import { BottomNav } from './components/BottomNav';
import { DeliveryDistanceBar } from './components/DeliveryDistanceBar';
import { DocumentScannerModal } from './components/DocumentScannerModal';
import { DriverChatMessage, DriverChatModal } from './components/DriverChatModal';
import { DriverRatingModal } from './components/DriverRatingModal';
import { DriverVehicleCard } from './components/DriverVehicleCard';
import { FareEstimator } from './components/FareEstimator';
import { LiveTrackModal } from './components/LiveTrackModal';
import { MetaTruckAction } from './components/MetaTruckButton';
import { NotificationsModal, PlanCheckoutModal } from './components/Overlays';
import { PremiumView } from './components/PremiumView';
import { RateAppSection } from './components/RateAppSection';
import {
  BookingsView,
  ProfileView,
  SupportView,
  WalletView,
} from './components/SecondaryTabs';
import { SimHeader } from './components/SimHeader';
import { SubscriptionSection } from './components/SubscriptionSection';
import { TripSummaryModal } from './components/TripSummaryModal';
import {
  INITIAL_BOOKINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_TRANSACTIONS,
  POPULAR_CITIES,
  SUBSCRIPTION_PLANS,
  TRUCK_OPTIONS,
} from './data/simData';
import {
  AppRating,
  AutoRefillConfig,
  Booking,
  DriverRating,
  NavTab,
  NotificationItem,
  ScannedDocument,
  SosAlert,
  SubscriptionPlan,
  WalletTransaction,
} from './types';
import { GpsCoordinates } from './utils/fareCalculator';

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookings, setBookings] = useState<Booking[]>(() =>
    loadStored('sim_bookings_v1', INITIAL_BOOKINGS)
  );
  const [transactions, setTransactions] = useState<WalletTransaction[]>(() =>
    loadStored('sim_transactions_v1', INITIAL_TRANSACTIONS)
  );
  const [walletBalance, setWalletBalance] = useState<number>(() =>
    loadStored('sim_wallet_balance_v1', 14850)
  );
  const [autoRefillConfig, setAutoRefillConfig] = useState<AutoRefillConfig>(() =>
    loadStored('sim_auto_refill_v1', {
      enabled: true,
      minThreshold: 5000,
      topUpAmount: 10000,
      paymentMethod: 'HDFC Business UPI AutoPay',
    })
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadStored('sim_notifications_v1', INITIAL_NOTIFICATIONS)
  );
  const [activePlanId, setActivePlanId] = useState<string | null>(() =>
    loadStored('sim_active_plan_v1', null)
  );

  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [selectedIsoDate, setSelectedIsoDate] = useState<string>(todayIso);
  const [selectedDateLabel, setSelectedDateLabel] = useState<string>('Aaj');

  // Modals & Drawers
  const [trackBooking, setTrackBooking] = useState<Booking | null>(null);
  const [biltyBooking, setBiltyBooking] = useState<Booking | null>(null);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [bookPrefill, setBookPrefill] = useState<{
    fromCity: string;
    toCity: string;
    truckId: string;
  }>({
    fromCity: 'Jabalpur',
    toCity: 'Katni',
    truckId: TRUCK_OPTIONS[0].id,
  });
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlan | null>(null);
  const [ratingBooking, setRatingBooking] = useState<Booking | null>(null);
  const [summaryBooking, setSummaryBooking] = useState<Booking | null>(null);
  const [scannerBookingId, setScannerBookingId] = useState<string | null>(null);
  const [chatBookingId, setChatBookingId] = useState<string | null>(null);
  const [chatMessagesByBooking, setChatMessagesByBooking] = useState<
    Record<string, DriverChatMessage[]>
  >(() => loadStored('sim_driver_chats_v1', {}));
  const [sosAlerts, setSosAlerts] = useState<SosAlert[]>(() =>
    loadStored('sim_sos_alerts_v1', [])
  );
  const [appRating, setAppRating] = useState<AppRating | null>(() =>
    loadStored('sim_app_rating_v1', null)
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem('sim_bookings_v1', JSON.stringify(bookings));
      window.localStorage.setItem('sim_transactions_v1', JSON.stringify(transactions));
      window.localStorage.setItem('sim_wallet_balance_v1', JSON.stringify(walletBalance));
      window.localStorage.setItem('sim_auto_refill_v1', JSON.stringify(autoRefillConfig));
      window.localStorage.setItem('sim_notifications_v1', JSON.stringify(notifications));
      window.localStorage.setItem('sim_active_plan_v1', JSON.stringify(activePlanId));
      window.localStorage.setItem('sim_driver_chats_v1', JSON.stringify(chatMessagesByBooking));
      window.localStorage.setItem('sim_sos_alerts_v1', JSON.stringify(sosAlerts));
      window.localStorage.setItem('sim_app_rating_v1', JSON.stringify(appRating));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    bookings,
    transactions,
    walletBalance,
    autoRefillConfig,
    notifications,
    activePlanId,
    chatMessagesByBooking,
    sosAlerts,
    appRating,
  ]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  const primaryActiveBooking = useMemo(
    () => bookings.find((b) => b.id === 'JB-1290') ?? bookings[0],
    [bookings]
  );

  const activeBookingsList = useMemo(() => bookings, [bookings]);

  const activePlan = useMemo(
    () => SUBSCRIPTION_PLANS.find((p) => p.id === activePlanId) ?? null,
    [activePlanId]
  );

  const scannerBooking = useMemo(
    () => bookings.find((b) => b.id === scannerBookingId) ?? null,
    [bookings, scannerBookingId]
  );

  const chatBooking = useMemo(
    () => bookings.find((b) => b.id === chatBookingId) ?? null,
    [bookings, chatBookingId]
  );

  // Live search matches across Bookings, Cities, and Trucks
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;

    const matchingBookings = bookings.filter(
      (b) =>
        b.id.toLowerCase().includes(q) ||
        b.routeLabel.toLowerCase().includes(q) ||
        b.truckType.toLowerCase().includes(q) ||
        b.vehicleNumber.toLowerCase().includes(q)
    );
    const matchingCities = POPULAR_CITIES.filter((c) => c.toLowerCase().includes(q));
    const matchingTrucks = TRUCK_OPTIONS.filter((t) => t.name.toLowerCase().includes(q));

    return { matchingBookings, matchingCities, matchingTrucks };
  }, [searchQuery, bookings]);

  const executeAutoRefill = (
    currentBalanceAfterDebit: number,
    config: AutoRefillConfig,
    reasonText: string
  ): number => {
    const refillAmt = config.topUpAmount;
    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    setAutoRefillConfig((prev) => ({
      ...prev,
      lastTriggeredAt: `Aaj, ${nowTime}`,
    }));
    setTransactions((prev) => [
      {
        id: `TXN-${Math.floor(9400 + Math.random() * 550)}`,
        title: 'Auto-Refill Top-up Request',
        subtitle: `${config.paymentMethod} · ${reasonText}`,
        date: `Aaj, ${nowTime}`,
        amount: refillAmt,
        type: 'credit',
        receiptId: `RSD-AUTO${Date.now().toString().slice(-4)}`,
      },
      ...prev,
    ]);
    setNotifications((prev) => [
      {
        id: `n-auto-${Date.now()}`,
        title: `Auto-Refill Triggered (+Rs ${refillAmt.toLocaleString('en-IN')})`,
        message: `Balance Rs ${config.minThreshold.toLocaleString('en-IN')} se kam hone par ${config.paymentMethod} se Rs ${refillAmt.toLocaleString('en-IN')} add kiye gaye.`,
        time: 'Abhi',
        unread: true,
      },
      ...prev,
    ]);
    showToast(`Auto-Refill triggered! +Rs ${refillAmt.toLocaleString('en-IN')} wallet mein add ho gaye.`);
    return currentBalanceAfterDebit + refillAmt;
  };

  const handleConfirmBooking = (newBooking: Booking) => {
    const isZeroAdvance = newBooking.paymentMode === 'Plan Credit';
    setBookings((prev) => [newBooking, ...prev]);

    if (isZeroAdvance) {
      setTransactions((prev) => [
        {
          id: `TXN-${Math.floor(9100 + Math.random() * 800)}`,
          title: `Booking ${newBooking.id} (No Advance)`,
          subtitle: `${newBooking.routeLabel} · Plan Credit`,
          date: `${newBooking.dateLabel}, Abhi`,
          amount: 0,
          type: 'debit',
          receiptId: `RSD-${newBooking.id}`,
        },
        ...prev,
      ]);
      showToast(
        `Booking ${newBooking.id} confirm! Premium Zero Advance + Priority Truck active.`
      );
    } else {
      setTransactions((prev) => [
        {
          id: `TXN-${Math.floor(9100 + Math.random() * 800)}`,
          title: `Booking ${newBooking.id} Payment`,
          subtitle: `${newBooking.routeLabel} · ${newBooking.truckType}`,
          date: `${newBooking.dateLabel}, Abhi`,
          amount: newBooking.fareAmount,
          type: 'debit',
          receiptId: `RSD-${newBooking.id}`,
        },
        ...prev,
      ]);

      const balanceAfterBooking = Math.max(0, walletBalance - newBooking.fareAmount);
      if (autoRefillConfig.enabled && balanceAfterBooking < autoRefillConfig.minThreshold) {
        const refilled = executeAutoRefill(
          balanceAfterBooking,
          autoRefillConfig,
          `Threshold < Rs ${autoRefillConfig.minThreshold.toLocaleString('en-IN')}`
        );
        setWalletBalance(refilled);
      } else {
        setWalletBalance(balanceAfterBooking);
        showToast(`Booking ${newBooking.id} confirm ho gayi!`);
      }
    }

    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: `Booking Confirmed: ${newBooking.id}`,
        message: `${newBooking.routeLabel} (${newBooking.truckType}) · ${newBooking.dateLabel}`,
        time: 'Abhi',
        unread: true,
        bookingId: newBooking.id,
      },
      ...prev,
    ]);
    setIsBookModalOpen(false);
  };

  const handleActivatePlan = (plan: SubscriptionPlan) => {
    setActivePlanId(plan.id);
    setTransactions((prev) => [
      {
        id: `TXN-${Math.floor(9200 + Math.random() * 700)}`,
        title: `${plan.name} Subscription Plan`,
        subtitle: `${plan.quotaLabel} · ${plan.durationText}`,
        date: 'Aaj, Abhi',
        amount: plan.priceAmount,
        type: 'debit',
        receiptId: `RSD-PLAN-${plan.id.toUpperCase()}`,
      },
      ...prev,
    ]);

    const balanceAfterPlan = Math.max(0, walletBalance - plan.priceAmount);
    if (autoRefillConfig.enabled && balanceAfterPlan < autoRefillConfig.minThreshold) {
      const refilled = executeAutoRefill(
        balanceAfterPlan,
        autoRefillConfig,
        `Threshold < Rs ${autoRefillConfig.minThreshold.toLocaleString('en-IN')}`
      );
      setWalletBalance(refilled);
    } else {
      setWalletBalance(balanceAfterPlan);
      showToast(`${plan.name} plan (${plan.priceLabel}) activate ho gaya!`);
    }

    setCheckoutPlan(null);
  };

  const handleSaveAutoRefill = (nextConfig: AutoRefillConfig) => {
    setAutoRefillConfig(nextConfig);
    if (nextConfig.enabled && walletBalance < nextConfig.minThreshold) {
      const refilled = executeAutoRefill(
        walletBalance,
        nextConfig,
        `Threshold Rs ${nextConfig.minThreshold.toLocaleString('en-IN')} check`
      );
      setWalletBalance(refilled);
    }
  };

  const handleTriggerAutoRefillNow = () => {
    const refilled = executeAutoRefill(
      walletBalance,
      autoRefillConfig,
      'Instant Auto-Refill Request'
    );
    setWalletBalance(refilled);
  };

  const handleWalletTopUp = (amt: number) => {
    setWalletBalance((b) => b + amt);
    setTransactions((prev) => [
      {
        id: `TXN-${Math.floor(9300 + Math.random() * 600)}`,
        title: 'SIM Wallet UPI Top-up',
        subtitle: 'Instant UPI Add Money',
        date: 'Aaj, Abhi',
        amount: amt,
        type: 'credit',
        receiptId: `RSD-UPI${Date.now().toString().slice(-4)}`,
      },
      ...prev,
    ]);
  };

  const handleDownloadWalletReceipt = (tx: WalletTransaction) => {
    const matchingBooking = bookings.find((b) => tx.title.includes(b.id));
    if (matchingBooking) {
      setBiltyBooking(matchingBooking);
    } else {
      showToast(`Raseed ${tx.receiptId} (Rs ${tx.amount}) ready hai.`);
    }
  };

  const scrollToSubscriptions = () => {
    setActiveTab('premium');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToFareEstimator = () => {
    setActiveTab('home');
    setTimeout(() => {
      document
        .getElementById('fare-estimator')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const input = document.getElementById('estimator-source-city') as HTMLInputElement | null;
      input?.focus({ preventScroll: true });
    }, 80);
  };

  const scrollToRateApp = () => {
    setActiveTab('home');
    setTimeout(() => {
      document
        .getElementById('rate-the-app')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleSubmitAppRating = (rating: AppRating) => {
    setAppRating(rating);
    showToast(`Dhanyavaad! SIM App ko ${rating.stars}-star rating dene ke liye shukriya.`);
  };

  const handleTriggerSos = (booking: Booking, gps: GpsCoordinates) => {
    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const newAlert: SosAlert = {
      id: `SOS-${Math.floor(1000 + Math.random() * 8999)}`,
      bookingId: booking.id,
      driverName: booking.driverName,
      vehicleNumber: booking.vehicleNumber,
      routeLabel: booking.routeLabel,
      alertMessage: 'Driver in distress',
      latitude: gps.lat,
      longitude: gps.lng,
      coordinatesLabel: gps.formatted,
      sentAt: nowTime,
    };

    setSosAlerts((prev) => [newAlert, ...prev]);
    setNotifications((prev) => [
      {
        id: `n-sos-${Date.now()}`,
        title: `SOS Alert Sent (${booking.id})`,
        message: `Driver in distress alert sent to support team. GPS: ${gps.formatted}`,
        time: 'Abhi',
        unread: true,
        bookingId: booking.id,
      },
      ...prev,
    ]);
    showToast(`SOS Alert sent! "Driver in distress" · GPS ${gps.formatted}`);
  };

  const handleMarkDelivered = (booking: Booking) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === booking.id
          ? {
              ...b,
              status: 'Delivered',
              progressPercent: 100,
              etaText: 'Delivered · POD & Bilty Verified',
              currentLocation: `${b.toCity} Unloading Hub`,
            }
          : b
      )
    );
    showToast(`Booking ${booking.id} delivered! Ab aap driver ko rate kar sakte hain.`);
  };

  const handleSubmitDriverRating = (bookingId: string, rating: DriverRating) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, driverRating: rating } : b))
    );
    setRatingBooking(null);
    showToast(`${bookingId} ke liye ${rating.stars}-star driver rating submit ho gayi!`);
  };

  const handleUploadDocument = (bookingId: string, doc: ScannedDocument) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, documents: [doc, ...(b.documents ?? [])] }
          : b
      )
    );
    setNotifications((prev) => [
      {
        id: `n-doc-${Date.now()}`,
        title: `${doc.docType} Uploaded (${bookingId})`,
        message: `${doc.docType} document scan karke booking ${bookingId} par save kar diya gaya hai.`,
        time: 'Abhi',
        unread: true,
        bookingId,
      },
      ...prev,
    ]);
    showToast(`${doc.docType} document ${bookingId} par upload ho gaya!`);
  };

  const handleDeleteDocument = (bookingId: string, docId: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              documents: (b.documents ?? []).filter((d) => d.id !== docId),
            }
          : b
      )
    );
    showToast('Document hata diya gaya.');
  };

  const getMessagesForBooking = (booking: Booking): DriverChatMessage[] => {
    if (chatMessagesByBooking[booking.id]) {
      return chatMessagesByBooking[booking.id];
    }
    return [
      {
        id: `init-${booking.id}`,
        sender: 'driver',
        text: `Namaste! Main ${booking.driverName} (${booking.vehicleNumber}) hoon. ${booking.routeLabel} trip par hoon.`,
        time: '09:10 AM',
      },
    ];
  };

  const handleSendDriverChatMessage = (booking: Booking, text: string) => {
    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: DriverChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      time: nowTime,
    };

    const existing = getMessagesForBooking(booking);
    setChatMessagesByBooking((prev) => ({
      ...prev,
      [booking.id]: [...existing, userMsg],
    }));

    const lower = text.toLowerCase();
    let replyText = `Ji sir, message mil gaya. Abhi location: ${booking.currentLocation}.`;
    if (lower.includes('where')) {
      replyText = `Sir main abhi ${booking.currentLocation} par hoon (${booking.routeLabel}).`;
    } else if (lower.includes('arrival') || lower.includes('time')) {
      replyText = `Estimated update: ${booking.etaText}.`;
    } else if (lower.includes('assistance') || lower.includes('help')) {
      replyText = `Ji bataiye kya sahayata chahiye? Aap mujhe direct Call Driver button se call bhi kar sakte hain.`;
    } else if (lower.includes('call') || lower.includes('reach')) {
      replyText = `Bilkul sir, ${booking.toCity} pahuchte hi aapko call karunga.`;
    }

    setTimeout(() => {
      const replyTime = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      setChatMessagesByBooking((prev) => {
        const list = prev[booking.id] ?? existing;
        return {
          ...prev,
          [booking.id]: [
            ...list,
            {
              id: `d-${Date.now()}`,
              sender: 'driver',
              text: replyText,
              time: replyTime,
            },
          ],
        };
      });
    }, 450);
  };

  return (
    <div className="min-h-screen wa-wallpaper text-[#111B21] pb-24">
      <SimHeader
        unreadCount={unreadCount}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onOpenScanner={() => setScannerBookingId(primaryActiveBooking.id)}
        onOpenProfile={() => setActiveTab('profile')}
        onLogoClick={() => setActiveTab('home')}
      />

      {/* Non-blocking status toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md rounded-2xl bg-[#075E54] border border-[#00A884]/40 text-white px-4 py-3 shadow-lg flex items-center justify-between gap-3 text-sm font-semibold"
        >
          <span className="flex items-center gap-2">
            <CheckCheck className="w-4 h-4 text-[#25D366] shrink-0" />
            {toastMessage}
          </span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-[#D9FDD3] hover:text-white p-1 cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 space-y-5">
        {activeTab === 'home' && (
          <>
            {/* Search Bar + Main Big Live Track Button */}
            <section aria-label="Search and Quick Live Track" className="space-y-3">
              <div className="flex items-center gap-2 rounded-full bg-white border border-[#E9EDEF] shadow-xs px-3.5 py-1 focus-within:border-[#008069] transition-colors">
                <label htmlFor="sim-search" className="sr-only">
                  Truck, Location ya Booking ID search karein
                </label>
                <Search className="w-5 h-5 text-[#54656F] shrink-0 pointer-events-none" />
                <input
                  id="sim-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Truck, Location ya Booking ID search karein..."
                  className="flex-1 min-w-0 min-h-[42px] bg-transparent border-0 focus:outline-none text-sm sm:text-base text-[#111B21] placeholder:text-[#54656F]"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#54656F] hover:bg-[#F0F2F5] hover:text-[#111B21] cursor-pointer shrink-0"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : (
                  <MetaTruckAction variant="search" onClick={scrollToFareEstimator} />
                )}
              </div>

              {/* Instant Search Results Panel */}
              {searchResults && (
                <div className="rounded-2xl rounded-tl-sm border border-[#E9EDEF] bg-white p-3.5 shadow-xs space-y-2.5">
                  <div className="text-xs font-bold text-[#008069]">
                    Search Results for &ldquo;{searchQuery}&rdquo;
                  </div>

                  {searchResults.matchingBookings.length === 0 &&
                  searchResults.matchingCities.length === 0 &&
                  searchResults.matchingTrucks.length === 0 ? (
                    <div className="text-sm text-[#54656F]">
                      Koi match nahi mila. Try &ldquo;JB-1290&rdquo;, &ldquo;Katni&rdquo;, ya &ldquo;10 Ton&rdquo;.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {searchResults.matchingBookings.map((b) => (
                        <div
                          key={b.id}
                          className="bg-[#F0F2F5] rounded-xl border border-[#E9EDEF] p-3 flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="text-sm font-bold text-[#111B21]">
                              {b.id} · {b.routeLabel}
                            </div>
                            <div className="text-xs text-[#54656F]">
                              {b.truckType} · {b.dateLabel}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setTrackBooking(b)}
                            className="min-h-[40px] px-4 rounded-full bg-[#008069] hover:bg-[#075E54] text-white text-xs font-bold cursor-pointer shrink-0"
                          >
                            Live Track
                          </button>
                        </div>
                      ))}

                      {(searchResults.matchingCities.length > 0 ||
                        searchResults.matchingTrucks.length > 0) && (
                        <div className="flex flex-wrap gap-2">
                          {searchResults.matchingCities.map((city) => (
                            <button
                              key={city}
                              type="button"
                              onClick={() => setIsBookModalOpen(true)}
                              className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-[#D9FDD3] border border-[#BBEBC0] hover:border-[#008069] text-xs font-bold text-[#075E54] flex items-center gap-1.5 cursor-pointer"
                            >
                              <MapPin className="w-3.5 h-3.5 text-[#008069]" />
                              Book {city} Truck
                            </button>
                          ))}
                          {searchResults.matchingTrucks.map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setIsBookModalOpen(true)}
                              className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-[#D9FDD3] border border-[#BBEBC0] hover:border-[#008069] text-xs font-bold text-[#075E54] flex items-center gap-1.5 cursor-pointer"
                            >
                              <Truck className="w-3.5 h-3.5 text-[#008069]" />
                              {t.name} ({t.capacity})
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Main Big Button: Live Track (WhatsApp Pinned Broadcast Style) */}
              <button
                type="button"
                onClick={() => setTrackBooking(primaryActiveBooking)}
                className="w-full min-h-[64px] rounded-2xl bg-[#008069] hover:bg-[#075E54] active:scale-[0.99] text-white px-4 sm:px-5 py-3.5 shadow-sm flex items-center justify-between gap-3 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-[#25D366]/25 border border-[#D9FDD3]/40 flex items-center justify-center shrink-0">
                    <Navigation className="w-5 h-5 text-[#D9FDD3]" />
                  </div>
                  <div className="text-left min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Pin className="w-3.5 h-3.5 text-[#D9FDD3] shrink-0" />
                      <span className="text-lg sm:text-xl font-extrabold leading-tight">
                        Live Track
                      </span>
                      <CheckCheck className="w-4 h-4 text-[#53BDEB] shrink-0" />
                    </div>
                    <div className="text-xs sm:text-sm text-[#D9FDD3] truncate">
                      {primaryActiveBooking.id} · {primaryActiveBooking.routeLabel} ({primaryActiveBooking.truckType})
                    </div>
                  </div>
                </div>
                <span className="px-3.5 py-2 rounded-full bg-[#D9FDD3] text-[#075E54] text-xs font-extrabold shrink-0">
                  Track Now
                </span>
              </button>
            </section>

            {/* WhatsApp Centered Date / System Divider Pill */}
            <div className="flex justify-center">
              <span className="px-3 py-1 rounded-lg bg-white/95 text-[#54656F] text-[11px] font-bold shadow-2xs uppercase tracking-wide">
                TODAY · SIM QUICK SERVICES
              </span>
            </div>

            {/* 4 Main Cards */}
            <section aria-label="Quick Services" className="px-2">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={() => setIsBookModalOpen(true)}
                  className="min-h-[108px] wa-bubble-in hover:bg-[#F7F8FA] p-4 text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-full bg-[#E7FCEB] text-[#008069] flex items-center justify-center">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-base font-extrabold text-[#111B21] leading-snug">
                      Truck Book Karo
                    </div>
                    <div className="text-xs text-[#667781] mt-0.5">
                      10 Ton se 50 Ton tak
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTrackBooking(primaryActiveBooking)}
                  className="min-h-[108px] wa-bubble-in hover:bg-[#F7F8FA] p-4 text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-full bg-[#E7FCEB] text-[#008069] flex items-center justify-center">
                    <Navigation className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-base font-extrabold text-[#111B21] leading-snug">
                      Live Track Truck
                    </div>
                    <div className="text-xs text-[#667781] mt-0.5">
                      Real-time GPS &amp; ETA
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('wallet')}
                  className="min-h-[108px] wa-bubble-in hover:bg-[#F7F8FA] p-4 text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-full bg-[#E7FCEB] text-[#008069] flex items-center justify-center">
                    <Receipt className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-base font-extrabold text-[#111B21] leading-snug">
                      Payment / Raseed
                    </div>
                    <div className="text-xs text-[#667781] mt-0.5 tabular-nums">
                      Balance: Rs {walletBalance.toLocaleString('en-IN')}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setBiltyBooking(primaryActiveBooking)}
                  className="min-h-[108px] wa-bubble-in hover:bg-[#F7F8FA] p-4 text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-full bg-[#E7FCEB] text-[#008069] flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-base font-extrabold text-[#111B21] leading-snug">
                      Download Bilty
                    </div>
                    <div className="text-xs text-[#667781] mt-0.5">
                      Digital LR &amp; GST Slip
                    </div>
                  </div>
                </button>
              </div>
            </section>

            {/* Fare Estimator Section */}
            <FareEstimator
              activePlanId={activePlanId}
              onBookWithEstimate={(fromCity, toCity, truckId) => {
                setBookPrefill({ fromCity, toCity, truckId });
                setIsBookModalOpen(true);
              }}
            />

            {/* Advance Booking Section */}
            <AdvanceBookingCalendar
              selectedIsoDate={selectedIsoDate}
              onSelectDate={(iso, label) => {
                setSelectedIsoDate(iso);
                setSelectedDateLabel(label);
              }}
              onBookForSelectedDate={(iso, label) => {
                setSelectedIsoDate(iso);
                setSelectedDateLabel(label);
                setIsBookModalOpen(true);
              }}
            />

            {/* Subscription Section - 7 Slab */}
            <SubscriptionSection
              plans={SUBSCRIPTION_PLANS}
              activePlanId={activePlanId}
              onChoosePlan={(plan) => setCheckoutPlan(plan)}
            />

            {/* Active Booking Section */}
            <section aria-labelledby="active-booking-heading" className="space-y-3">
              <div className="flex justify-center">
                <span className="px-3 py-1 rounded-lg bg-white/95 text-[#54656F] text-[11px] font-bold shadow-2xs uppercase tracking-wide">
                  ACTIVE BOOKING CHATS
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-1">
                <div>
                  <h2
                    id="active-booking-heading"
                    className="text-base sm:text-lg font-bold text-[#111B21]"
                  >
                    Active Booking
                  </h2>
                  <p className="text-xs sm:text-sm text-[#54656F]">
                    Chalti hui aur scheduled gaadiyan
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('bookings')}
                  className="text-xs sm:text-sm font-bold text-[#075E54] bg-[#D9FDD3] hover:bg-[#c6f6bf] rounded-full min-h-[38px] px-3.5 cursor-pointer transition-colors shadow-2xs"
                >
                  Sabhi Dekhein →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pl-2">
                {activeBookingsList.map((booking) => (
                  <article
                    key={booking.id}
                    onClick={(e) => {
                      if ((e.target as HTMLElement).closest('button, a')) return;
                      setSummaryBooking(booking);
                    }}
                    className="wa-bubble-in hover:ring-1 hover:ring-[#008069]/40 p-4 sm:p-5 space-y-3.5 cursor-pointer transition-all"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#667781]">
                          <span className="font-mono-num font-extrabold text-[#008069] text-sm">
                            Booking {booking.id}
                          </span>
                          <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB] shrink-0" />
                          <span aria-hidden="true">·</span>
                          <span>{booking.dateLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{booking.status}</span>
                        </div>

                        <h3 className="text-lg font-extrabold text-[#111B21] mt-1">
                          {booking.routeLabel}
                        </h3>

                        <p className="text-sm font-semibold text-[#54656F] mt-0.5">
                          {booking.truckType}
                          <span className="mx-1.5 text-[#8696A0]" aria-hidden="true">·</span>
                          <span className="font-mono-num text-[#667781]">{booking.vehicleNumber}</span>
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
                        <div className="text-xs text-[#008069] font-semibold mt-0.5">
                          {booking.paymentMode}
                        </div>
                        <button
                          type="button"
                          onClick={() => setSummaryBooking(booking)}
                          className="text-[11px] font-bold text-[#008069] hover:underline mt-1 cursor-pointer"
                        >
                          Trip Summary →
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl rounded-tr-sm bg-[#D9FDD3] border border-[#BBEBC0] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-[#111B21]">
                      <span className="font-medium truncate">{booking.etaText}</span>
                      {booking.status === 'In Transit' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-extrabold text-[#075E54] tabular-nums">
                            {booking.progressPercent}%
                          </span>
                          <button
                            type="button"
                            onClick={() => handleMarkDelivered(booking)}
                            className="px-3 py-1 rounded-full bg-white border border-[#008069]/30 text-[#075E54] hover:bg-[#E7FCEB] font-bold text-[11px] cursor-pointer"
                          >
                            Mark Delivered
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Visual Linear Delivery Distance Progress Bar */}
                    <DeliveryDistanceBar booking={booking} />

                    {/* Driver Details with Driver Photo & Truck Photo */}
                    <DriverVehicleCard
                      booking={booking}
                      onChatDriver={(b) => setChatBookingId(b.id)}
                    />

                    {/* Submitted Post-Delivery Rating Display */}
                    {booking.status === 'Delivered' && booking.driverRating && (
                      <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`w-4 h-4 ${
                                  s <= booking.driverRating!.stars
                                    ? 'text-amber-500 fill-amber-400'
                                    : 'text-[#D1D7DB]'
                                }`}
                              />
                            ))}
                            <span className="text-xs font-extrabold text-amber-950 ml-1 tabular-nums">
                              {booking.driverRating.stars}/5 · {booking.driverName}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setRatingBooking(booking)}
                            className="text-xs font-bold text-[#008069] hover:underline cursor-pointer"
                          >
                            Edit Rating
                          </button>
                        </div>
                        {(booking.driverRating.feedback || booking.driverRating.tags.length > 0) && (
                          <p className="text-xs text-amber-900/90">
                            {booking.driverRating.tags.join(' · ')}
                            {booking.driverRating.feedback
                              ? ` — "${booking.driverRating.feedback}"`
                              : ''}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2.5">
                      {booking.status === 'Delivered' ? (
                        <button
                          type="button"
                          onClick={() => setRatingBooking(booking)}
                          className="min-h-[46px] rounded-full bg-[#008069] hover:bg-[#075E54] active:scale-[0.98] text-white font-bold text-sm px-4 py-2.5 flex items-center justify-center gap-2 transition-all cursor-pointer"
                        >
                          <Star className="w-4 h-4 shrink-0" />
                          <span>{booking.driverRating ? 'Update Rating' : 'Rate Driver'}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setTrackBooking(booking)}
                          className="min-h-[46px] rounded-full bg-[#008069] hover:bg-[#075E54] active:scale-[0.98] text-white font-bold text-sm px-4 py-2.5 flex items-center justify-center gap-2 transition-all cursor-pointer"
                        >
                          <Navigation className="w-4 h-4 shrink-0" />
                          <span>Live Track</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setBiltyBooking(booking)}
                        className="min-h-[46px] rounded-full border border-[#D1D7DB] bg-[#F0F2F5] hover:bg-[#E9EDEF] active:scale-[0.98] text-[#111B21] font-bold text-sm px-4 py-2.5 flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <Download className="w-4 h-4 shrink-0 text-[#008069]" />
                        <span>Bilty Download</span>
                      </button>
                    </div>

                    {/* Scan & Upload POD / LR Document Row */}
                    <div className="pt-1 space-y-2">
                      <button
                        type="button"
                        onClick={() => setScannerBookingId(booking.id)}
                        className="w-full min-h-[44px] rounded-full border border-[#BBEBC0] bg-[#E7FCEB] hover:bg-[#D9FDD3] text-[#075E54] font-bold text-xs sm:text-sm px-3.5 py-2 flex items-center justify-center gap-2 transition-colors cursor-pointer"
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

                      {booking.documents && booking.documents.length > 0 && (
                        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                          {booking.documents.map((doc) => (
                            <button
                              key={doc.id}
                              type="button"
                              onClick={() => setScannerBookingId(booking.id)}
                              className="flex items-center gap-2 rounded-xl border border-[#E9EDEF] bg-[#F0F2F5] px-2.5 py-1.5 text-left shrink-0 cursor-pointer hover:border-[#008069]"
                            >
                              <img
                                src={doc.imageDataUrl}
                                alt={doc.docType}
                                className="w-8 h-8 rounded object-cover border border-[#D1D7DB] bg-white"
                              />
                              <div className="text-[11px] leading-tight">
                                <div className="font-extrabold text-[#111B21]">{doc.docType}</div>
                                <div className="text-[#667781]">{doc.capturedAt}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-1 pt-0.5 text-[10px] text-[#667781] tabular-nums">
                      <span>{booking.dateLabel}</span>
                      <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Rate the App Section at the End (Last mai) */}
            <RateAppSection
              id="rate-the-app"
              appRating={appRating}
              onSubmitAppRating={handleSubmitAppRating}
            />
          </>
        )}

        {activeTab === 'bookings' && (
          <BookingsView
            bookings={bookings}
            onLiveTrack={(b) => setTrackBooking(b)}
            onDownloadBilty={(b) => setBiltyBooking(b)}
            onRateDriver={(b) => setRatingBooking(b)}
            onScanDocuments={(b) => setScannerBookingId(b.id)}
            onChatDriver={(b) => setChatBookingId(b.id)}
            onOpenSummary={(b) => setSummaryBooking(b)}
            onBookNew={() => setIsBookModalOpen(true)}
          />
        )}

        {activeTab === 'wallet' && (
          <WalletView
            balance={walletBalance}
            transactions={transactions}
            autoRefillConfig={autoRefillConfig}
            onSaveAutoRefill={handleSaveAutoRefill}
            onTriggerAutoRefillNow={handleTriggerAutoRefillNow}
            onAddMoney={handleWalletTopUp}
            onDownloadReceipt={handleDownloadWalletReceipt}
          />
        )}

        {activeTab === 'premium' && (
          <PremiumView
            plans={SUBSCRIPTION_PLANS}
            activePlan={activePlan}
            activePlanId={activePlanId}
            onChoosePlan={(plan) => setCheckoutPlan(plan)}
          />
        )}

        {activeTab === 'support' && <SupportView sosAlerts={sosAlerts} />}

        {activeTab === 'profile' && (
          <ProfileView
            activePlan={activePlan}
            totalBookings={bookings.length}
            appRating={appRating}
            onManagePlans={scrollToSubscriptions}
            onRateApp={scrollToRateApp}
          />
        )}
      </main>

      {/* WhatsApp Bottom-Right Floating Stack: Meta-AI Style Truck 'Bhada Pata Kre' + Green Book Truck FAB */}
      {(activeTab === 'home' || activeTab === 'bookings') && (
        <div className="fixed bottom-20 right-4 sm:right-6 z-30 flex flex-col items-end gap-2.5">
          <MetaTruckAction variant="fab" onClick={scrollToFareEstimator} />
          <button
            type="button"
            onClick={() => setIsBookModalOpen(true)}
            aria-label="Truck Book Karo"
            title="Truck Book Karo"
            className="h-14 px-4 rounded-2xl bg-[#00A884] hover:bg-[#008069] active:scale-95 text-white shadow-lg flex items-center gap-2 font-extrabold text-sm transition-all cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Book Truck</span>
          </button>
        </div>
      )}

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Interactive Overlays */}
      <LiveTrackModal
        booking={trackBooking}
        activeSosAlert={
          trackBooking
            ? sosAlerts.find((a) => a.bookingId === trackBooking.id) ?? null
            : null
        }
        onTriggerSos={handleTriggerSos}
        onMarkDelivered={(b) => {
          handleMarkDelivered(b);
          setRatingBooking({ ...b, status: 'Delivered', progressPercent: 100 });
        }}
        onClose={() => setTrackBooking(null)}
        onDownloadBilty={(b) => setBiltyBooking(b)}
      />

      <DriverRatingModal
        booking={ratingBooking}
        onClose={() => setRatingBooking(null)}
        onSubmitRating={handleSubmitDriverRating}
      />

      <DocumentScannerModal
        booking={scannerBooking}
        onClose={() => setScannerBookingId(null)}
        onUploadDocument={handleUploadDocument}
        onDeleteDocument={handleDeleteDocument}
      />

      <DriverChatModal
        booking={chatBooking}
        messages={chatBooking ? getMessagesForBooking(chatBooking) : []}
        onSendMessage={handleSendDriverChatMessage}
        onClose={() => setChatBookingId(null)}
      />

      <TripSummaryModal
        booking={summaryBooking}
        onClose={() => setSummaryBooking(null)}
        onLiveTrack={(b) => setTrackBooking(b)}
        onDownloadBilty={(b) => setBiltyBooking(b)}
      />

      <BiltyModal
        booking={biltyBooking}
        onClose={() => setBiltyBooking(null)}
      />

      <BookingModal
        isOpen={isBookModalOpen}
        initialIsoDate={selectedIsoDate}
        initialDateLabel={selectedDateLabel}
        initialFromCity={bookPrefill.fromCity}
        initialToCity={bookPrefill.toCity}
        initialTruckId={bookPrefill.truckId}
        activePlanId={activePlanId}
        onClose={() => setIsBookModalOpen(false)}
        onConfirmBooking={handleConfirmBooking}
      />

      <NotificationsModal
        isOpen={isNotificationsOpen}
        notifications={notifications}
        onClose={() => setIsNotificationsOpen(false)}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
        }
        onSelectBooking={(bookingId) => {
          const found = bookings.find((b) => b.id === bookingId);
          if (found) setTrackBooking(found);
        }}
      />

      <PlanCheckoutModal
        plan={checkoutPlan}
        onClose={() => setCheckoutPlan(null)}
        onConfirmPlan={handleActivatePlan}
      />
    </div>
  );
}
