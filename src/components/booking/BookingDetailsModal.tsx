import React from 'react';
import { Booking } from '../../types';
import { FormModal } from '../common/FormModal';
import { StatusBadge } from '../common/StatusBadge';
import { formatDate, formatDateTime, formatINR } from '../../utils/formatters';

interface BookingDetailsModalProps {
  booking: Booking | null;
  onClose: () => void;
  onOpenQR?: (booking: Booking) => void;
}

export const BookingDetailsModal: React.FC<BookingDetailsModalProps> = ({
  booking,
  onClose,
  onOpenQR,
}) => {
  if (!booking) return null;

  return (
    <FormModal
      open={Boolean(booking)}
      onClose={onClose}
      title={`Booking ${booking.bookingCode}`}
      subtitle={`Created ${formatDateTime(booking.createdAt)}`}
    >
      <div className="space-y-5 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={booking.status} />
          <StatusBadge status={booking.paymentStatus} />
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {booking.paymentMethod.replace(/_/g, ' ')}
          </span>
        </div>

        <div className="rounded-xl border border-slate-200 p-4 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Station & Slot</p>
          <p className="text-base font-bold text-navy">{booking.stationName}</p>
          <p className="text-xs text-slate-500">{booking.stationAddress}</p>
          <div className="pt-2 grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-lg bg-slate-50 p-2.5">
              <span className="text-slate-400 block">Slot</span>
              <span className="font-bold text-navy">{booking.slotCode}</span>
            </div>
            <div className="rounded-lg bg-slate-50 p-2.5">
              <span className="text-slate-400 block">Floor</span>
              <span className="font-bold text-navy">{booking.floor}</span>
            </div>
            <div className="rounded-lg bg-slate-50 p-2.5">
              <span className="text-slate-400 block">Zone</span>
              <span className="font-bold text-navy">{booking.zone}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 p-4 text-xs">
          <div>
            <span className="text-slate-400 block">Driver</span>
            <span className="font-semibold text-navy">{booking.customerName}</span>
          </div>
          <div>
            <span className="text-slate-400 block">Vehicle</span>
            <span className="font-semibold text-navy">
              {booking.vehicleNumber} ({booking.vehicleCategory})
            </span>
          </div>
          <div>
            <span className="text-slate-400 block">Date</span>
            <span className="font-semibold text-navy">{formatDate(booking.bookingDate)}</span>
          </div>
          <div>
            <span className="text-slate-400 block">Window</span>
            <span className="font-semibold text-navy">
              {booking.startTime} – {booking.endTime}
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 p-4 space-y-2 text-xs">
          <p className="font-semibold text-navy uppercase tracking-wider text-[11px]">
            Price Breakdown (Demo)
          </p>
          <div className="flex justify-between text-slate-600">
            <span>Base Parking Charge ({booking.durationType})</span>
            <span>{formatINR(booking.baseAmount)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Platform Fee</span>
            <span>{formatINR(booking.platformFee)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Taxes (GST)</span>
            <span>{formatINR(booking.taxAmount)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-navy">
            <span>Total Payable</span>
            <span>{formatINR(booking.totalAmount)}</span>
          </div>
        </div>

        <div className="flex justify-end gap-2.5">
          {onOpenQR && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenQR(booking);
              }}
              className="rounded-xl bg-royal px-4 py-2 text-xs font-semibold text-white hover:bg-royal-600"
            >
              Open QR Pass
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </FormModal>
  );
};
