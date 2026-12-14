import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  LogIn,
  LogOut,
  QrCode,
  Search,
  UserX,
  AlertCircle,
} from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';
import { Booking } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import { formatDate, formatINR } from '../../utils/formatters';

export const QRCheckInPage: React.FC = () => {
  const { store, currentUser, checkInBooking, checkOutBooking, markBookingNoShow } = useDemo();

  const [codeInput, setCodeInput] = useState('');
  const [verifiedBooking, setVerifiedBooking] = useState<Booking | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [confirmAction, setConfirmAction] = useState<'CHECK_IN' | 'CHECK_OUT' | 'NO_SHOW' | null>(null);

  const myStations = useMemo(() => {
    const list = store.stations.filter(
      (s) => s.operatorId === currentUser?.id || currentUser?.assignedStationIds.includes(s.id)
    );
    return list.length > 0 ? list : store.stations;
  }, [store.stations, currentUser]);

  const myStationIds = useMemo(() => new Set(myStations.map((s) => s.id)), [myStations]);

  const relevantBookings = useMemo(
    () =>
      store.bookings.filter(
        (b) => myStationIds.has(b.stationId) && (b.status === 'UPCOMING' || b.status === 'ACTIVE')
      ),
    [store.bookings, myStationIds]
  );

  // Keep verifiedBooking synced with store updates
  useEffect(() => {
    if (verifiedBooking) {
      const fresh = store.bookings.find((b) => b.id === verifiedBooking.id) ?? null;
      setVerifiedBooking(fresh);
    }
  }, [store.bookings, verifiedBooking?.id]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => () => stopCamera(), []);

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera API unavailable in this browser. Use manual booking ID entry below.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setCameraError('Camera permission denied or no camera device detected. Manual verification is active.');
    }
  };

  const handleVerify = (inputCode?: string) => {
    const q = (inputCode ?? codeInput).trim().toLowerCase();
    setFeedback(null);
    if (!q) {
      setFeedback({ type: 'error', text: 'Enter a booking ID or QR token to verify.' });
      return;
    }
    const found = store.bookings.find(
      (b) => b.bookingCode.toLowerCase() === q || b.qrToken.toLowerCase() === q
    );
    if (!found) {
      setVerifiedBooking(null);
      setFeedback({ type: 'error', text: `No matching booking found for "${inputCode ?? codeInput}".` });
      return;
    }
    setVerifiedBooking(found);
    setCodeInput(found.bookingCode);
    setFeedback({ type: 'success', text: `Verified booking ${found.bookingCode} (${found.status}).` });
  };

  const executeConfirmedAction = () => {
    if (!verifiedBooking || !confirmAction) return;
    let res;
    if (confirmAction === 'CHECK_IN') res = checkInBooking(verifiedBooking.id);
    else if (confirmAction === 'CHECK_OUT') res = checkOutBooking(verifiedBooking.id);
    else res = markBookingNoShow(verifiedBooking.id);

    if (!res.ok) {
      setFeedback({ type: 'error', text: res.message ?? 'Operation failed.' });
    } else {
      setFeedback({
        type: 'success',
        text: `Action ${confirmAction.replace('_', ' ')} completed for ${verifiedBooking.bookingCode}.`,
      });
    }
    setConfirmAction(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">QR Check-In Desk</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Scan driver QR passes or verify booking codes manually to process gate arrivals and exits.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Scanner + Manual Entry */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-navy flex items-center gap-2">
                <QrCode className="h-5 w-5 text-royal" />
                Gate QR Scanner
              </h2>
              {cameraActive ? (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700"
                >
                  <CameraOff className="h-3.5 w-3.5" />
                  Stop Camera
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startCamera}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-navy hover:bg-slate-50"
                >
                  <Camera className="h-3.5 w-3.5 text-royal" />
                  Enable Camera
                </button>
              )}
            </div>

            {cameraActive ? (
              <div className="relative overflow-hidden rounded-xl bg-navy aspect-video">
                <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
                <div className="absolute inset-6 rounded-xl border-2 border-dashed border-emerald-400/80 pointer-events-none" />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 py-8 px-4 text-center">
                <QrCode className="h-9 w-9 text-slate-300 mb-2" />
                <p className="text-xs font-medium text-slate-600">
                  Camera scanner ready on supported devices, or verify directly by Booking ID below.
                </p>
              </div>
            )}

            {cameraError && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                {cameraError}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleVerify();
              }}
              className="space-y-2.5 pt-2 border-t border-slate-100"
            >
              <label className="block text-xs font-semibold text-slate-700">
                Manual Booking ID / QR Token
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="e.g. PK-8492-PNQ"
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm font-mono uppercase focus:border-royal focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-royal px-4 py-2.5 text-xs font-semibold text-white hover:bg-royal-600 shrink-0"
                >
                  Verify Booking
                </button>
              </div>
            </form>
          </div>

          {/* Quick Pick Queue */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-3">
            <h3 className="text-sm font-bold text-navy">
              Pending Arrivals & Active Passes ({relevantBookings.length})
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {relevantBookings.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => handleVerify(b.bookingCode)}
                  className="w-full flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-left hover:border-royal/40 hover:bg-royal-50/30 transition"
                >
                  <div>
                    <p className="font-mono text-xs font-bold text-royal">{b.bookingCode}</p>
                    <p className="text-xs font-semibold text-navy">
                      {b.customerName} • {b.vehicleNumber}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {b.stationName} • Slot {b.slotCode}
                    </p>
                  </div>
                  <StatusBadge status={b.status} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Verified Booking Preview */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card space-y-5 h-fit">
          <h2 className="text-base font-bold text-navy">Booking Verification Preview</h2>

          {feedback && (
            <div
              className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
                feedback.type === 'error'
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
            >
              {feedback.type === 'error' ? (
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {verifiedBooking ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
                <div>
                  <p className="font-mono text-base font-bold text-royal">
                    {verifiedBooking.bookingCode}
                  </p>
                  <p className="text-sm font-bold text-navy mt-0.5">
                    {verifiedBooking.customerName}
                  </p>
                  <p className="text-xs text-slate-500">{verifiedBooking.customerPhone}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={verifiedBooking.status} />
                  <StatusBadge status={verifiedBooking.paymentStatus} />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-slate-100 p-3">
                  <span className="text-slate-400 block">Vehicle Number</span>
                  <span className="font-bold text-navy text-sm">{verifiedBooking.vehicleNumber}</span>
                </div>
                <div className="rounded-xl border border-slate-100 p-3">
                  <span className="text-slate-400 block">Assigned Slot</span>
                  <span className="font-bold text-navy text-sm">
                    {verifiedBooking.slotCode} ({verifiedBooking.floor})
                  </span>
                </div>
                <div className="rounded-xl border border-slate-100 p-3">
                  <span className="text-slate-400 block">Total Amount</span>
                  <span className="font-bold text-navy text-sm">
                    {formatINR(verifiedBooking.totalAmount)}
                  </span>
                </div>
                <div className="col-span-2 rounded-xl border border-slate-100 p-3">
                  <span className="text-slate-400 block">Station</span>
                  <span className="font-semibold text-navy">{verifiedBooking.stationName}</span>
                </div>
                <div className="rounded-xl border border-slate-100 p-3">
                  <span className="text-slate-400 block">Window</span>
                  <span className="font-semibold text-navy">
                    {formatDate(verifiedBooking.bookingDate)} ({verifiedBooking.startTime}–
                    {verifiedBooking.endTime})
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  disabled={verifiedBooking.status !== 'UPCOMING'}
                  onClick={() => setConfirmAction('CHECK_IN')}
                  className="inline-flex items-center gap-2 rounded-xl bg-emeraldBrand px-4 py-2.5 text-xs font-semibold text-white hover:bg-emeraldBrand-600 disabled:opacity-40"
                >
                  <LogIn className="h-4 w-4" />
                  Check In Vehicle
                </button>
                <button
                  type="button"
                  disabled={verifiedBooking.status !== 'ACTIVE'}
                  onClick={() => setConfirmAction('CHECK_OUT')}
                  className="inline-flex items-center gap-2 rounded-xl bg-royal px-4 py-2.5 text-xs font-semibold text-white hover:bg-royal-600 disabled:opacity-40"
                >
                  <LogOut className="h-4 w-4" />
                  Check Out & Complete
                </button>
                <button
                  type="button"
                  disabled={verifiedBooking.status !== 'UPCOMING'}
                  onClick={() => setConfirmAction('NO_SHOW')}
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-40"
                >
                  <UserX className="h-4 w-4" />
                  Mark No-Show
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 py-14 text-center text-xs text-slate-500">
              Select a pass from the queue or enter a Booking ID (e.g., <strong className="font-mono text-navy">PK-8492-PNQ</strong>) to inspect and process gate check-in.
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal
        open={Boolean(confirmAction)}
        variant={confirmAction === 'NO_SHOW' ? 'danger' : 'primary'}
        title={
          confirmAction === 'CHECK_IN'
            ? `Confirm Gate Check-In (${verifiedBooking?.bookingCode})`
            : confirmAction === 'CHECK_OUT'
            ? `Confirm Gate Check-Out (${verifiedBooking?.bookingCode})`
            : `Mark Booking ${verifiedBooking?.bookingCode} as No-Show?`
        }
        description={
          confirmAction === 'CHECK_IN'
            ? `Vehicle ${verifiedBooking?.vehicleNumber} will occupy Slot ${verifiedBooking?.slotCode}.`
            : confirmAction === 'CHECK_OUT'
            ? `Slot ${verifiedBooking?.slotCode} will be freed and Pay-at-Station balances marked paid (demo).`
            : `Slot ${verifiedBooking?.slotCode} will be released immediately for other drivers.`
        }
        confirmLabel="Confirm Action"
        onCancel={() => setConfirmAction(null)}
        onConfirm={executeConfirmedAction}
      />
    </div>
  );
};
