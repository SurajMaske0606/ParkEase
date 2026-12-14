import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Car,
  CheckCircle2,
  IndianRupee,
  Layers,
  QrCode,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useDemo } from '../../contexts/DemoContext';
import { StatCard } from '../../components/common/StatCard';
import { ChartCard } from '../../components/charts/ChartCard';
import { formatDateTime, formatINR } from '../../utils/formatters';

const BOOKING_TREND = [
  { day: 'Mon', bookings: 18, revenue: 4200 },
  { day: 'Tue', bookings: 24, revenue: 5850 },
  { day: 'Wed', bookings: 21, revenue: 5100 },
  { day: 'Thu', bookings: 29, revenue: 6900 },
  { day: 'Fri', bookings: 36, revenue: 8800 },
  { day: 'Sat', bookings: 44, revenue: 11200 },
  { day: 'Sun', bookings: 38, revenue: 9400 },
];

const PIE_COLORS = ['#16A36A', '#EF4444', '#F59E0B', '#94A3B8'];

export const OperatorOverviewPage: React.FC = () => {
  const { store, currentUser } = useDemo();

  const myStations = useMemo(() => {
    if (!currentUser) return [];
    const assigned = store.stations.filter(
      (s) => s.operatorId === currentUser.id || currentUser.assignedStationIds.includes(s.id)
    );
    return assigned.length > 0 ? assigned : store.stations.slice(0, 4);
  }, [store.stations, currentUser]);

  const myStationIds = useMemo(() => new Set(myStations.map((s) => s.id)), [myStations]);

  const mySlots = useMemo(
    () => store.slots.filter((sl) => myStationIds.has(sl.stationId)),
    [store.slots, myStationIds]
  );

  const myBookings = useMemo(
    () => store.bookings.filter((b) => myStationIds.has(b.stationId)),
    [store.bookings, myStationIds]
  );

  const myWalkIns = useMemo(
    () => store.walkIns.filter((w) => myStationIds.has(w.stationId)),
    [store.walkIns, myStationIds]
  );

  const slotCounts = useMemo(
    () => ({
      total: mySlots.length,
      available: mySlots.filter((s) => s.status === 'AVAILABLE').length,
      occupied: mySlots.filter((s) => s.status === 'OCCUPIED').length,
      reserved: mySlots.filter((s) => s.status === 'RESERVED').length,
      unavailable: mySlots.filter((s) => s.status === 'UNAVAILABLE').length,
    }),
    [mySlots]
  );

  const activeVehicles =
    myBookings.filter((b) => b.status === 'ACTIVE').length +
    myWalkIns.filter((w) => w.status === 'PARKED').length;

  const totalRevenue =
    myBookings
      .filter((b) => b.status !== 'CANCELLED')
      .reduce((acc, b) => acc + b.totalAmount, 0) +
    myWalkIns.reduce((acc, w) => acc + w.calculatedAmount, 0);

  const occupancyData = [
    { name: 'Available', value: slotCounts.available },
    { name: 'Occupied', value: slotCounts.occupied },
    { name: 'Reserved', value: slotCounts.reserved },
    { name: 'Unavailable', value: slotCounts.unavailable },
  ];

  const recentLogs = store.auditLogs.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Operator Command Center</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Live overview of your assigned facilities, slot occupancy, gate check-ins, and walk-in revenue.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/operator/check-in"
            className="inline-flex items-center gap-2 rounded-xl bg-royal px-4 py-2.5 text-xs font-semibold text-white hover:bg-royal-600 shadow-sm"
          >
            <QrCode className="h-4 w-4" />
            QR Check-In Desk
          </Link>
          <Link
            to="/operator/walk-ins"
            className="inline-flex items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-xs font-semibold text-white hover:bg-navy-800 shadow-sm"
          >
            <Car className="h-4 w-4" />
            Walk-In Entry
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Assigned Stations"
          value={myStations.length}
          subtitle={`${myStations.filter((s) => s.operatingStatus === 'OPEN').length} open now`}
          icon={Building2}
          tone="navy"
        />
        <StatCard
          title="Slot Availability"
          value={`${slotCounts.available} / ${slotCounts.total}`}
          subtitle={`${slotCounts.occupied} occupied • ${slotCounts.unavailable} unavailable`}
          icon={Layers}
          tone="emerald"
        />
        <StatCard
          title="Active Vehicles"
          value={activeVehicles}
          subtitle={`${myBookings.length} total bookings`}
          icon={Car}
          tone="royal"
        />
        <StatCard
          title="Simulated Revenue"
          value={formatINR(totalRevenue)}
          subtitle="Bookings + Walk-ins (Demo)"
          icon={IndianRupee}
          tone="amber"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ChartCard
          title="Weekly Booking Volume"
          subtitle="Simulated 7-day reservation activity"
          className="lg:col-span-5"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={BOOKING_TREND}>
                <defs>
                  <linearGradient id="opBookGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#315EF5" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#315EF5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="bookings"
                  stroke="#315EF5"
                  strokeWidth={2.5}
                  fill="url(#opBookGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Revenue Trend (INR)"
          subtitle="Daily demo tariff collection"
          className="lg:col-span-4"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={BOOKING_TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#16A36A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Live Slot Distribution"
          subtitle="Updates dynamically with slot changes"
          className="lg:col-span-3"
        >
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={occupancyData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={72}
                  paddingAngle={3}
                >
                  {occupancyData.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[11px] pt-1">
            {occupancyData.map((item, idx) => (
              <div key={item.name} className="flex items-center gap-1.5 text-slate-600">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: PIE_COLORS[idx] }}
                />
                <span>
                  {item.name}: <strong>{item.value}</strong>
                </span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Quick Station Health + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy">Assigned Station Snapshot</h2>
            <Link
              to="/operator/slots"
              className="inline-flex items-center gap-1 text-xs font-semibold text-royal hover:underline"
            >
              Manage Slots
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {myStations.map((stn) => {
              const stSlots = mySlots.filter((sl) => sl.stationId === stn.id);
              const free = stSlots.filter((sl) => sl.status === 'AVAILABLE').length;
              const pct = stSlots.length ? Math.round(((stSlots.length - free) / stSlots.length) * 100) : 0;
              return (
                <div key={stn.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-navy">{stn.name}</p>
                      <p className="text-xs text-slate-500">
                        {stn.locality}, {stn.city} • {formatINR(stn.pricing.hourly)}/hr
                      </p>
                    </div>
                    <span className="text-xs font-bold text-emeraldBrand">
                      {free} / {stSlots.length} free
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-royal transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-4">
          <h2 className="text-base font-bold text-navy flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-royal" />
            Recent Activity
          </h2>
          <div className="space-y-3">
            {recentLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-3 border-b border-slate-100 pb-3 last:border-none last:pb-0">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-royal-50 text-royal">
                  {log.action.includes('CANCEL') || log.action.includes('NO_SHOW') ? (
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-navy">{log.description}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {log.user} • {formatDateTime(log.timestamp)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
