import React, { useMemo, useState } from 'react';
import { Eye, CheckCircle2, XCircle, Ban, RotateCcw } from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';
import { ParkingStation, StationApprovalStatus } from '../../types';
import { DataTable, DataTableColumn } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { FormModal } from '../../components/common/FormModal';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import { formatDate, formatINR } from '../../utils/formatters';

const TABS: Array<'ALL' | StationApprovalStatus> = ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'];

export const AdminStationsPage: React.FC = () => {
  const { store, updateStationApproval } = useDemo();
  const [activeTab, setActiveTab] = useState<'ALL' | StationApprovalStatus>('ALL');
  const [detailStation, setDetailStation] = useState<ParkingStation | null>(null);
  const [pendingAction, setPendingAction] = useState<{
    station: ParkingStation;
    nextStatus: StationApprovalStatus;
  } | null>(null);
  const [actionNote, setActionNote] = useState('');

  const filtered = useMemo(() => {
    if (activeTab === 'ALL') return store.stations;
    return store.stations.filter((s) => s.approvalStatus === activeTab);
  }, [store.stations, activeTab]);

  const columns: DataTableColumn<ParkingStation>[] = [
    {
      key: 'name',
      header: 'Station',
      render: (s) => (
        <div>
          <p className="font-bold text-navy text-xs sm:text-sm">{s.name}</p>
          <p className="text-[11px] text-slate-500">
            {s.locality}, {s.city}
          </p>
        </div>
      ),
    },
    {
      key: 'operator',
      header: 'Operator',
      render: (s) => <span className="text-xs font-medium text-navy">{s.operatorName}</span>,
    },
    {
      key: 'capacity',
      header: 'Capacity',
      render: (s) => {
        const count = store.slots.filter((sl) => sl.stationId === s.id).length;
        return <span className="text-xs font-semibold text-navy">{count} slots</span>;
      },
    },
    {
      key: 'pricing',
      header: 'Tariff',
      render: (s) => (
        <span className="text-xs font-semibold text-navy">
          {formatINR(s.pricing.hourly)}/hr
        </span>
      ),
    },
    {
      key: 'submitted',
      header: 'Submitted',
      render: (s) => <span className="text-xs text-slate-500">{formatDate(s.submittedAt)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (s) => <StatusBadge status={s.approvalStatus} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (s) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDetailStation(s)}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
            title="View details"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>

          {s.approvalStatus !== 'APPROVED' && (
            <button
              type="button"
              onClick={() => setPendingAction({ station: s, nextStatus: 'APPROVED' })}
              className="rounded-lg bg-emerald-50 p-1.5 text-emeraldBrand hover:bg-emerald-100"
              title="Approve / Reactivate"
            >
              {s.approvalStatus === 'SUSPENDED' ? (
                <RotateCcw className="h-3.5 w-3.5" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
            </button>
          )}

          {s.approvalStatus === 'PENDING' && (
            <button
              type="button"
              onClick={() => setPendingAction({ station: s, nextStatus: 'REJECTED' })}
              className="rounded-lg bg-red-50 p-1.5 text-red-600 hover:bg-red-100"
              title="Reject"
            >
              <XCircle className="h-3.5 w-3.5" />
            </button>
          )}

          {s.approvalStatus === 'APPROVED' && (
            <button
              type="button"
              onClick={() => setPendingAction({ station: s, nextStatus: 'SUSPENDED' })}
              className="rounded-lg bg-amber-50 p-1.5 text-amber-700 hover:bg-amber-100"
              title="Suspend"
            >
              <Ban className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Station Approvals & Governance</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Approve newly submitted facilities, suspend non-compliant stations, or reactivate listings.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-card w-fit">
        {TABS.map((tab) => {
          const count =
            tab === 'ALL'
              ? store.stations.length
              : store.stations.filter((s) => s.approvalStatus === tab).length;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTab === tab ? 'bg-navy text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab} ({count})
            </button>
          );
        })}
      </div>

      <DataTable columns={columns} data={filtered} rowKey={(s) => s.id} />

      <FormModal
        open={Boolean(detailStation)}
        onClose={() => setDetailStation(null)}
        title={detailStation?.name ?? ''}
        subtitle={detailStation ? `${detailStation.address}, ${detailStation.city}` : ''}
      >
        {detailStation && (
          <div className="space-y-4 text-xs">
            <div className="flex gap-2">
              <StatusBadge status={detailStation.approvalStatus} />
              <StatusBadge status={detailStation.operatingStatus} />
            </div>
            <p className="text-sm text-slate-600">{detailStation.description}</p>
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3">
              <div>
                <span className="text-slate-400 block">Hourly</span>
                <strong className="text-navy">{formatINR(detailStation.pricing.hourly)}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Daily</span>
                <strong className="text-navy">{formatINR(detailStation.pricing.daily)}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Monthly</span>
                <strong className="text-navy">{formatINR(detailStation.pricing.monthly)}</strong>
              </div>
            </div>
            <div>
              <p className="font-semibold text-navy mb-1">Amenities</p>
              <div className="flex flex-wrap gap-1.5">
                {detailStation.amenities.map((a) => (
                  <span key={a} className="rounded-md bg-slate-100 px-2 py-1 text-slate-600">
                    {a}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </FormModal>

      <ConfirmationModal
        open={Boolean(pendingAction)}
        variant={pendingAction?.nextStatus === 'APPROVED' ? 'primary' : 'danger'}
        title={`${pendingAction?.nextStatus} ${pendingAction?.station.name}?`}
        description={`Confirm changing approval status to ${pendingAction?.nextStatus}. This updates public Explore visibility immediately.`}
        confirmLabel={`Confirm ${pendingAction?.nextStatus ?? ''}`}
        onCancel={() => {
          setPendingAction(null);
          setActionNote('');
        }}
        onConfirm={() => {
          if (pendingAction) {
            updateStationApproval(pendingAction.station.id, pendingAction.nextStatus, actionNote);
            setPendingAction(null);
            setActionNote('');
          }
        }}
      />
    </div>
  );
};
