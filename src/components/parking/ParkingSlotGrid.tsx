import React, { useMemo, useState } from 'react';
import { ParkingSlot, SlotStatus, VehicleCategory } from '../../types';
import { ParkingSlotCard } from './ParkingSlotCard';
import { AvailabilityLegend } from '../common/AvailabilityLegend';

interface ParkingSlotGridProps {
  slots: ParkingSlot[];
  selectedSlotId?: string | null;
  onSelectSlot?: (slot: ParkingSlot) => void;
  filterOnlyAvailable?: boolean;
  showControls?: boolean;
}

export const ParkingSlotGrid: React.FC<ParkingSlotGridProps> = ({
  slots,
  selectedSlotId,
  onSelectSlot,
  filterOnlyAvailable = false,
  showControls = true,
}) => {
  const [floorFilter, setFloorFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>(filterOnlyAvailable ? 'AVAILABLE' : 'ALL');

  const floors = useMemo(() => Array.from(new Set(slots.map((s) => s.floor))), [slots]);
  const categories = useMemo(
    () => Array.from(new Set(slots.map((s) => s.vehicleCategory))) as VehicleCategory[],
    [slots]
  );

  const filtered = useMemo(() => {
    return slots.filter((sl) => {
      if (floorFilter !== 'ALL' && sl.floor !== floorFilter) return false;
      if (categoryFilter !== 'ALL' && sl.vehicleCategory !== categoryFilter) return false;
      if (statusFilter !== 'ALL' && sl.status !== statusFilter) return false;
      return true;
    });
  }, [slots, floorFilter, categoryFilter, statusFilter]);

  const counts = useMemo(() => {
    const map: Record<SlotStatus, number> = {
      AVAILABLE: 0,
      OCCUPIED: 0,
      RESERVED: 0,
      UNAVAILABLE: 0,
    };
    slots.forEach((s) => {
      map[s.status] += 1;
    });
    return map;
  }, [slots]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <AvailabilityLegend compact showDisclaimer={false} />
        <div className="text-xs text-slate-500 font-medium">
          <span className="text-emeraldBrand font-semibold">{counts.AVAILABLE}</span> free of{' '}
          <span className="text-navy font-semibold">{slots.length}</span> slots
        </div>
      </div>

      {showControls && (
        <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <select
            value={floorFilter}
            onChange={(e) => setFloorFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-ink focus:border-royal focus:outline-none"
          >
            <option value="ALL">All Floors</option>
            {floors.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-ink focus:border-royal focus:outline-none"
          >
            <option value="ALL">All Vehicle Types</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-ink focus:border-royal focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="AVAILABLE">Available Only ({counts.AVAILABLE})</option>
            <option value="OCCUPIED">Occupied ({counts.OCCUPIED})</option>
            <option value="RESERVED">Reserved ({counts.RESERVED})</option>
            <option value="UNAVAILABLE">Unavailable ({counts.UNAVAILABLE})</option>
          </select>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 py-8 text-center text-xs text-slate-500">
          No parking slots match the selected floor or vehicle filter.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {filtered.map((slot) => (
            <ParkingSlotCard
              key={slot.id}
              slot={slot}
              selected={slot.id === selectedSlotId}
              onClick={onSelectSlot}
            />
          ))}
        </div>
      )}
    </div>
  );
};
