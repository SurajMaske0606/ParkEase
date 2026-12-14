import React from 'react';
import { cn } from '../../utils/formatters';

export const LoadingSkeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('animate-pulse rounded-xl bg-slate-200/70', className)} />
);

export const CardSkeleton: React.FC = () => (
  <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
    <LoadingSkeleton className="h-40 w-full" />
    <LoadingSkeleton className="h-5 w-2/3" />
    <LoadingSkeleton className="h-4 w-full" />
    <div className="flex gap-2">
      <LoadingSkeleton className="h-8 w-24" />
      <LoadingSkeleton className="h-8 w-24" />
    </div>
  </div>
);
