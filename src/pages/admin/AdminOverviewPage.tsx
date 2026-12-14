import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CalendarCheck,
  IndianRupee,
  MessageSquareWarning,
  Users,
  ArrowRight,
  Clock,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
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
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDate, formatINR } from '../../utils/formatters';

const MONTHLY_DATA = [
  { month: 'Jul', bookings: 110, revenue: 28400, users: 42, stations: 4 },
  { month: 'Aug', bookings: 145, revenue: 37200, users: 68, stations: 5 },
  { month: 'Sep', bookings: 178, revenue: 46900, users: 95, stations: 6 },
  { month: 'Oct', bookings: 215, revenue: 58300, users: 132, stations: 7 },
  { month: 'Nov', bookings: 262, revenue: 71800, users: 176, stations: 7 },
  { month: 'Dec', bookings: 310, revenue: 86400, users: 218, stations: 8 },
];

const DIST_COLORS = ['#315EF5', '#16A36A', '#64748B', '#EF4444', '#F59E0B'];

export const AdminOverviewPage: React.FC = () => {
  const { store, updateStationApproval } = useDemo();

  const stats = useMemo(() => {
    const drivers = store.users.filter((u) => u.role === 'USER').length;
    const operators = store.users.filter((u) => u.role === 'OPERATOR').length;
    const approved = store.stations.filter((s) => s.approvalStatus === 'APPROVED').length;
    const pending = store.stations.filter((s) => s.approvalStatus === 'PENDING').length;
    const suspended = store.stations.filter((s) => s.approvalStatus === 'SUSPENDED').length;
    const openComplaints = store.complaints.filter(
      (c) => c.status === 'OPEN' || c.status === 'IN_REVIEW'
    ).length;
    const totalRevenue = store.bookings
      .filter((b) => b.status !== 'CANCELLED')
      .reduce((sum, b) => sum + b.totalAmount, 0);

    return { drivers, operators, approved, pending, suspended, openComplaints, totalRevenue };
  }, [store]);

  const bookingDist = useMemo(() => {
    const statuses = ['UPCOMING', 'ACTIVE', 'COMPLETED', 'CANCELLED', 'NO_SHOW'] as const;
    return statuses.map((st) => ({
      name: st,
      value: store.bookings.filter((b) => b.status === st).length,
    }));
  }, [store.bookings]);

  const pendingStations = store.stations.filter((s) => s.approvalStatus === 'PENDING');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Super Admin Platform Console</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Platform-wide analytics, station approvals, user governance, and policy oversight.
          </p>
        </div>
        <Link
          to="/admin/settings"
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy hover:bg-slate-50"
        >
          Platform Settings
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Users & Operators"
          value={store.users.length}
          subtitle={`${stats.drivers} drivers • ${stats.operators} operators`}
          icon={Users}
          tone="royal"
        />
        <StatCard
          title="Parking Stations"
          value={store.stations.length}
          subtitle={`${stats.approved} approved • ${stats.pending} pending • ${stats.suspended} suspended`}
          icon={Building2}
          tone="navy"
        />
        <StatCard
          title="Platform Bookings"
          value={store.bookings.length}
          subtitle={`Revenue: ${formatINR(stats.totalRevenue)} (Demo)`}
          icon={CalendarCheck}
          tone="emerald"
        />
        <StatCard
          title="Open Complaints"
          value={stats.openComplaints}
          subtitle={`${store.complaints.length} total support tickets`}
          icon={MessageSquareWarning}
          tone="amber"
        />
      </div>

      {/* Analytics Row 1 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ChartCard
          title="Monthly Bookings & Revenue"
          subtitle="Simulated 6-month platform growth"
          className="lg:col-span-6"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_DATA}>
                <defs>
                  <linearGradient id="admRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A36A" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#16A36A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#16A36A" strokeWidth={2.5} fill="url(#admRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Monthly Booking Volume"
          subtitle="Reservations across all cities"
          className="lg:col-span-6"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="bookings" fill="#315EF5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Analytics Row 2 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ChartCard
          title="User & Station Onboarding Growth"
          subtitle="Cumulative demo platform expansion"
          className="lg:col-span-7"
        >
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MONTHLY_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Line type="monotone" dataKey="users" stroke="#315EF5" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="stations" stroke="#101B35" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Live Booking Status Distribution"
          subtitle="Reflects live demo state"
          className="lg:col-span-5"
        >
          <div className="grid grid-cols-2 items-center gap-2">
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={bookingDist} dataKey="value" nameKey="name" innerRadius={38} outerRadius={64} paddingAngle={3}>
                    {bookingDist.map((_, i) => (
                      <Cell key={i} fill={DIST_COLORS[i % DIST_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 text-xs">
              {bookingDist.map((d, i) => (
                <div key={d.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: DIST_COLORS[i % DIST_COLORS.length] }}
                    />
                    {d.name}
                  </span>
                  <strong className="text-navy">{d.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Pending Approvals & Quick Audit */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-600" />
              Pending Station Approvals ({pendingStations.length})
            </h2>
            <Link to="/admin/stations" className="text-xs font-semibold text-royal hover:underline inline-flex items-center gap-1">
              Manage All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {pendingStations.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              All submitted parking stations have been reviewed.
            </p>
          ) : (
            <div className="space-y-3">
              {pendingStations.map((stn) => (
                <div
                  key={stn.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/40 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-navy">{stn.name}</p>
                      <StatusBadge status={stn.approvalStatus} />
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {stn.city} • Operator: {stn.operatorName} • Submitted {formatDate(stn.submittedAt)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => updateStationApproval(stn.id, 'APPROVED', 'Approved from Overview')}
                      className="rounded-xl bg-emeraldBrand px-3 py-1.5 text-xs font-semibold text-white hover:bg-emeraldBrand-600"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStationApproval(stn.id, 'REJECTED', 'Requires additional details')}
                      className="rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy flex items-center gap-2">
              <IndianRupee className="h-4 w-4 text-emeraldBrand" />
              Recent Platform Audit Events
            </h2>
            <Link to="/admin/audit-logs" className="text-xs font-semibold text-royal hover:underline">
              Full Logs →
            </Link>
          </div>
          <div className="space-y-2.5 text-xs">
            {store.auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="rounded-xl bg-slate-50 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-royal">{log.action}</span>
                  <span className="text-[11px] text-slate-400">{formatDate(log.timestamp)}</span>
                </div>
                <p className="mt-1 text-slate-600">{log.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
