import React, { useMemo, useState } from 'react';
import { Car, Clock, LogIn, LogOut } from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';
import { VehicleCategory, WalkInVehicle } from '../../types';
import { DataTable, DataTableColumn } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatDateTime, formatINR } from '../../utils/formatters';

export const WalkInVehiclesPage: React.FC = () => {
  const { store, currentUser, checkInWalkIn, checkOutWalkIn, addToast } = useDemo();

  const myStations = useMemo(() => {
    const list = store.stations.filter(
      (s) => s.operatorId === currentUser?.id || currentUser?.assignedStationIds.includes(s.id)
    );
    return list.length > 0 ? list : store.stations;
  }, [store.stations, currentUser]);

  const [stationId, setStationId] = useState(myStations[0]?.id ?? '');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleCategory, setVehicleCategory] = useState<VehicleCategory>('CAR');
  const [slotId, setSlotId] = useState('');
  const [expectedCheckoutTime, setExpectedCheckoutTime] = useState('');

  const availableSlots = useMemo(
    () =>
      store.slots.filter(
        (sl) =>
          sl.stationId === stationId &&
          sl.status === 'AVAILABLE' &&
          sl.vehicleCategory === vehicleCategory
      ),
    [store.slots, stationId, vehicleCategory]
  );

  const fallbackAvailable = useMemo(
    () => store.slots.filter((sl) => sl.stationId === stationId && sl.status === 'AVAILABLE'),
    [store.slots, stationId]
  );

  const selectableSlots = availableSlots.length > 0 ? availableSlots : fallbackAvailable;

  const myStationIds = useMemo(() => new Set(myStations.map((s) => s.id)), [myStations]);
  const walkIns = useMemo(
    () => store.walkIns.filter((w) => myStationIds.has(w.stationId)),
    [store.walkIns, myStationIds]
  );

  const handleWalkInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenSlotId = slotId || selectableSlots[0]?.id;
    if (!chosenSlotId) {
      addToast({ type: 'error', title: 'No available slot', message: 'Free a slot before checking in a walk-in.' });
      return;
    }
    if (!vehicleNumber.trim()) {
      addToast({ type: 'error', title: 'Vehicle number required' });
      return;
    }
    const res = checkInWalkIn({
      stationId,
      slotId: chosenSlotId,
      vehicleNumber,
      vehicleCategory,
      expectedCheckoutTime: expectedCheckoutTime || undefined,
    });
    if (res.ok) {
      setVehicleNumber('');
      setSlotId('');
      setExpectedCheckoutTime('');
    }
  };

  const columns: DataTableColumn<WalkInVehicle>[] = [
    {
      key: 'vehicle',
      header: 'Vehicle',
      render: (w) => (
        <div>
          <p className="font-bold text-navy">{w.vehicleNumber}</p>
          <p className="text-[11px] text-slate-500">{w.vehicleCategory}</p>
        </div>
      ),
    },
    {
      key: 'station',
      header: 'Station & Slot',
      render: (w) => (
        <div className="text-xs">
          <p className="font-semibold text-navy">{w.stationName}</p>
          <p className="text-slate-500">Slot {w.slotCode}</p>
        </div>
      ),
    },
    {
      key: 'timing',
      header: 'Check-In / Expected Exit',
      render: (w) => (
        <div className="text-xs">
          <p className="text-navy font-medium">{formatDateTime(w.checkInTime)}</p>
          <p className="text-slate-500">
            {w.status === 'CHECKED_OUT'
              ? `Exited ${formatDateTime(w.checkOutTime ?? '')}`
              : w.expectedCheckoutTime
              ? `Est. exit: ${w.expectedCheckoutTime}`
              : 'Release time: Unknown'}
          </p>
        </div>
      ),
    },
    {
      key: 'charge',
      header: 'Charges',
      render: (w) => (
        <div className="text-xs">
          <p className="font-bold text-navy">{formatINR(w.calculatedAmount)}</p>
          <p className="text-[11px] text-slate-400">{formatINR(w.hourlyRate)}/hr</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (w) => (
        <div className="flex flex-col gap-1 items-start">
          <StatusBadge status={w.status} />
          <StatusBadge status={w.paymentStatus} />
        </div>
      ),
    },
    {
      key: 'action',
      header: '',
      render: (w) =>
        w.status === 'PARKED' ? (
          <button
            type="button"
            onClick={() => checkOutWalkIn(w.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-royal px-3 py-1.5 text-xs font-semibold text-white hover:bg-royal-600"
          >
            <LogOut className="h-3.5 w-3.5" />
            Check Out
          </button>
        ) : (
          <span className="text-xs text-slate-400">Settled</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Walk-In Vehicle Desk</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Register unreserved arrivals, track parked duration, and calculate checkout tariffs immediately.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Check-in form */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card h-fit">
          <h2 className="text-base font-bold text-navy flex items-center gap-2">
            <Car className="h-5 w-5 text-royal" />
            Check In Walk-In Vehicle
          </h2>

          <form onSubmit={handleWalkInSubmit} className="mt-4 space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Station</label>
              <select
                value={stationId}
                onChange={(e) => {
                  setStationId(e.target.value);
                  setSlotId('');
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              >
                {myStations.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Vehicle Number</label>
                <input
                  type="text"
                  required
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                  placeholder="MH 12 XY 9012"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm uppercase"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Vehicle Type</label>
                <select
                  value={vehicleCategory}
                  onChange={(e) => {
                    setVehicleCategory(e.target.value as VehicleCategory);
                    setSlotId('');
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                >
                  <option value="CAR">CAR</option>
                  <option value="BIKE">BIKE</option>
                  <option value="SUV">SUV</option>
                  <option value="EV">EV</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Assign Available Slot ({selectableSlots.length} free)
              </label>
              <select
                value={slotId || selectableSlots[0]?.id || ''}
                onChange={(e) => setSlotId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              >
                {selectableSlots.length === 0 ? (
                  <option value="">No slots available</option>
                ) : (
                  selectableSlots.map((sl) => (
                    <option key={sl.id} value={sl.id}>
                      {sl.code} — {sl.floor} ({sl.vehicleCategory})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Expected Checkout Time (Optional)
              </label>
              <div className="relative">
                <Clock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="time"
                  value={expectedCheckoutTime}
                  onChange={(e) => setExpectedCheckoutTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Leave empty if unknown — ParkEase conservatively holds the slot as occupied until checkout.
              </p>
            </div>

            <button
              type="submit"
              disabled={selectableSlots.length === 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emeraldBrand py-2.5 text-sm font-semibold text-white hover:bg-emeraldBrand-600 disabled:opacity-40"
            >
              <LogIn className="h-4 w-4" />
              Check In Walk-In
            </button>
          </form>
        </div>

        {/* Walk-in table */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy">
              Walk-In Log ({walkIns.filter((w) => w.status === 'PARKED').length} Currently Parked)
            </h2>
          </div>
          <DataTable columns={columns} data={walkIns} rowKey={(w) => w.id} />
        </div>
      </div>
    </div>
  );
};
