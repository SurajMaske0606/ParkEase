import React, { useMemo, useState } from 'react';
import { Layers, Plus, Trash2, Edit3, CheckCircle2, Ban, Car } from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';
import { ParkingSlot, SlotStatus, VehicleCategory } from '../../types';
import { SearchBar } from '../../components/common/SearchBar';
import { AvailabilityLegend } from '../../components/common/AvailabilityLegend';
import { ParkingSlotCard } from '../../components/parking/ParkingSlotCard';
import { FormModal } from '../../components/common/FormModal';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import { StatusBadge } from '../../components/common/StatusBadge';

export const SlotManagementPage: React.FC = () => {
  const {
    store,
    currentUser,
    addSlot,
    bulkCreateSlots,
    updateSlot,
    updateSlotStatus,
    deleteSlot,
    addToast,
  } = useDemo();

  const myStations = useMemo(() => {
    const list = store.stations.filter(
      (s) => s.operatorId === currentUser?.id || currentUser?.assignedStationIds.includes(s.id)
    );
    return list.length > 0 ? list : store.stations;
  }, [store.stations, currentUser]);

  const [stationId, setStationId] = useState<string>(myStations[0]?.id ?? '');
  const [floorFilter, setFloorFilter] = useState('ALL');
  const [zoneFilter, setZoneFilter] = useState('ALL');
  const [vehicleFilter, setVehicleFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);
  const [singleModalOpen, setSingleModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ParkingSlot | null>(null);

  // Single slot form
  const [newCode, setNewCode] = useState('C01');
  const [newFloor, setNewFloor] = useState('Level B1');
  const [newZone, setNewZone] = useState('Zone A');
  const [newCat, setNewCat] = useState<VehicleCategory>('CAR');

  // Bulk form
  const [bulkPrefix, setBulkPrefix] = useState('D');
  const [bulkStart, setBulkStart] = useState(1);
  const [bulkCount, setBulkCount] = useState(6);
  const [bulkFloor, setBulkFloor] = useState('Level B2');
  const [bulkZone, setBulkZone] = useState('Zone D');
  const [bulkCat, setBulkCat] = useState<VehicleCategory>('CAR');

  // Status update note
  const [expectedRelease, setExpectedRelease] = useState('Today, 08:30 PM');
  const [statusNote, setStatusNote] = useState('');

  const stationSlots = useMemo(
    () => store.slots.filter((sl) => sl.stationId === stationId),
    [store.slots, stationId]
  );

  const floors = useMemo(() => Array.from(new Set(stationSlots.map((s) => s.floor))), [stationSlots]);
  const zones = useMemo(() => Array.from(new Set(stationSlots.map((s) => s.zone))), [stationSlots]);

  const filteredSlots = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stationSlots.filter((sl) => {
      if (floorFilter !== 'ALL' && sl.floor !== floorFilter) return false;
      if (zoneFilter !== 'ALL' && sl.zone !== zoneFilter) return false;
      if (vehicleFilter !== 'ALL' && sl.vehicleCategory !== vehicleFilter) return false;
      if (q && !sl.code.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [stationSlots, floorFilter, zoneFilter, vehicleFilter, search]);

  const counts = useMemo(
    () => ({
      total: stationSlots.length,
      available: stationSlots.filter((s) => s.status === 'AVAILABLE').length,
      occupied: stationSlots.filter((s) => s.status === 'OCCUPIED').length,
      reserved: stationSlots.filter((s) => s.status === 'RESERVED').length,
      unavailable: stationSlots.filter((s) => s.status === 'UNAVAILABLE').length,
    }),
    [stationSlots]
  );

  const handleStatusChange = (status: SlotStatus) => {
    if (!selectedSlot) return;
    const res = updateSlotStatus(
      selectedSlot.id,
      status,
      status === 'OCCUPIED' ? expectedRelease : undefined,
      statusNote || undefined
    );
    if (!res.ok) {
      addToast({ type: 'error', title: 'Action Blocked', message: res.message });
    } else {
      setSelectedSlot((prev) =>
        prev ? { ...prev, status, expectedReleaseAt: status === 'OCCUPIED' ? expectedRelease : undefined } : null
      );
    }
  };

  const handleAddSingle = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addSlot({
      stationId,
      code: newCode,
      floor: newFloor,
      zone: newZone,
      vehicleCategory: newCat,
      status: 'AVAILABLE',
    });
    if (!res.ok) {
      addToast({ type: 'error', title: 'Duplicate Slot', message: res.message });
      return;
    }
    setSingleModalOpen(false);
  };

  const handleBulkCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = bulkCreateSlots({
      stationId,
      prefix: bulkPrefix,
      startNum: bulkStart,
      count: bulkCount,
      floor: bulkFloor,
      zone: bulkZone,
      vehicleCategory: bulkCat,
    });
    if (!res.ok) {
      addToast({ type: 'error', title: 'Bulk Create Failed', message: res.message });
      return;
    }
    setBulkModalOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;
    updateSlot(selectedSlot.id, {
      code: newCode.toUpperCase(),
      floor: newFloor,
      zone: newZone,
      vehicleCategory: newCat,
    });
    setEditModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Slot Management Board</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage physical bay statuses, add single or bulk slots, and enforce occupancy safeguards.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSingleModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:bg-slate-50"
          >
            <Plus className="h-4 w-4 text-royal" />
            Add Slot
          </button>
          <button
            type="button"
            onClick={() => setBulkModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-royal px-3.5 py-2 text-xs font-semibold text-white hover:bg-royal-600 shadow-sm"
          >
            <Layers className="h-4 w-4" />
            Bulk Create
          </button>
        </div>
      </div>

      {/* Station + Live KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="col-span-2 sm:col-span-1 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-card">
          <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">
            Station
          </label>
          <select
            value={stationId}
            onChange={(e) => {
              setStationId(e.target.value);
              setSelectedSlot(null);
              setFloorFilter('ALL');
              setZoneFilter('ALL');
            }}
            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-navy focus:border-royal focus:outline-none"
          >
            {myStations.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
          <p className="text-[11px] font-semibold text-emerald-700 uppercase">Available</p>
          <p className="text-xl font-bold text-emerald-900 mt-1">{counts.available}</p>
        </div>
        <div className="rounded-2xl border border-red-200 bg-red-50/70 p-3.5">
          <p className="text-[11px] font-semibold text-red-700 uppercase">Occupied</p>
          <p className="text-xl font-bold text-red-900 mt-1">{counts.occupied}</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5">
          <p className="text-[11px] font-semibold text-amber-700 uppercase">Reserved</p>
          <p className="text-xl font-bold text-amber-900 mt-1">{counts.reserved}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">Unavailable</p>
          <p className="text-xl font-bold text-slate-700 mt-1">{counts.unavailable}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search slot code (e.g. A01)..."
          className="w-full sm:w-56"
        />
        <select
          value={floorFilter}
          onChange={(e) => setFloorFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
        >
          <option value="ALL">All Floors</option>
          {floors.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
        <select
          value={zoneFilter}
          onChange={(e) => setZoneFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
        >
          <option value="ALL">All Zones</option>
          {zones.map((z) => (
            <option key={z} value={z}>
              {z}
            </option>
          ))}
        </select>
        <select
          value={vehicleFilter}
          onChange={(e) => setVehicleFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
        >
          <option value="ALL">All Vehicles</option>
          <option value="CAR">CAR</option>
          <option value="BIKE">BIKE</option>
          <option value="SUV">SUV</option>
          <option value="EV">EV</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Slot Grid */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-4">
          <AvailabilityLegend compact showDisclaimer={false} />
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {filteredSlots.map((sl) => (
              <ParkingSlotCard
                key={sl.id}
                slot={sl}
                selected={selectedSlot?.id === sl.id}
                onClick={setSelectedSlot}
              />
            ))}
          </div>
        </div>

        {/* Action Panel */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card h-fit space-y-4">
          <h3 className="text-base font-bold text-navy">Slot Inspector & Controls</h3>

          {selectedSlot ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5">
                <div>
                  <p className="text-xl font-bold text-navy">{selectedSlot.code}</p>
                  <p className="text-xs text-slate-500">
                    {selectedSlot.floor} • {selectedSlot.zone} • {selectedSlot.vehicleCategory}
                  </p>
                </div>
                <StatusBadge status={selectedSlot.status} />
              </div>

              <div className="space-y-2 text-xs">
                <label className="block font-semibold text-slate-700">
                  Expected Release (when marking Occupied)
                </label>
                <input
                  type="text"
                  value={expectedRelease}
                  onChange={(e) => setExpectedRelease(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <label className="block font-semibold text-slate-700">Operator Note</label>
                <input
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Optional maintenance or bay note"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Set Physical Status
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleStatusChange('AVAILABLE')}
                    className="flex flex-col items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Available
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange('OCCUPIED')}
                    className="flex flex-col items-center gap-1 rounded-xl border border-red-200 bg-red-50 p-2.5 text-[11px] font-semibold text-red-700 hover:bg-red-100"
                  >
                    <Car className="h-4 w-4" />
                    Occupied
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange('UNAVAILABLE')}
                    className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    <Ban className="h-4 w-4" />
                    Unavailable
                  </button>
                </div>
              </div>

              <div className="flex gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setNewCode(selectedSlot.code);
                    setNewFloor(selectedSlot.floor);
                    setNewZone(selectedSlot.zone);
                    setNewCat(selectedSlot.vehicleCategory);
                    setEditModalOpen(true);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-navy hover:bg-slate-50"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit Slot
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(selectedSlot)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              Click any slot on the board to change its status, edit metadata, or remove it.
            </div>
          )}
        </div>
      </div>

      {/* Add Single Slot Modal */}
      <FormModal open={singleModalOpen} onClose={() => setSingleModalOpen(false)} title="Add Individual Slot">
        <form onSubmit={handleAddSingle} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Slot Code</label>
              <input
                type="text"
                required
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Vehicle Category</label>
              <select
                value={newCat}
                onChange={(e) => setNewCat(e.target.value as VehicleCategory)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="CAR">CAR</option>
                <option value="BIKE">BIKE</option>
                <option value="SUV">SUV</option>
                <option value="EV">EV</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Floor</label>
              <input
                type="text"
                required
                value={newFloor}
                onChange={(e) => setNewFloor(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Zone</label>
              <input
                type="text"
                required
                value={newZone}
                onChange={(e) => setNewZone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSingleModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-royal px-4 py-2 font-semibold text-white">
              Add Slot
            </button>
          </div>
        </form>
      </FormModal>

      {/* Bulk Create Modal */}
      <FormModal open={bulkModalOpen} onClose={() => setBulkModalOpen(false)} title="Bulk Create Parking Slots">
        <form onSubmit={handleBulkCreate} className="space-y-4 text-xs">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Prefix</label>
              <input
                type="text"
                required
                value={bulkPrefix}
                onChange={(e) => setBulkPrefix(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Start #</label>
              <input
                type="number"
                min={1}
                value={bulkStart}
                onChange={(e) => setBulkStart(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Count (max 20)</label>
              <input
                type="number"
                min={1}
                max={20}
                value={bulkCount}
                onChange={(e) => setBulkCount(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Floor</label>
              <input
                type="text"
                required
                value={bulkFloor}
                onChange={(e) => setBulkFloor(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Zone</label>
              <input
                type="text"
                required
                value={bulkZone}
                onChange={(e) => setBulkZone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Vehicle Type</label>
              <select
                value={bulkCat}
                onChange={(e) => setBulkCat(e.target.value as VehicleCategory)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="CAR">CAR</option>
                <option value="BIKE">BIKE</option>
                <option value="SUV">SUV</option>
                <option value="EV">EV</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setBulkModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-royal px-4 py-2 font-semibold text-white">
              Generate Slots
            </button>
          </div>
        </form>
      </FormModal>

      {/* Edit Modal */}
      <FormModal open={editModalOpen} onClose={() => setEditModalOpen(false)} title={`Edit Slot ${selectedSlot?.code}`}>
        <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Slot Code</label>
              <input
                type="text"
                required
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={newCat}
                onChange={(e) => setNewCat(e.target.value as VehicleCategory)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="CAR">CAR</option>
                <option value="BIKE">BIKE</option>
                <option value="SUV">SUV</option>
                <option value="EV">EV</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Floor</label>
              <input
                type="text"
                required
                value={newFloor}
                onChange={(e) => setNewFloor(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Zone</label>
              <input
                type="text"
                required
                value={newZone}
                onChange={(e) => setNewZone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-royal px-4 py-2 font-semibold text-white">
              Save Changes
            </button>
          </div>
        </form>
      </FormModal>

      {/* Delete Confirmation */}
      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title={`Delete Slot ${deleteTarget?.code}?`}
        description="This permanently removes the parking slot from the station board in demo storage."
        confirmLabel="Delete Slot"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            const res = deleteSlot(deleteTarget.id);
            if (!res.ok) {
              addToast({ type: 'error', title: 'Cannot Delete Slot', message: res.message });
            } else {
              setSelectedSlot(null);
            }
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};
