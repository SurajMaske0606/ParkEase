import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  Car,
  CheckCircle2,
  Clock,
  Heart,
  MapPin,
  Search,
  XCircle,
  ArrowRight,
  QrCode,
} from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable, DataTableColumn } from '../../components/common/DataTable';
import { Booking } from '../../types';
import { formatDate, formatINR } from '../../utils/formatters';
import { FormModal } from '../../components/common/FormModal';
import { QRPass } from '../../components/booking/QRPass';

export const DriverOverviewPage: React.FC = () => {
  const { store, currentUser, userFavourites } = useDemo();
  const navigate = useNavigate();
  const [quickQuery, setQuickQuery] = useState('');
  const [qrBooking, setQrBooking] = useState<Booking | null>(null);

  const myBookings = useMemo(
    () => store.bookings.filter((b) => b.userId === currentUser?.id),
    [store.bookings, currentUser?.id]
  );

  const stats = useMemo(
    () => ({
      upcoming: myBookings.filter((b) => b.status === 'UPCOMING').length,
      active: myBookings.filter((b) => b.status === 'ACTIVE').length,
      completed: myBookings.filter((b) => b.status === 'COMPLETED').length,
      cancelled: myBookings.filter((b) => b.status === 'CANCELLED').length,
    }),
    [myBookings]
  );

  const favStations = useMemo(
    () => store.stations.filter((s) => userFavourites.includes(s.id)),
    [store.stations, userFavourites]
  );

  const columns: DataTableColumn<Booking>[] = [
    {
      key: 'code',
      header: 'Booking ID',
      render: (b) => <span className="font-mono text-xs font-bold text-royal">{b.bookingCode}</span>,
    },
    {
      key: 'station',
      header: 'Station & Slot',
      render: (b) => (
        <div>
          <p className="font-semibold text-navy text-xs sm:text-sm">{b.stationName}</p>
          <p className="text-[11px] text-slate-500">
            Slot {b.slotCode} • {b.floor}
          </p>
        </div>
      ),
    },
    {
      key: 'schedule',
      header: 'Schedule',
      render: (b) => (
        <div className="text-xs">
          <p className="font-medium text-navy">{formatDate(b.bookingDate)}</p>
          <p className="text-slate-500">
            {b.startTime} – {b.endTime}
          </p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (b) => <span className="font-semibold text-navy">{formatINR(b.totalAmount)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (b) => <StatusBadge status={b.status} />,
    },
    {
      key: 'action',
      header: '',
      render: (b) => (
        <button
          type="button"
          onClick={() => setQrBooking(b)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-navy hover:bg-slate-50"
        >
          <QrCode className="h-3.5 w-3.5 text-royal" />
          Pass
        </button>
      ),
    },
  ];

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/user/explore${quickQuery.trim() ? `?q=${encodeURIComponent(quickQuery.trim())}` : ''}`);
  };

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Search */}
      <div className="rounded-2xl bg-navy p-6 sm:p-7 text-white shadow-elevated flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-blue-200">
            <Car className="h-3.5 w-3.5 text-emerald-400" />
            Default Vehicle: {currentUser?.vehicleNumber}
          </span>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome back, {currentUser?.name.split(' ')[0]}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            Manage your upcoming reservations, access QR passes, and discover open parking nearby.
          </p>
        </div>

        <form onSubmit={handleQuickSearch} className="w-full lg:w-auto lg:min-w-[360px] flex gap-2">
          <div className="relative flex-1">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search city or station (e.g., Pune)..."
              className="w-full rounded-xl border border-white/15 bg-white/10 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-300 focus:border-blue-400 focus:bg-white/15 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-royal px-4 py-2.5 text-sm font-semibold text-white hover:bg-royal-600 transition shrink-0"
          >
            <Search className="h-4 w-4" />
            Find
          </button>
        </form>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Upcoming Bookings"
          value={stats.upcoming}
          subtitle="Ready for QR check-in"
          icon={CalendarCheck}
          tone="royal"
        />
        <StatCard
          title="Active Parking"
          value={stats.active}
          subtitle="Currently parked"
          icon={Clock}
          tone="emerald"
        />
        <StatCard
          title="Completed"
          value={stats.completed}
          subtitle="Past parking sessions"
          icon={CheckCircle2}
          tone="navy"
        />
        <StatCard
          title="Cancelled"
          value={stats.cancelled}
          subtitle={`${userFavourites.length} favourite stations`}
          icon={XCircle}
          tone="amber"
        />
      </div>

      {/* Recent Bookings + Favourites */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy">Recent Bookings</h2>
            <Link
              to="/user/bookings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-royal hover:underline"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <DataTable
            columns={columns}
            data={myBookings.slice(0, 5)}
            rowKey={(b) => b.id}
            emptyMessage="No bookings yet. Explore nearby parking stations to book your first slot!"
          />
        </div>

        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy">Favourite Stations</h2>
            <Link
              to="/user/favourites"
              className="inline-flex items-center gap-1 text-xs font-semibold text-royal hover:underline"
            >
              Manage
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {favStations.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
                <Heart className="mx-auto h-6 w-6 text-slate-300 mb-2" />
                Save stations from Explore Parking for one-tap booking.
              </div>
            ) : (
              favStations.slice(0, 3).map((stn) => {
                const free = store.slots.filter(
                  (sl) => sl.stationId === stn.id && sl.status === 'AVAILABLE'
                ).length;
                return (
                  <Link
                    key={stn.id}
                    to={`/user/station/${stn.id}`}
                    className="block rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card hover:border-royal/40 hover:shadow-elevated transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-navy">{stn.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {stn.locality}, {stn.city}
                        </p>
                      </div>
                      <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emeraldBrand">
                        {free} free
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                      <span>From {formatINR(stn.pricing.hourly)}/hr</span>
                      <span className="font-semibold text-royal">Book →</span>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </div>

      <FormModal
        open={Boolean(qrBooking)}
        onClose={() => setQrBooking(null)}
        title="Digital QR Booking Pass"
      >
        {qrBooking && <QRPass booking={qrBooking} />}
      </FormModal>
    </div>
  );
};
