import { BookingDurationType, PlatformSettings, StationPricing } from '../types';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(isoOrDate: string): string {
  if (!isoOrDate) return '—';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const diffMs = Date.now() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export function calculateHoursBetween(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if ([sh, sm, eh, em].some((n) => Number.isNaN(n))) return 2;
  const startMins = sh * 60 + sm;
  const endMins = eh * 60 + em;
  const diff = endMins > startMins ? endMins - startMins : 24 * 60 - startMins + endMins;
  return Math.max(1, Math.ceil(diff / 60));
}

export function calculateDemoQuote(
  pricing: StationPricing,
  durationType: BookingDurationType,
  units: number,
  settings: PlatformSettings
) {
  const safeUnits = Math.max(1, units);
  let rate = pricing.hourly;
  if (durationType === 'DAILY') rate = pricing.daily;
  if (durationType === 'MONTHLY') rate = pricing.monthly;

  const baseAmount = Math.round(rate * safeUnits);
  const platformFee = Math.round((baseAmount * settings.platformFeePercent) / 100);
  const taxAmount = Math.round(((baseAmount + platformFee) * settings.taxPercent) / 100);
  const totalAmount = baseAmount + platformFee + taxAmount;

  return {
    rate,
    units: safeUnits,
    baseAmount,
    platformFee,
    taxAmount,
    totalAmount,
  };
}

export function generateDemoId(prefix: string): string {
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}-${rand}`;
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
