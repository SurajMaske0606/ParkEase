import React from 'react';
import { Info } from 'lucide-react';
import { cn } from '../../utils/formatters';

interface AvailabilityLegendProps {
  showDisclaimer?: boolean;
  compact?: boolean;
  className?: string;
}

export const AvailabilityLegend: React.FC<AvailabilityLegendProps> = ({
  showDisclaimer = true,
  compact = false,
  className,
}) => {
  const items = [
    { label: 'Available', color: 'bg-emerald-500', ring: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
    { label: 'Occupied', color: 'bg-red-500', ring: 'bg-red-50 border-red-200 text-red-800' },
    { label: 'Reserved', color: 'bg-amber-400', ring: 'bg-amber-50 border-amber-200 text-amber-800' },
    { label: 'Unavailable', color: 'bg-slate-400', ring: 'bg-slate-100 border-slate-200 text-slate-700' },
  ];

  return (
    <div className={cn('space-y-2.5', className)}>
      <div className={cn('flex flex-wrap items-center', compact ? 'gap-2' : 'gap-3')}>
        {items.map((item) => (
          <div
            key={item.label}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs font-medium',
              item.ring
            )}
          >
            <span className={cn('h-2.5 w-2.5 rounded-full', item.color)} />
            <span>{item.label}</span>
          </div>
        ))}
      </div>
      {showDisclaimer && (
        <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/70 px-3 py-2 text-xs text-slate-600">
          <Info className="h-4 w-4 text-royal shrink-0 mt-0.5" />
          <span>
            Parking availability is operator-reported and may change. No physical sensors are used.
          </span>
        </div>
      )}
    </div>
  );
};
