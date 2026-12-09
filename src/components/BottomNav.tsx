import React from 'react';
import {
  ClipboardList,
  Headphones,
  Home,
  User,
  Wallet,
} from 'lucide-react';
import { NavTab } from '../types';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'bookings', label: 'Bookings', icon: ClipboardList },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
  { id: 'support', label: 'Support', icon: Headphones },
  { id: 'profile', label: 'Profile', icon: User },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      aria-label="Main navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E9EDEF] shadow-[0_-2px_10px_rgba(17,27,33,0.06)]"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-5 h-[62px] pb-[env(safe-area-inset-bottom)]">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#075E54]'
                  : 'text-[#54656F] hover:text-[#111B21]'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <div
                className={`px-4 py-1 rounded-full transition-colors ${
                  isActive ? 'bg-[#D9FDD3]' : 'bg-transparent'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.3] text-[#075E54]' : 'stroke-[1.9]'}`} />
              </div>
              <span
                className={`text-[11px] leading-none whitespace-nowrap ${
                  isActive ? 'font-extrabold text-[#111B21]' : 'font-medium text-[#54656F]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
