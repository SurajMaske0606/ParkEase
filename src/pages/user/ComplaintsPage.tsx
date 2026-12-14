import React, { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MessageSquareWarning, Send } from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';
import { ComplaintCategory } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDateTime } from '../../utils/formatters';

const complaintSchema = z.object({
  stationId: z.string().min(1, 'Select a station'),
  bookingId: z.string().optional(),
  category: z.enum([
    'OVERCHARGING',
    'SLOT_UNAVAILABLE',
    'OPERATOR_BEHAVIOR',
    'PAYMENT_ISSUE',
    'APP_BUG',
    'OTHER',
  ]),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  description: z.string().min(12, 'Please provide at least 12 characters of detail'),
});

type ComplaintFormValues = z.infer<typeof complaintSchema>;

const CATEGORY_LABELS: Record<ComplaintCategory, string> = {
  OVERCHARGING: 'Overcharging',
  SLOT_UNAVAILABLE: 'Slot Unavailable',
  OPERATOR_BEHAVIOR: 'Operator Behavior',
  PAYMENT_ISSUE: 'Payment Issue',
  APP_BUG: 'App Bug',
  OTHER: 'Other',
};

export const ComplaintsPage: React.FC = () => {
  const { store, currentUser, submitComplaint } = useDemo();

  const myBookings = useMemo(
    () => store.bookings.filter((b) => b.userId === currentUser?.id),
    [store.bookings, currentUser?.id]
  );

  const myComplaints = useMemo(
    () => store.complaints.filter((c) => c.userId === currentUser?.id),
    [store.complaints, currentUser?.id]
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ComplaintFormValues>({
    resolver: zodResolver(complaintSchema),
    defaultValues: {
      stationId: store.stations[0]?.id ?? '',
      bookingId: '',
      category: 'SLOT_UNAVAILABLE',
      subject: '',
      description: '',
    },
  });

  const onSubmit = (values: ComplaintFormValues) => {
    const res = submitComplaint(values);
    if (res.ok) {
      reset({
        stationId: store.stations[0]?.id ?? '',
        bookingId: '',
        category: 'SLOT_UNAVAILABLE',
        subject: '',
        description: '',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Complaints & Support</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Report slot, billing, or operator issues and track Super Admin resolution updates.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card h-fit">
          <h2 className="text-base font-bold text-navy">Submit a New Ticket</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Parking Station
              </label>
              <select
                {...register('stationId')}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-royal focus:outline-none"
              >
                {store.stations.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.city})
                  </option>
                ))}
              </select>
              {errors.stationId && (
                <p className="mt-1 text-xs text-red-600">{errors.stationId.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Booking ID (Optional)
                </label>
                <select
                  {...register('bookingId')}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-royal focus:outline-none"
                >
                  <option value="">None / General</option>
                  {myBookings.map((b) => (
                    <option key={b.id} value={b.bookingCode}>
                      {b.bookingCode}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <select
                  {...register('category')}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-royal focus:outline-none"
                >
                  {(Object.keys(CATEGORY_LABELS) as ComplaintCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
              <input
                type="text"
                {...register('subject')}
                placeholder="Brief summary of the issue"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-royal focus:outline-none"
              />
              {errors.subject && (
                <p className="mt-1 text-xs text-red-600">{errors.subject.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                rows={4}
                {...register('description')}
                placeholder="Describe what happened..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-royal focus:outline-none"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
              )}
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-royal py-2.5 text-sm font-semibold text-white hover:bg-royal-600 transition"
            >
              <Send className="h-4 w-4" />
              Submit Support Ticket
            </button>
          </form>
        </div>

        {/* History */}
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-bold text-navy">
            Your Ticket History ({myComplaints.length})
          </h2>

          {myComplaints.length === 0 ? (
            <EmptyState
              icon={MessageSquareWarning}
              title="No support tickets submitted"
              description="If you ever experience slot or billing issues, submit a ticket on the left."
            />
          ) : (
            <div className="space-y-3">
              {myComplaints.map((cmp) => (
                <div
                  key={cmp.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={cmp.status} />
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        {CATEGORY_LABELS[cmp.category]}
                      </span>
                      {cmp.bookingId && (
                        <span className="font-mono text-[11px] font-bold text-royal">
                          {cmp.bookingId}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {formatDateTime(cmp.createdAt)}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-navy">{cmp.subject}</h3>
                  <p className="text-xs text-slate-500 font-medium">{cmp.stationName}</p>
                  <p className="text-xs sm:text-sm text-slate-600">{cmp.description}</p>

                  {cmp.resolutionNotes && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-900">
                      <span className="font-semibold">Resolution Notes: </span>
                      {cmp.resolutionNotes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
