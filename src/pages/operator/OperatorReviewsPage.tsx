import React, { useMemo, useState } from 'react';
import { MessageSquare, Send, ShieldCheck, Star } from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDate } from '../../utils/formatters';

export const OperatorReviewsPage: React.FC = () => {
  const { store, currentUser, replyToReview } = useDemo();
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const myStations = useMemo(() => {
    const list = store.stations.filter(
      (s) => s.operatorId === currentUser?.id || currentUser?.assignedStationIds.includes(s.id)
    );
    return list.length > 0 ? list : store.stations;
  }, [store.stations, currentUser]);

  const myStationIds = useMemo(() => new Set(myStations.map((s) => s.id)), [myStations]);
  const reviews = useMemo(
    () => store.reviews.filter((r) => myStationIds.has(r.stationId)),
    [store.reviews, myStationIds]
  );

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return '0.0';
    return (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
  }, [reviews]);

  const handleReplySubmit = (e: React.FormEvent, reviewId: string) => {
    e.preventDefault();
    const text = replyDrafts[reviewId] ?? '';
    const res = replyToReview(reviewId, text);
    if (res.ok) {
      setReplyDrafts((prev) => ({ ...prev, [reviewId]: '' }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Station Reviews & Replies</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Monitor driver ratings and respond directly to feedback across your assigned stations.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-card">
          <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
          <div>
            <p className="text-base font-bold text-navy">{avgRating} / 5.0</p>
            <p className="text-[11px] text-slate-500">{reviews.length} customer reviews</p>
          </div>
        </div>
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No reviews yet"
          description="Driver reviews for your assigned stations will appear here."
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-navy">{rev.userName}</span>
                    {rev.bookingId && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emeraldBrand">
                        <ShieldCheck className="h-3 w-3" />
                        Verified Booking
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{rev.stationName}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {rev.rating}
                  </span>
                  <span>{formatDate(rev.createdAt)}</span>
                </div>
              </div>

              <p className="text-sm text-slate-700">{rev.comment}</p>

              {rev.operatorReply ? (
                <div className="rounded-xl border-l-2 border-royal bg-slate-50 px-4 py-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-navy">Your Operator Reply</span>
                    {rev.operatorReplyAt && (
                      <span className="text-[11px] text-slate-400">{formatDate(rev.operatorReplyAt)}</span>
                    )}
                  </div>
                  <p className="mt-1 text-slate-600">{rev.operatorReply}</p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => handleReplySubmit(e, rev.id)}
                  className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100"
                >
                  <input
                    type="text"
                    value={replyDrafts[rev.id] ?? ''}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({ ...prev, [rev.id]: e.target.value }))
                    }
                    placeholder="Write an operator reply..."
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-royal focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-royal px-4 py-2 text-xs font-semibold text-white hover:bg-royal-600"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Reply
                  </button>
                </form>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
