import React, { useMemo, useState } from 'react';
import { useDemo } from '../../contexts/DemoContext';
import { Booking, BookingStatus } from '../../types';
import { SearchBar } from '../../components/common/SearchBar';
import { DataTable, DataTableColumn } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Pagination } from '../../components/common/Pagination';
import { formatDate, formatINR } from '../../utils/formatters';

const PAGE_SIZE = 6;

export const AdminBookingsPage: React.FC = () => {
  const { store } = useDemo();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BookingStatus>('ALL');
  const [stationFilter, setStationFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.bookings.filter((b) => {
      if (statusFilter !== 'ALL' && b.status !== statusFilter) return false;
      if (stationFilter !== 'ALL' && b.stationId !== stationFilter) return false;
      if (
        q &&
        !b.bookingCode.toLowerCase().includes(q) &&
        !b.customerName.toLowerCase().includes(q) &&
        !b.vehicleNumber.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [store.bookings, search, statusFilter, stationFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const columns: DataTableColumn<Booking>[] = [
    {
      key: 'id',
      header: 'Booking ID',
      render: (b) => <span className="font-mono text-xs font-bold text-royal">{b.bookingCode}</span>,
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (b) => (
        <div className="text-xs">
          <p className="font-semibold text-navy">{b.customerName}</p>
          <p className="text-slate-500">{b.vehicleNumber}</p>
        </div>
      ),
    },
    {
      key: 'station',
      header: 'Station & Slot',
      render: (b) => (
        <div className="text-xs">
          <p className="font-semibold text-navy">{b.stationName}</p>
          <p className="text-slate-500">Slot {b.slotCode}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date & Window',
      render: (b) => (
        <div className="text-xs">
          <p className="text-navy font-medium">{formatDate(b.bookingDate)}</p>
          <p className="text-slate-500">
            {b.startTime} – {b.endTime}
          </p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (b) => (
        <div className="text-xs">
          <p className="font-bold text-navy">{formatINR(b.totalAmount)}</p>
          <p className="text-[11px] text-slate-400">{b.paymentMethod.replace(/_/g, ' ')}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (b) => (
        <div className="flex flex-col items-start gap-1">
          <StatusBadge status={b.status} />
          <StatusBadge status={b.paymentStatus} />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Booking Oversight</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Monitor every reservation, payment mode, and check-in status across the entire platform.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search booking ID, customer, vehicle..."
          className="w-full sm:w-72"
        />
        <select
          value={stationFilter}
          onChange={(e) => {
            setStationFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
        >
          <option value="ALL">All Stations</option>
          {store.stations.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as typeof statusFilter);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
        >
          <option value="ALL">All Statuses</option>
          <option value="UPCOMING">Upcoming</option>
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="NO_SHOW">No-Show</option>
        </select>
      </div>

      <DataTable columns={columns} data={paged} rowKey={(b) => b.id} />

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
};
