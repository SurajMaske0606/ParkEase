import React from 'react';
import { Car, Bike, Zap, Truck } from 'lucide-react';
import { ParkingSlot } from '../../types';
import { cn } from '../../utils/formatters';

interface ParkingSlotCardProps {
  slot: ParkingSlot;
  selected?: boolean;
  onClick?: (slot: ParkingSlot) => void;
  compact?: boolean;
}

const STATUS_CARD_STYLE = {
  AVAILABLE: 'border-emerald-300 bg-emerald-50/70 text-emerald-900 hover:border-emerald-500 hover:bg-emerald-50',
  OCCUPIED: 'border-red-200 bg-red-50/70 text-red-900 hover:border-red-300',
  RESERVED: 'border-amber-200 bg-amber-50/70 text-amber-900 hover:border-amber-300',
  UNAVAILABLE: 'border-slate-200 bg-slate-100 text-slate-500 hover:border-slate-300',
};

const STATUS_DOT = {
  AVAILABLE: 'bg-emerald-500',
  OCCUPIED: 'bg-red-500',
  RESERVED: 'bg-amber-400',
  UNAVAILABLE: 'bg-slate-400',
};

export const ParkingSlotCard: React.FC<ParkingSlotCardProps> = ({
  slot,
  selected = false,
  onClick,
  compact = false,
}) => {
  const Icon =
    slot.vehicleCategory === 'BIKE'
      ? Bike
      : slot.vehicleCategory === 'EV'
      ? Zap
      : slot.vehicleCategory === 'SUV'
      ? Truck
      : Car;

  return (
    <button
      type="button"
      onClick={() => onClick?.(slot)}
      className={cn(
        'group relative flex flex-col justify-between rounded-xl border text-left transition-all duration-150',
        compact ? 'p-2.5' : 'p-3.5',
        STATUS_CARD_STYLE[slot.status],
        selected && 'ring-2 ring-royal ring-offset-2 border-royal shadow-sm scale-[1.02]'
      )}
    >
      <div className="flex items-center justify-between gap-2 w-full">
        <span className="text-sm font-bold tracking-tight">{slot.code}</span>
        <span className={cn('h-2.5 w-2.5 rounded-full shrink-0', STATUS_DOT[slot.status])} />
      </div>

      <div className="mt-2 flex items-center justify-between gap-1 text-[11px] opacity-85 w-full">
        <span className="inline-flex items-center gap-1 font-medium">
          <Icon className="h-3.5 w-3.5" />
          {slot.vehicleCategory}
        </span>
        <span className="truncate">{slot.floor}</span>
      </div>

      {!compact && (
        <div className="mt-1.5 text-[10px] font-semibold uppercase tracking-wide opacity-75">
          {slot.status}
        </div>
      )}
    </button>
  );
};
