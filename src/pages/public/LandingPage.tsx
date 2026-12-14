import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Car,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
  Building2,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { AvailabilityLegend } from '../../components/common/AvailabilityLegend';
import { StationCard } from '../../components/parking/StationCard';
import { useDemo } from '../../contexts/DemoContext';
import { VehicleCategory } from '../../types';

const FAQS = [
  {
    q: 'How does ParkEase show parking availability without physical sensors?',
    a: 'ParkEase uses operator-reported slot status updates. Parking facility staff update physical occupancy, walk-ins, and gate check-ins directly on their live operator board, keeping availability transparent without expensive IoT hardware.',
  },
  {
    q: 'Can I reserve a parking slot in advance and pay at the station?',
    a: 'Yes! During booking, drivers can select either Pay at Station or Online Payment (Demo Mode) and receive a digital QR pass immediately.',
  },
  {
    q: 'How does the QR booking pass work at the entry gate?',
    a: 'Once your reservation is confirmed, ParkEase generates a unique booking ID and QR pass. At the facility entrance, the operator scans your QR code or enters the booking code to verify and check in your vehicle.',
  },
  {
    q: 'Is this a live commercial deployment or a frontend demonstration?',
    a: 'This workspace runs in Frontend Interactive Demo Mode using simulated local state and browser localStorage persistence so you can test all Driver, Operator, and Super Admin workflows seamlessly.',
  },
];

export const LandingPage: React.FC = () => {
  const { store, currentUser, userFavourites, toggleFavourite } = useDemo();
  const navigate = useNavigate();

  const [locationQuery, setLocationQuery] = useState('Pune');
  const [vehicleCategory, setVehicleCategory] = useState<VehicleCategory | 'ALL'>('CAR');
  const [date, setDate] = useState('2026-12-15');
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('13:00');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const approvedStations = useMemo(
    () => store.stations.filter((s) => s.approvalStatus === 'APPROVED').slice(0, 3),
    [store.stations]
  );

  const getAvailability = (stationId: string) => {
    const list = store.slots.filter((s) => s.stationId === stationId);
    return {
      available: list.filter((s) => s.status === 'AVAILABLE').length,
      total: list.length,
    };
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (locationQuery.trim()) params.set('q', locationQuery.trim());
    if (vehicleCategory !== 'ALL') params.set('vehicle', vehicleCategory);
    if (date) params.set('date', date);
    if (startTime) params.set('start', startTime);
    if (endTime) params.set('end', endTime);
    const targetBase = currentUser?.role === 'USER' ? '/user/explore' : '/explore';
    navigate(`${targetBase}?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(49,94,245,0.28),transparent_52%),radial-gradient(circle_at_bottom_left,rgba(22,163,106,0.18),transparent_45%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-blue-100">
                <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                <span>Find. Check. Book. Park. — Smart Urban Mobility</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-white">
                Parking Made Simple.{' '}
                <span className="text-blue-400">Your Space Is Just a Click Away.</span>
              </h1>

              <p className="max-w-2xl text-base sm:text-lg text-slate-300 leading-relaxed">
                Discover nearby parking stations, check slot availability, compare prices, and book
                your parking space effortlessly with ParkEase.
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <Link
                  to={currentUser?.role === 'USER' ? '/user/explore' : '/explore'}
                  className="inline-flex items-center gap-2 rounded-xl bg-royal px-5 py-3 text-sm font-semibold text-white hover:bg-royal-600 shadow-elevated transition"
                >
                  Explore Parking
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15 transition"
                >
                  Get Started / Demo Login
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-2 max-w-lg">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="text-xl font-bold text-white">{store.stations.length}+</p>
                  <p className="text-[11px] text-slate-300">Demo Stations</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="text-xl font-bold text-emerald-400">
                    {store.slots.filter((s) => s.status === 'AVAILABLE').length}
                  </p>
                  <p className="text-[11px] text-slate-300">Available Slots</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="text-xl font-bold text-blue-300">3 Portals</p>
                  <p className="text-[11px] text-slate-300">Driver • Op • Admin</p>
                </div>
              </div>
            </motion.div>

            {/* Hero Visual Card */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="lg:col-span-5"
            >
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md shadow-elevated space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-blue-200 uppercase tracking-wider">
                      Live Slot Matrix Preview
                    </p>
                    <p className="text-sm font-bold text-white mt-0.5">
                      Phoenix Marketcity • Level B1
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    Open 24/7
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {[
                    { code: 'A01', st: 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200' },
                    { code: 'A02', st: 'bg-red-500/25 border-red-400/50 text-red-200' },
                    { code: 'A03', st: 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200' },
                    { code: 'A04', st: 'bg-amber-500/25 border-amber-400/50 text-amber-200' },
                    { code: 'E01', st: 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200' },
                    { code: 'E02', st: 'bg-red-500/25 border-red-400/50 text-red-200' },
                    { code: 'S01', st: 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200' },
                    { code: 'S02', st: 'bg-slate-500/30 border-slate-400/40 text-slate-300' },
                  ].map((item) => (
                    <div
                      key={item.code}
                      className={`rounded-xl border px-2.5 py-3 text-center text-xs font-bold ${item.st}`}
                    >
                      {item.code}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between rounded-xl bg-navy-950/60 px-4 py-3 text-xs">
                  <div className="flex items-center gap-2">
                    <QrCode className="h-5 w-5 text-blue-400" />
                    <div>
                      <p className="font-semibold text-white">Instant Digital QR Pass</p>
                      <p className="text-[11px] text-slate-400">Scan at entry gate in seconds</p>
                    </div>
                  </div>
                  <span className="font-bold text-emerald-400">₹50/hr</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Search Panel */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-10 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 text-ink shadow-elevated"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 items-end">
              <div className="lg:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Location / City / Station
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-royal" />
                  <input
                    type="text"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    placeholder="Pune, Mumbai, Washim or station name..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm focus:border-royal focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Vehicle Type
                </label>
                <div className="relative">
                  <Car className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <select
                    value={vehicleCategory}
                    onChange={(e) => setVehicleCategory(e.target.value as VehicleCategory | 'ALL')}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm focus:border-royal focus:bg-white focus:outline-none"
                  >
                    <option value="ALL">All Vehicles</option>
                    <option value="CAR">Car</option>
                    <option value="BIKE">Bike / Scooter</option>
                    <option value="SUV">SUV</option>
                    <option value="EV">Electric (EV)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Parking Date
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm focus:border-royal focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Time Window
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2.5 text-xs focus:border-royal focus:bg-white focus:outline-none"
                  />
                  <span className="text-slate-400 text-xs">–</span>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2.5 text-xs focus:border-royal focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex h-[42px] items-center justify-center gap-2 rounded-xl bg-royal px-5 text-sm font-semibold text-white hover:bg-royal-600 shadow-sm transition"
              >
                <Search className="h-4 w-4" />
                Search Parking
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* How ParkEase Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-royal">
            How ParkEase Works
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-navy">
            Find. Check. Book. Park.
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Four streamlined steps from searching nearby parking to scanning your digital QR pass at the gate.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '01',
              title: 'Find',
              desc: 'Search stations across Pune, Mumbai, and Washim by locality, map pin, vehicle type, or hourly tariff.',
              icon: MapPin,
            },
            {
              step: '02',
              title: 'Check',
              desc: 'Inspect operator-reported slot grids with transparent Green, Red, Yellow, and Grey status indicators.',
              icon: CheckCircle2,
            },
            {
              step: '03',
              title: 'Book',
              desc: 'Choose Hourly, Daily, or Monthly duration, review price breakdown, and confirm with Pay at Station or Demo Mode.',
              icon: Clock,
            },
            {
              step: '04',
              title: 'Park',
              desc: 'Present your generated QR Booking Pass at the facility entrance for fast operator check-in.',
              icon: QrCode,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card hover:shadow-elevated transition"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-50 text-royal">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-300">{item.step}</span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-navy">{item.title}</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Stations */}
      <section className="bg-white border-y border-slate-200/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-royal">
                Find Parking Near You
              </span>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-navy">
                Featured Smart Parking Stations
              </h2>
            </div>
            <Link
              to={currentUser?.role === 'USER' ? '/user/explore' : '/explore'}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:underline"
            >
              Browse All Stations
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {approvedStations.map((stn) => {
              const avail = getAvailability(stn.id);
              return (
                <StationCard
                  key={stn.id}
                  station={stn}
                  availableSlots={avail.available}
                  totalSlots={avail.total}
                  isFavourite={userFavourites.includes(stn.id)}
                  onToggleFavourite={toggleFavourite}
                  detailsBasePath={currentUser?.role === 'USER' ? '/user/station' : '/stations'}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose ParkEase & Benefits */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
            <div className="inline-flex items-center gap-2 rounded-lg bg-royal-50 px-3 py-1 text-xs font-semibold text-royal">
              <Car className="h-4 w-4" />
              Benefits for Drivers
            </div>
            <h3 className="mt-4 text-xl font-bold text-navy">Zero Circling, Clear Pricing</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emeraldBrand shrink-0 mt-0.5" />
                <span>Interactive slot grid showing exact floor, zone, and EV/SUV compatibility.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emeraldBrand shrink-0 mt-0.5" />
                <span>Upfront hourly, daily, and monthly pricing with itemized GST & fee breakdown.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emeraldBrand shrink-0 mt-0.5" />
                <span>Printable QR booking pass, saved favourites, and fast support ticketing.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
            <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-emeraldBrand">
              <Building2 className="h-4 w-4" />
              Benefits for Parking Operators
            </div>
            <h3 className="mt-4 text-xl font-bold text-navy">Total Facility Control</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <TrendingUp className="h-4 w-4 text-royal shrink-0 mt-0.5" />
                <span>Real-time slot status board with bulk slot creation and instant KPI updates.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <QrCode className="h-4 w-4 text-royal shrink-0 mt-0.5" />
                <span>Dedicated QR Check-In Desk supporting camera scan and manual booking verification.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Zap className="h-4 w-4 text-royal shrink-0 mt-0.5" />
                <span>Walk-in vehicle management with automated duration & tariff calculation.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* How Slot Availability Works */}
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-royal">
                <ShieldCheck className="h-4 w-4" />
                How Slot Availability Works
              </div>
              <h3 className="mt-2 text-xl font-bold text-navy">
                Transparent Four-Color Slot Status System
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Every parking bay on ParkEase uses standardized semantic colors updated directly by
                station operators at entry gates and walk-in desks.
              </p>
            </div>
            <div className="flex-1 max-w-xl">
              <AvailabilityLegend showDisclaimer />
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div className="max-w-3xl mx-auto">
          <h3 className="text-2xl font-bold text-navy text-center">Frequently Asked Questions</h3>
          <div className="mt-6 space-y-3">
            {FAQS.map((faq, idx) => (
              <div
                key={faq.q}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-card"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-navy hover:bg-slate-50"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="border-t border-slate-100 px-5 py-3.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* CTA Banner */}
        <div className="rounded-3xl bg-navy px-6 py-10 sm:px-10 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-elevated">
          <div>
            <h3 className="text-2xl font-bold">Ready to explore all three ParkEase portals?</h3>
            <p className="mt-1.5 text-sm text-slate-300">
              Sign in instantly as a Driver, Operator, or Super Admin using one-click demo access.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/login"
              className="rounded-xl bg-royal px-5 py-3 text-sm font-semibold text-white hover:bg-royal-600 transition"
            >
              Launch Demo Login
            </Link>
            <Link
              to="/explore"
              className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15 transition"
            >
              Explore Map
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
