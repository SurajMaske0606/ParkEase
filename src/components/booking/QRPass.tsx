import React from 'react';
import QRCode from 'react-qr-code';
import { Printer, MapPin, Car, Calendar, Clock, ShieldCheck } from 'lucide-react';
import { Booking } from '../../types';
import { BrandLogo } from '../common/BrandLogo';
import { StatusBadge } from '../common/StatusBadge';
import { formatDate, formatINR } from '../../utils/formatters';

interface QRPassProps {
  booking: Booking;
  showPrintButton?: boolean;
}

export const QRPass: React.FC<QRPassProps> = ({ booking, showPrintButton = true }) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-elevated overflow-hidden max-w-md mx-auto">
      {/* Pass Header */}
      <div className="bg-navy px-6 py-5 text-white flex items-center justify-between">
        <BrandLogo variant="light" size="sm" />
        <span className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold">
          DIGITAL QR PASS
        </span>
      </div>

      {/* QR Code */}
      <div className="px-6 pt-6 pb-5 flex flex-col items-center text-center border-b border-dashed border-slate-200 relative">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <QRCode value={booking.qrToken} size={156} level="M" fgColor="#101B35" />
        </div>
        <p className="mt-3 font-mono text-sm font-bold tracking-wider text-navy">
          {booking.bookingCode}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Show this QR pass to the gate operator on arrival
        </p>
        <div className="mt-2.5 flex items-center gap-2">
          <StatusBadge status={booking.status} />
          <StatusBadge status={booking.paymentStatus} />
        </div>
      </div>

      {/* Details */}
      <div className="px-6 py-5 space-y-3 text-xs">
        <div className="flex items-start gap-2.5">
          <MapPin className="h-4 w-4 text-royal shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-navy text-sm">{booking.stationName}</p>
            <p className="text-slate-500">{booking.stationAddress}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5">
          <div>
            <p className="text-[11px] text-slate-400">Assigned Slot</p>
            <p className="text-sm font-bold text-navy">
              {booking.slotCode} <span className="text-xs font-normal text-slate-500">({booking.floor})</span>
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Vehicle</p>
            <p className="flex items-center gap-1 text-sm font-bold text-navy">
              <Car className="h-3.5 w-3.5 text-royal" />
              {booking.vehicleNumber}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Date</p>
            <p className="flex items-center gap-1 font-semibold text-navy">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {formatDate(booking.bookingDate)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Window</p>
            <p className="flex items-center gap-1 font-semibold text-navy">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              {booking.startTime} – {booking.endTime}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-slate-500">Total Amount ({booking.durationType})</span>
          <span className="text-base font-bold text-navy">{formatINR(booking.totalAmount)}</span>
        </div>

        <div className="flex items-center gap-1.5 rounded-lg bg-blue-50/70 px-3 py-2 text-[11px] text-slate-600">
          <ShieldCheck className="h-4 w-4 text-royal shrink-0" />
          <span>Demo Booking Pass • Simulated verification token</span>
        </div>

        {showPrintButton && (
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-navy hover:bg-slate-50 transition"
          >
            <Printer className="h-4 w-4 text-royal" />
            Print / Save Pass as PDF
          </button>
        )}
      </div>
    </div>
  );
};
