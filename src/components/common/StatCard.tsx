import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../../utils/formatters';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  tone?: 'navy' | 'royal' | 'emerald' | 'amber' | 'red';
  trend?: string;
  className?: string;
}

const TONE_MAP = {
  navy: 'bg-navy-50 text-navy',
  royal: 'bg-royal-50 text-royal',
  emerald: 'bg-emerald-50 text-emeraldBrand',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-red-50 text-red-600',
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'royal',
  trend,
  className,
}) => {
  return (
    <div
      className={cn(
        'rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card hover:shadow-elevated transition-shadow',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-navy">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
          {trend && (
            <p className="mt-2 inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emeraldBrand">
              {trend}
            </p>
          )}
        </div>
        <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', TONE_MAP[tone])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
};
