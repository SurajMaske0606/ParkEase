import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck } from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';
import { Booking, BookingStatus } from '../../types';
import { BookingCard } from '../../components/booking/BookingCard';
import { BookingDetailsModal } from '../../components/booking/BookingDetailsModal';
import { FormModal } from '../../components/common/FormModal';
import { QRPass } from '../../components/booking/QRPass';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import { EmptyState } from '../../components/common/EmptyState';
import { SearchBar } from '../../components/common/SearchBar';

const TABS: Array<{ key: 'ALL' | BookingStatus; label: string }> = [
  { key: 'ALL', label: 'All' },
  { key: 'UPCOMING', label: 'Upcoming' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

export const MyBookingsPage: React.FC = () => {
  const { store, currentUser, cancelBooking } = useDemo();
  const [activeTab, setActiveTab] = useState<'ALL' | BookingStatus>('ALL');
  const [search, setSearch] = useState('');
  const [detailsBooking, setDetailsBooking] = useState<Booking | null>(null);
  const [qrBooking, setQrBooking] = useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

  const myBookings = useMemo(
    () => store.bookings.filter((b) => b.userId === currentUser?.id),
    [store.bookings, currentUser?.id]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return myBookings.filter((b) => {
      if (activeTab !== 'ALL' && b.status !== activeTab) return false;
      if (
        q &&
        !b.bookingCode.toLowerCase().includes(q) &&
        !b.stationName.toLowerCase().includes(q) &&
        !b.vehicleNumber.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [myBookings, activeTab, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">My Bookings</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            View reservations, print QR parking passes, and manage cancellations.
          </p>
        </div>
        <Link
          to="/user/explore"
          className="rounded-xl bg-royal px-4 py-2.5 text-xs font-semibold text-white hover:bg-royal-600 shadow-sm"
        >
          + New Booking
        </Link>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-card">
          {TABS.map((tab) => {
            const count =
              tab.key === 'ALL'
                ? myBookings.length
                : myBookings.filter((b) => b.status === tab.key).length;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === tab.key
                    ? 'bg-navy text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>

        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search booking ID, station, vehicle..."
          className="sm:w-72"
        />
      </div>

      {/* Bookings List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No bookings in this category"
          description="Explore available parking stations near you to create a reservation."
          action={
            <Link
              to="/user/explore"
              className="rounded-xl bg-royal px-4 py-2 text-xs font-semibold text-white"
            >
              Explore Parking
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((bk) => (
            <BookingCard
              key={bk.id}
              booking={bk}
              onViewDetails={setDetailsBooking}
              onViewQR={setQrBooking}
              onCancel={setCancelTarget}
            />
          ))}
        </div>
      )}

      <BookingDetailsModal
        booking={detailsBooking}
        onClose={() => setDetailsBooking(null)}
        onOpenQR={setQrBooking}
      />

      <FormModal
        open={Boolean(qrBooking)}
        onClose={() => setQrBooking(null)}
        title="Digital QR Booking Pass"
      >
        {qrBooking && <QRPass booking={qrBooking} />}
      </FormModal>

      <ConfirmationModal
        open={Boolean(cancelTarget)}
        title="Cancel Demo Booking?"
        description={
          cancelTarget
            ? `Are you sure you want to cancel booking ${cancelTarget.bookingCode} for Slot ${cancelTarget.slotCode} at ${cancelTarget.stationName}?`
            : ''
        }
        confirmLabel="Yes, Cancel Booking"
        onCancel={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) {
            cancelBooking(cancelTarget.id);
            setCancelTarget(null);
          }
        }}
      />
    </div>
  );
};
