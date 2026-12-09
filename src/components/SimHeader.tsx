import React from 'react';
import { Bell, Camera, CheckCheck, Crown, User } from 'lucide-react';
import { NavTab } from '../types';

interface SimHeaderProps {
  unreadCount: number;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenNotifications: () => void;
  onOpenScanner?: () => void;
  onOpenProfile: () => void;
  onLogoClick: () => void;
}

export const SimHeader: React.FC<SimHeaderProps> = ({
  unreadCount,
  activeTab,
  onSelectTab,
  onOpenNotifications,
  onOpenScanner,
  onOpenProfile,
  onLogoClick,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#075E54] text-white shadow-sm">
      {/* Row 1: Classic WhatsApp Top Bar */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-2.5 text-left min-h-[44px] min-w-0 shrink cursor-pointer focus-visible:outline-white"
          aria-label="SIM Service In Minutes Home"
        >
          {/* SIM WhatsApp-Style Round Brand Mark */}
          <div className="w-9 h-9 rounded-full bg-white text-[#075E54] flex items-center justify-center shrink-0 shadow-xs">
            <svg
              viewBox="0 0 32 32"
              className="w-5 h-5"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path d="M4 11H19V21H4V11Z" fill="#075E54" />
              <path d="M19 13.5H24.5L28 17.5V21H19V13.5Z" fill="#00A884" />
              <path d="M21 15.5H24L26 17.5H21V15.5Z" fill="white" />
              <circle cx="9.5" cy="22.5" r="2.75" fill="#054A42" stroke="white" strokeWidth="1.25" />
              <circle cx="23.5" cy="22.5" r="2.75" fill="#054A42" stroke="white" strokeWidth="1.25" />
              <path
                d="M7 14.5H15M7 17.5H12.5"
                stroke="white"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="min-w-0 leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-extrabold tracking-tight text-white">SIM</span>
              <CheckCheck className="w-4 h-4 text-[#53BDEB] shrink-0" />
            </div>
            <div className="text-[11px] font-medium text-[#D9FDD3] truncate">
              Service In Minutes Pvt Ltd
            </div>
          </div>
        </button>

        <div className="flex items-center gap-0.5 shrink-0">
          {onOpenScanner && (
            <button
              type="button"
              onClick={onOpenScanner}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-white hover:bg-white/10 active:bg-white/15 transition-colors cursor-pointer"
              aria-label="Scan POD or LR Document"
              title="POD / LR Camera Scanner"
            >
              <Camera className="w-5 h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-white hover:bg-white/10 active:bg-white/15 transition-colors cursor-pointer"
            aria-label={`Notifications (${unreadCount} unread)`}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#25D366] text-[#111B21] text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-white hover:bg-white/10 active:bg-white/15 transition-colors cursor-pointer"
            aria-label="Open Profile"
          >
            <div className="w-8 h-8 rounded-full bg-[#128C7E] border border-white/30 flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
          </button>
        </div>
      </div>

      {/* Row 2: Classic WhatsApp Top Tab Strip with PREMIUM SUBSCRIPTION next to WALLET */}
      <div className="max-w-6xl mx-auto px-1 sm:px-6 flex items-stretch border-t border-white/10 overflow-x-auto">
        {(
          [
            { id: 'home', label: 'CHATS' },
            { id: 'bookings', label: 'BOOKINGS' },
            { id: 'wallet', label: 'WALLET' },
            { id: 'premium', label: 'PREMIUM SUBSCRIPTION', isPremium: true },
            { id: 'support', label: 'SUPPORT' },
          ] as { id: NavTab; label: string; isPremium?: boolean }[]
        ).map((tab) => {
          const isCurrent = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`flex-1 min-w-fit min-h-[42px] px-2.5 sm:px-3 text-[10.5px] sm:text-xs font-bold tracking-wide transition-colors cursor-pointer border-b-[3px] whitespace-nowrap flex items-center justify-center gap-1 ${
                isCurrent
                  ? 'border-[#25D366] text-white'
                  : 'border-transparent text-[#B2DFDB] hover:text-white'
              }`}
            >
              {tab.isPremium && (
                <Crown className="w-3.5 h-3.5 text-amber-300 fill-amber-300 shrink-0" />
              )}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
