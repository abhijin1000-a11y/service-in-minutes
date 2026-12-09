import React from 'react';
import { Truck } from 'lucide-react';

interface MetaTruckSymbolProps {
  size?: 'sm' | 'md' | 'lg';
}

export const MetaTruckSymbol: React.FC<MetaTruckSymbolProps> = ({ size = 'md' }) => {
  const outerSize =
    size === 'sm' ? 'w-7 h-7 p-[2.5px]' : size === 'lg' ? 'w-10 h-10 p-[3px]' : 'w-8 h-8 p-[3px]';
  const iconSize =
    size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full shrink-0 shadow-xs ${outerSize}`}
      style={{
        background:
          'conic-gradient(from 135deg, #00A884 0deg, #00C2FF 85deg, #3B82F6 165deg, #8B5CF6 245deg, #EC4899 305deg, #00A884 360deg)',
      }}
      aria-hidden="true"
    >
      <span className="w-full h-full rounded-full bg-white flex items-center justify-center">
        <Truck className={`${iconSize} text-[#075E54] stroke-[2.25]`} />
      </span>
    </span>
  );
};

interface MetaTruckActionProps {
  onClick: () => void;
  variant?: 'search' | 'fab';
}

export const MetaTruckAction: React.FC<MetaTruckActionProps> = ({
  onClick,
  variant = 'fab',
}) => {
  if (variant === 'search') {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label="Bhada Pata Kre"
        className="min-h-[36px] pl-1.5 pr-3 py-1 rounded-full bg-[#F0F2F5] hover:bg-[#E7FCEB] border border-[#E9EDEF] hover:border-[#00A884] flex items-center gap-1.5 transition-all cursor-pointer shrink-0 active:scale-95"
      >
        <MetaTruckSymbol size="sm" />
        <span className="text-xs font-extrabold text-[#111B21] whitespace-nowrap">
          Bhada Pata Kre
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Bhada Pata Kre"
      title="Bhada Pata Kre"
      className="h-12 pl-2 pr-4 rounded-full bg-white hover:bg-[#F7F8FA] active:scale-95 border border-[#E9EDEF] shadow-[0_4px_14px_rgba(17,27,33,0.16)] flex items-center gap-2 transition-all cursor-pointer"
    >
      <MetaTruckSymbol size="md" />
      <span className="text-xs sm:text-sm font-extrabold text-[#111B21] whitespace-nowrap">
        Bhada Pata Kre
      </span>
    </button>
  );
};
