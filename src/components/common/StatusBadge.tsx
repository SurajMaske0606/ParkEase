import React from 'react';
import { cn } from '../../utils/formatters';

const STATUS_STYLES: Record<string, string> = {
  // Slot statuses
  AVAILABLE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  OCCUPIED: 'bg-red-50 text-red-700 border-red-200',
  RESERVED: 'bg-amber-50 text-amber-700 border-amber-200',
  UNAVAILABLE: 'bg-slate-100 text-slate-600 border-slate-200',

  // Booking statuses
  UPCOMING: 'bg-blue-50 text-royal border-blue-200',
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  COMPLETED: 'bg-slate-100 text-slate-700 border-slate-200',
  CANCELLED: 'bg-red-50 text-red-700 border-red-200',
  NO_SHOW: 'bg-amber-50 text-amber-800 border-amber-200',

  // Payment statuses
  PAID_DEMO: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PAY_AT_STATION: 'bg-amber-50 text-amber-700 border-amber-200',
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  REFUNDED_DEMO: 'bg-slate-100 text-slate-600 border-slate-200',

  // Station approval / operating
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
  SUSPENDED: 'bg-red-50 text-red-700 border-red-200',
  OPEN: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CLOSED: 'bg-slate-100 text-slate-600 border-slate-200',
  MAINTENANCE: 'bg-amber-50 text-amber-700 border-amber-200',

  // Complaints
  IN_REVIEW: 'bg-blue-50 text-royal border-blue-200',
  RESOLVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',

  // Account & Roles
  INACTIVE: 'bg-slate-100 text-slate-600 border-slate-200',
  USER: 'bg-blue-50 text-royal border-blue-200',
  OPERATOR: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  SUPER_ADMIN: 'bg-navy text-white border-navy',

  // Walk-in
  PARKED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CHECKED_OUT: 'bg-slate-100 text-slate-700 border-slate-200',
};

const LABELS: Record<string, string> = {
  PAID_DEMO: 'Paid (Demo)',
  PAY_AT_STATION: 'Pay at Station',
  REFUNDED_DEMO: 'Refunded (Demo)',
  NO_SHOW: 'No-Show',
  IN_REVIEW: 'In Review',
  SUPER_ADMIN: 'Super Admin',
  CHECKED_OUT: 'Checked Out',
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const style = STATUS_STYLES[status] ?? 'bg-slate-100 text-slate-700 border-slate-200';
  const label = LABELS[status] ?? status.replace(/_/g, ' ');

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        style,
        className
      )}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full',
          status === 'AVAILABLE' ||
            status === 'ACTIVE' ||
            status === 'APPROVED' ||
            status === 'OPEN' ||
            status === 'RESOLVED' ||
            status === 'PAID_DEMO' ||
            status === 'PARKED'
            ? 'bg-emerald-500'
            : status === 'OCCUPIED' || status === 'CANCELLED' || status === 'REJECTED' || status === 'SUSPENDED'
            ? 'bg-red-500'
            : status === 'RESERVED' ||
              status === 'PENDING' ||
              status === 'PAY_AT_STATION' ||
              status === 'NO_SHOW' ||
              status === 'MAINTENANCE'
            ? 'bg-amber-500'
            : status === 'UPCOMING' || status === 'IN_REVIEW' || status === 'USER'
            ? 'bg-royal'
            : 'bg-slate-400'
        )}
      />
      {label}
    </span>
  );
};
