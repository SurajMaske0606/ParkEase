import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Heart,
  Info,
  MapPin,
  ShieldCheck,
  Star,
  CheckCircle2,
  Send,
} from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ParkingSlotGrid } from '../../components/parking/ParkingSlotGrid';
import { ParkingMap } from '../../components/parking/ParkingMap';
import { EmptyState } from '../../components/common/EmptyState';
import { ParkingSlot } from '../../types';
import { formatDate, formatDateTime, formatINR } from '../../utils/formatters';

interface StationDetailsPageProps {
  isPublic?: boolean;
}

export const StationDetailsPage: React.FC<StationDetailsPageProps> = ({ isPublic = false }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { store, currentUser, userFavourites, toggleFavourite, addReview } = useDemo();

  const station = store.stations.find((s) => s.id === id);
  const stationSlots = useMemo(
    () => store.slots.filter((sl) => sl.stationId === id),
    [store.slots, id]
  );
  const stationReviews = useMemo(
    () => store.reviews.filter((r) => r.stationId === id),
    [store.reviews, id]
  );

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  if (!station) {
    const notFound = (
      <EmptyState
        title="Station not found"
        description="The requested parking station could not be located in demo storage."
        action={
          <Link
            to={isPublic ? '/explore' : '/user/explore'}
            className="rounded-xl bg-royal px-4 py-2 text-xs font-semibold text-white"
          >
            Back to Explore
          </Link>
        }
      />
    );
    return isPublic ? (
      <div className="min-h-screen flex flex-col bg-canvas">
        <Navbar />
        <main className="flex-1 mx-auto max-w-5xl w-full p-6">{notFound}</main>
        <Footer />
      </div>
    ) : (
      notFound
    );
  }

  const availableCount = stationSlots.filter((s) => s.status === 'AVAILABLE').length;
  const isFav = userFavourites.includes(station.id);

  const handleBookSlot = (slot?: ParkingSlot | null) => {
    const targetSlot = slot ?? selectedSlot ?? stationSlots.find((s) => s.status === 'AVAILABLE');
    const slotQuery = targetSlot ? `?slotId=${targetSlot.id}` : '';
    if (!currentUser || currentUser.role !== 'USER') {
      navigate('/login');
      return;
    }
    navigate(`/user/book/${station.id}${slotQuery}`);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    const res = addReview({ stationId: station.id, rating: reviewRating, comment: reviewComment });
    if (res.ok) setReviewComment('');
  };

  const body = (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={isPublic ? '/explore' : '/user/explore'}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-navy"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore Parking
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleFavourite(station.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              isFav
                ? 'border-red-200 bg-red-50 text-red-600'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
            {isFav ? 'Saved' : 'Save Favourite'}
          </button>
          <button
            type="button"
            onClick={() => handleBookSlot(selectedSlot)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-royal px-4 py-2 text-xs font-semibold text-white hover:bg-royal-600 shadow-sm"
          >
            Book Parking
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Top Hero Card */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-3">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 h-64 sm:h-80">
            <img
              src={station.images[activeImage] ?? station.images[0]}
              alt={station.name}
              className="h-full w-full object-cover"
            />
          </div>
          {station.images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto">
              {station.images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    activeImage === i ? 'border-royal' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card flex flex-col justify-between space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={station.operatingStatus} />
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {station.rating} ({station.reviewCount} reviews)
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold text-navy">{station.name}</h1>
            <p className="mt-1.5 flex items-start gap-1.5 text-xs text-slate-500">
              <MapPin className="h-4 w-4 text-royal shrink-0 mt-0.5" />
              <span>
                {station.address}, {station.locality}, {station.city}, {station.state} — {station.postalCode}
              </span>
            </p>

            <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
              {station.description}
            </p>

            <div className="mt-4 flex items-center gap-2 text-xs text-slate-600">
              <Clock className="h-4 w-4 text-royal" />
              <span>
                <strong>Hours:</strong> {station.operatingHours}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {station.amenities.map((a) => (
                <span
                  key={a}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                >
                  <CheckCircle2 className="h-3 w-3 text-emeraldBrand" />
                  {a}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 border-t border-slate-100 pt-4">
            <div className="rounded-xl bg-slate-50 p-3 text-center">
              <p className="text-[11px] text-slate-400">Hourly</p>
              <p className="text-base font-bold text-navy">{formatINR(station.pricing.hourly)}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 text-center">
              <p className="text-[11px] text-slate-400">Daily</p>
              <p className="text-base font-bold text-navy">{formatINR(station.pricing.daily)}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 text-center">
              <p className="text-[11px] text-slate-400">Monthly</p>
              <p className="text-base font-bold text-navy">{formatINR(station.pricing.monthly)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Slot Grid + Selected Slot Detail Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-navy">Interactive Parking Slot Layout</h2>
              <p className="text-xs text-slate-500">
                Click any slot to inspect details. Last updated {formatDateTime(station.lastUpdated)}.
              </p>
            </div>
            <span className="rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emeraldBrand">
              {availableCount} Available Now
            </span>
          </div>

          <ParkingSlotGrid
            slots={stationSlots}
            selectedSlotId={selectedSlot?.id}
            onSelectSlot={setSelectedSlot}
          />

          <div className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-3.5 py-2.5 text-xs text-slate-600">
            <Info className="h-4 w-4 text-royal shrink-0 mt-0.5" />
            <span>
              Parking availability is operator-reported and may change. No physical sensors are used.
            </span>
          </div>
        </div>

        {/* Slot Detail Panel */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
            <h3 className="text-base font-bold text-navy">Selected Slot Inspector</h3>
            {selectedSlot ? (
              <div className="mt-4 space-y-4">
                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5">
                  <div>
                    <p className="text-xs text-slate-400">Slot Code</p>
                    <p className="text-xl font-bold text-navy">{selectedSlot.code}</p>
                  </div>
                  <StatusBadge status={selectedSlot.status} />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-slate-100 p-3">
                    <span className="text-slate-400 block">Floor</span>
                    <span className="font-semibold text-navy">{selectedSlot.floor}</span>
                  </div>
                  <div className="rounded-xl border border-slate-100 p-3">
                    <span className="text-slate-400 block">Zone</span>
                    <span className="font-semibold text-navy">{selectedSlot.zone}</span>
                  </div>
                  <div className="rounded-xl border border-slate-100 p-3">
                    <span className="text-slate-400 block">Vehicle Type</span>
                    <span className="font-semibold text-navy">{selectedSlot.vehicleCategory}</span>
                  </div>
                  <div className="rounded-xl border border-slate-100 p-3">
                    <span className="text-slate-400 block">Est. Release</span>
                    <span className="font-semibold text-navy">
                      {selectedSlot.expectedReleaseAt ?? 'Immediate'}
                    </span>
                  </div>
                </div>

                {selectedSlot.note && (
                  <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    Note: {selectedSlot.note}
                  </p>
                )}

                {selectedSlot.status === 'AVAILABLE' ? (
                  <button
                    type="button"
                    onClick={() => handleBookSlot(selectedSlot)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-royal py-3 text-sm font-semibold text-white hover:bg-royal-600 shadow-sm transition"
                  >
                    Book This Slot ({selectedSlot.code})
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
                    Slot {selectedSlot.code} is currently <strong>{selectedSlot.status}</strong>.
                    Select a green available slot to proceed.
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                Select any slot in the grid on the left to inspect floor, zone, and reserve it.
              </div>
            )}
          </div>

          <ParkingMap
            stations={[station]}
            availabilityByStation={{ [station.id]: { available: availableCount, total: stationSlots.length } }}
            selectedStationId={station.id}
            detailsBasePath={isPublic ? '/stations' : '/user/station'}
            heightClass="h-56"
          />
        </div>
      </div>

      {/* Reviews */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-navy">Driver Reviews ({stationReviews.length})</h2>
            <p className="text-xs text-slate-500">Verified feedback & operator responses</p>
          </div>
        </div>

        {currentUser?.role === 'USER' && (
          <form onSubmit={handleReviewSubmit} className="rounded-xl bg-slate-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-navy">Leave a Review (Demo)</span>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Stars
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your parking experience..."
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-royal focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-royal px-4 py-2 text-xs font-semibold text-white hover:bg-royal-600"
              >
                <Send className="h-3.5 w-3.5" />
                Post
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-100">
          {stationReviews.length === 0 ? (
            <p className="py-4 text-xs text-slate-500">No reviews yet for this station.</p>
          ) : (
            stationReviews.map((rev) => (
              <div key={rev.id} className="py-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-navy">{rev.userName}</span>
                    {rev.bookingId && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emeraldBrand">
                        <ShieldCheck className="h-3 w-3" />
                        Verified Booking
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {rev.rating}
                    </span>
                    <span>• {formatDate(rev.createdAt)}</span>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-600">{rev.comment}</p>
                {rev.operatorReply && (
                  <div className="ml-4 rounded-xl border-l-2 border-royal bg-slate-50 px-3.5 py-2.5 text-xs">
                    <p className="font-semibold text-navy">Operator Reply</p>
                    <p className="mt-0.5 text-slate-600">{rev.operatorReply}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  if (isPublic) {
    return (
      <div className="min-h-screen flex flex-col bg-canvas">
        <Navbar />
        <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-8 sm:px-6 lg:px-8">{body}</main>
        <Footer />
      </div>
    );
  }

  return body;
};
