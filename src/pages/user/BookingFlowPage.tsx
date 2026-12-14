import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Car,
  CheckCircle2,
  CreditCard,
  ShieldAlert,
  Store,
} from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';
import { Booking, BookingDurationType, PaymentMethod, VehicleCategory } from '../../types';
import { ParkingSlotGrid } from '../../components/parking/ParkingSlotGrid';
import { QRPass } from '../../components/booking/QRPass';
import { EmptyState } from '../../components/common/EmptyState';
import { calculateDemoQuote, calculateHoursBetween, formatINR } from '../../utils/formatters';

const STEPS = [
  'Select Slot',
  'Vehicle & Duration',
  'Review & Payment',
  'Confirmed Pass',
];

export const BookingFlowPage: React.FC = () => {
  const { stationId } = useParams<{ stationId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { store, currentUser, createBooking } = useDemo();

  const station = store.stations.find((s) => s.id === stationId);
  const stationSlots = useMemo(
    () => store.slots.filter((sl) => sl.stationId === stationId),
    [store.slots, stationId]
  );

  const initialSlotId = searchParams.get('slotId');
  const initialSlot = stationSlots.find(
    (s) => s.id === initialSlotId && s.status === 'AVAILABLE'
  );

  const [step, setStep] = useState<number>(initialSlot ? 1 : 0);
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    initialSlot?.id ?? stationSlots.find((s) => s.status === 'AVAILABLE')?.id ?? ''
  );
  const [vehicleCategory, setVehicleCategory] = useState<VehicleCategory>(
    initialSlot?.vehicleCategory ?? 'CAR'
  );
  const [vehicleNumber, setVehicleNumber] = useState<string>(
    currentUser?.vehicleNumber ?? 'MH 12 PQ 4821'
  );
  const [durationType, setDurationType] = useState<BookingDurationType>('HOURLY');
  const [bookingDate, setBookingDate] = useState<string>('2026-12-15');
  const [startTime, setStartTime] = useState<string>('10:00');
  const [endTime, setEndTime] = useState<string>('13:00');
  const [durationUnits, setDurationUnits] = useState<number>(1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('ONLINE_DEMO');
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  if (!station) {
    return (
      <EmptyState
        title="Station not found"
        description="Unable to start booking because this station does not exist."
        action={
          <Link to="/user/explore" className="rounded-xl bg-royal px-4 py-2 text-xs font-semibold text-white">
            Explore Parking
          </Link>
        }
      />
    );
  }

  const selectedSlot = stationSlots.find((s) => s.id === selectedSlotId) ?? null;

  const effectiveUnits =
    durationType === 'HOURLY' ? calculateHoursBetween(startTime, endTime) : durationUnits;

  const quote = calculateDemoQuote(
    station.pricing,
    durationType,
    effectiveUnits,
    store.settings
  );

  const handleConfirmBooking = () => {
    setErrorMsg(null);
    if (!selectedSlot || selectedSlot.status !== 'AVAILABLE') {
      setErrorMsg('Please select an available slot first.');
      setStep(0);
      return;
    }
    if (!vehicleNumber.trim()) {
      setErrorMsg('Vehicle registration number is required.');
      setStep(1);
      return;
    }

    setProcessing(true);
    setTimeout(() => {
      const res = createBooking({
        stationId: station.id,
        slotId: selectedSlot.id,
        vehicleNumber: vehicleNumber.trim().toUpperCase(),
        vehicleCategory,
        durationType,
        bookingDate,
        startTime,
        endTime,
        baseAmount: quote.baseAmount,
        platformFee: quote.platformFee,
        taxAmount: quote.taxAmount,
        totalAmount: quote.totalAmount,
        paymentMethod,
      });
      setProcessing(false);
      if (!res.ok || !res.data) {
        setErrorMsg(res.message ?? 'Could not complete booking.');
        return;
      }
      setConfirmedBooking(res.data);
      setStep(3);
    }, 450);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to={`/user/station/${station.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-navy"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {station.name}
        </Link>
        <span className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
          Simulated Demo Booking Flow
        </span>
      </div>

      {/* Stepper */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {STEPS.map((label, idx) => {
            const active = step === idx;
            const done = step > idx;
            return (
              <div
                key={label}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-royal text-white'
                    : done
                    ? 'bg-emerald-50 text-emeraldBrand'
                    : 'bg-slate-50 text-slate-400'
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    active
                      ? 'bg-white/20 text-white'
                      : done
                      ? 'bg-emeraldBrand text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {done ? '✓' : idx + 1}
                </span>
                <span className="truncate">{label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Step 0: Slot Selection */}
      {step === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-navy">Step 1: Choose an Available Slot</h2>
              <p className="text-xs text-slate-500">
                Select any green slot at {station.name}
              </p>
            </div>
            {selectedSlot && (
              <span className="rounded-xl bg-royal-50 px-3 py-1.5 text-xs font-bold text-royal">
                Selected: {selectedSlot.code} ({selectedSlot.floor})
              </span>
            )}
          </div>

          <ParkingSlotGrid
            slots={stationSlots}
            selectedSlotId={selectedSlotId}
            onSelectSlot={(sl) => {
              if (sl.status === 'AVAILABLE') {
                setSelectedSlotId(sl.id);
                setVehicleCategory(sl.vehicleCategory);
              }
            }}
          />

          <div className="flex justify-end pt-2">
            <button
              type="button"
              disabled={!selectedSlot || selectedSlot.status !== 'AVAILABLE'}
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-2 rounded-xl bg-royal px-5 py-2.5 text-sm font-semibold text-white hover:bg-royal-600 disabled:opacity-40"
            >
              Continue to Vehicle & Time
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 1: Vehicle & Duration */}
      {step === 1 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-5">
            <h2 className="text-lg font-bold text-navy">Step 2: Vehicle & Booking Window</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Vehicle Registration Number
                </label>
                <div className="relative">
                  <Car className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                    placeholder="MH 12 PQ 4821"
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm uppercase focus:border-royal focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Vehicle Category
                </label>
                <select
                  value={vehicleCategory}
                  onChange={(e) => setVehicleCategory(e.target.value as VehicleCategory)}
                  className="w-full rounded-xl border border-slate-200 py-2.5 px-3 text-sm focus:border-royal focus:outline-none"
                >
                  {station.vehicleCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Booking Duration Plan
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(
                  [
                    { id: 'HOURLY', title: 'Hourly', price: station.pricing.hourly, unit: '/hr' },
                    { id: 'DAILY', title: 'Daily', price: station.pricing.daily, unit: '/day' },
                    { id: 'MONTHLY', title: 'Monthly', price: station.pricing.monthly, unit: '/mo' },
                  ] as const
                ).map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => {
                      setDurationType(plan.id);
                      setDurationUnits(1);
                    }}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      durationType === plan.id
                        ? 'border-royal bg-royal-50 ring-1 ring-royal'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-semibold text-navy">{plan.title}</p>
                    <p className="mt-1 text-base font-bold text-royal">
                      {formatINR(plan.price)}
                      <span className="text-[11px] font-normal text-slate-500">{plan.unit}</span>
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Start Date</label>
                <input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-royal focus:outline-none"
                />
              </div>

              {durationType === 'HOURLY' ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Start Time
                    </label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-royal focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      End Time
                    </label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-royal focus:outline-none"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Number of {durationType === 'DAILY' ? 'Days' : 'Months'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={durationUnits}
                    onChange={(e) => setDurationUnits(Math.max(1, Number(e.target.value)))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-royal focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(0)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Back to Slot
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 rounded-xl bg-royal px-5 py-2.5 text-sm font-semibold text-white hover:bg-royal-600"
              >
                Review Quote & Payment
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Quote Summary Sidebar */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card h-fit space-y-4">
            <h3 className="text-base font-bold text-navy">Live Quote Summary</h3>
            <div className="rounded-xl bg-slate-50 p-3.5 text-xs space-y-1">
              <p className="font-bold text-navy">{station.name}</p>
              <p className="text-slate-500">
                Slot {selectedSlot?.code} • {selectedSlot?.floor}
              </p>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>
                  Base ({effectiveUnits} {durationType.toLowerCase()} unit{effectiveUnits > 1 ? 's' : ''})
                </span>
                <span>{formatINR(quote.baseAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Platform Fee ({store.settings.platformFeePercent}%)</span>
                <span>{formatINR(quote.platformFee)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Taxes ({store.settings.taxPercent}% GST)</span>
                <span>{formatINR(quote.taxAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-navy">
                <span>Total Payable</span>
                <span>{formatINR(quote.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Payment Method & Review */}
      {step === 2 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-5">
            <h2 className="text-lg font-bold text-navy">Step 3: Payment Method (Demo Mode)</h2>

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 flex items-start gap-2.5 text-xs text-amber-800">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                <strong>Simulated Demonstration:</strong> No real payment gateway or bank card is
                charged. Confirming generates a demo booking ID and QR pass locally.
              </span>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('ONLINE_DEMO')}
                className={`w-full flex items-start gap-3.5 rounded-xl border p-4 text-left transition ${
                  paymentMethod === 'ONLINE_DEMO'
                    ? 'border-royal bg-royal-50/70 ring-1 ring-royal'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <CreditCard className="h-5 w-5 text-royal shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-navy">Online Payment — Demo Mode</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Simulates instant digital UPI/card confirmation and marks pass as Paid (Demo).
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('PAY_AT_STATION')}
                className={`w-full flex items-start gap-3.5 rounded-xl border p-4 text-left transition ${
                  paymentMethod === 'PAY_AT_STATION'
                    ? 'border-royal bg-royal-50/70 ring-1 ring-royal'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Store className="h-5 w-5 text-emeraldBrand shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-navy">Pay at Station</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Reserve your slot now and settle payment directly with the gate operator.
                  </p>
                </div>
              </button>
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Back
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={handleConfirmBooking}
                className="inline-flex items-center gap-2 rounded-xl bg-emeraldBrand px-6 py-2.5 text-sm font-semibold text-white hover:bg-emeraldBrand-600 shadow-sm disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" />
                {processing ? 'Confirming Demo Booking...' : `Confirm Booking (${formatINR(quote.totalAmount)})`}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-3 text-xs">
            <h3 className="text-base font-bold text-navy">Final Summary</h3>
            <div className="space-y-2 border-b border-slate-100 pb-3">
              <div className="flex justify-between">
                <span className="text-slate-500">Station</span>
                <span className="font-semibold text-navy">{station.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Slot</span>
                <span className="font-semibold text-navy">
                  {selectedSlot?.code} ({selectedSlot?.floor})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Vehicle</span>
                <span className="font-semibold text-navy">
                  {vehicleNumber} ({vehicleCategory})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date & Window</span>
                <span className="font-semibold text-navy">
                  {bookingDate} • {startTime}–{endTime}
                </span>
              </div>
            </div>
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-slate-600">
                <span>Base Parking</span>
                <span>{formatINR(quote.baseAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Platform Fee</span>
                <span>{formatINR(quote.platformFee)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST ({store.settings.taxPercent}%)</span>
                <span>{formatINR(quote.taxAmount)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-base font-bold text-navy">
                <span>Total</span>
                <span>{formatINR(quote.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Confirmation + QR Pass */}
      {step === 3 && confirmedBooking && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
            <CheckCircle2 className="mx-auto h-9 w-9 text-emeraldBrand" />
            <h2 className="mt-2 text-xl font-bold text-navy">
              Booking Confirmed! (Simulated Demo)
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              Your digital QR pass is active and saved to My Bookings. No real financial transaction occurred.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/user/bookings')}
                className="rounded-xl bg-royal px-5 py-2.5 text-xs font-semibold text-white hover:bg-royal-600"
              >
                Go to My Bookings
              </button>
              <button
                type="button"
                onClick={() => navigate('/user/explore')}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-navy hover:bg-slate-50"
              >
                Explore More Stations
              </button>
            </div>
          </div>

          <QRPass booking={confirmedBooking} />
        </div>
      )}
    </div>
  );
};
