import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Eye, XCircle } from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';
import { Complaint, ComplaintCategory, ComplaintStatus } from '../../types';
import { SearchBar } from '../../components/common/SearchBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { FormModal } from '../../components/common/FormModal';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDateTime } from '../../utils/formatters';

export const AdminComplaintsPage: React.FC = () => {
  const { store, updateComplaintStatus } = useDemo();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ComplaintStatus>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ComplaintCategory>('ALL');
  const [selected, setSelected] = useState<Complaint | null>(null);
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.complaints.filter((c) => {
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && c.category !== categoryFilter) return false;
      if (
        q &&
        !c.subject.toLowerCase().includes(q) &&
        !c.userName.toLowerCase().includes(q) &&
        !c.stationName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [store.complaints, search, statusFilter, categoryFilter]);

  const openReviewModal = (c: Complaint) => {
    setSelected(c);
    setNotes(c.resolutionNotes ?? '');
  };

  const handleStatusUpdate = (status: ComplaintStatus) => {
    if (!selected) return;
    updateComplaintStatus(selected.id, status, notes);
    setSelected(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Complaints Management</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Review driver tickets, add resolution notes, and update ticket statuses.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search subject, driver, or station..."
          className="w-full sm:w-72"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
        >
          <option value="ALL">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_REVIEW">In Review</option>
          <option value="RESOLVED">Resolved</option>
          <option value="REJECTED">Rejected</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as typeof categoryFilter)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
        >
          <option value="ALL">All Categories</option>
          <option value="OVERCHARGING">Overcharging</option>
          <option value="SLOT_UNAVAILABLE">Slot Unavailable</option>
          <option value="OPERATOR_BEHAVIOR">Operator Behavior</option>
          <option value="PAYMENT_ISSUE">Payment Issue</option>
          <option value="APP_BUG">App Bug</option>
          <option value="OTHER">Other</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching complaints"
          description="No support tickets match the selected status or category filters."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((cmp) => (
            <div
              key={cmp.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={cmp.status} />
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {cmp.category.replace(/_/g, ' ')}
                  </span>
                  {cmp.bookingId && (
                    <span className="font-mono text-[11px] font-bold text-royal">
                      {cmp.bookingId}
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-bold text-navy">{cmp.subject}</h3>
                <p className="text-xs text-slate-500">
                  {cmp.userName} • {cmp.stationName} • {formatDateTime(cmp.createdAt)}
                </p>
                {cmp.resolutionNotes && (
                  <p className="text-xs text-emeraldBrand font-medium">
                    Note: {cmp.resolutionNotes}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => openReviewModal(cmp)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-royal px-4 py-2 text-xs font-semibold text-white hover:bg-royal-600 shrink-0"
              >
                <Eye className="h-3.5 w-3.5" />
                Manage Ticket
              </button>
            </div>
          ))}
        </div>
      )}

      <FormModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.subject ?? ''}
        subtitle={selected ? `${selected.userName} • ${selected.stationName}` : ''}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-2">
              <StatusBadge status={selected.status} />
              <span className="text-slate-400">Updated {formatDateTime(selected.updatedAt)}</span>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700 leading-relaxed">
              {selected.description}
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                Resolution Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Explain action taken or resolution outcome..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-royal focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleStatusUpdate('IN_REVIEW')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 font-semibold text-royal hover:bg-blue-100"
              >
                <Clock className="h-3.5 w-3.5" />
                Mark In Review
              </button>
              <button
                type="button"
                onClick={() => handleStatusUpdate('REJECTED')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 font-semibold text-red-700 hover:bg-red-100"
              >
                <XCircle className="h-3.5 w-3.5" />
                Reject
              </button>
              <button
                type="button"
                onClick={() => handleStatusUpdate('RESOLVED')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emeraldBrand px-4 py-2 font-semibold text-white hover:bg-emeraldBrand-600"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Resolve Ticket
              </button>
            </div>
          </div>
        )}
      </FormModal>
    </div>
  );
};
