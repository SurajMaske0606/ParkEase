import React from 'react';
import { Calendar, Clock, MapPin, QrCode, Eye, XCircle, Car } from 'lucide-react';
import { Booking } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { formatDate, formatINR } from '../../utils/formatters';

interface BookingCardProps {
  booking: Booking;
  onViewDetails: (booking: Booking) => void;
  onViewQR: (booking: Booking) => void;
  onCancel?: (booking: Booking) => void;
}

export const BookingCard: React.FC<BookingCardProps> = ({
  booking,
  onViewDetails,
  onViewQR,
  onCancel,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card hover:shadow-elevated transition-shadow">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-royal bg-royal-50 px-2 py-0.5 rounded-md">
              {booking.bookingCode}
            </span>
            <StatusBadge status={booking.status} />
            <StatusBadge status={booking.paymentStatus} />
          </div>
          <h3 className="mt-2 text-base font-bold text-navy">{booking.stationName}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            {booking.stationAddress}
          </p>
        </div>

        <div className="text-right">
          <p className="text-[11px] text-slate-400 uppercase font-medium">Total</p>
          <p className="text-lg font-bold text-navy">{formatINR(booking.totalAmount)}</p>
          <p className="text-[11px] text-slate-500">{booking.durationType}</p>
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div>
          <p className="text-slate-400">Slot</p>
          <p className="font-semibold text-navy mt-0.5">
            {booking.slotCode} • {booking.floor}
          </p>
        </div>
        <div>
          <p className="text-slate-400">Vehicle</p>
          <p className="flex items-center gap-1 font-semibold text-navy mt-0.5">
            <Car className="h-3.5 w-3.5 text-royal" />
            {booking.vehicleNumber}
          </p>
        </div>
        <div>
          <p className="text-slate-400">Date</p>
          <p className="flex items-center gap-1 font-semibold text-navy mt-0.5">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            {formatDate(booking.bookingDate)}
          </p>
        </div>
        <div>
          <p className="text-slate-400">Time Window</p>
          <p className="flex items-center gap-1 font-semibold text-navy mt-0.5">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {booking.startTime} – {booking.endTime}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-100">
        <button
          type="button"
          onClick={() => onViewDetails(booking)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-50 transition"
        >
          <Eye className="h-3.5 w-3.5" />
          Details
        </button>
        <button
          type="button"
          onClick={() => onViewQR(booking)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-royal px-3 py-1.5 text-xs font-semibold text-white hover:bg-royal-600 transition"
        >
          <QrCode className="h-3.5 w-3.5" />
          QR Pass
        </button>
        {booking.status === 'UPCOMING' && onCancel && (
          <button
            type="button"
            onClick={() => onCancel(booking)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition"
          >
            <XCircle className="h-3.5 w-3.5" />
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};
