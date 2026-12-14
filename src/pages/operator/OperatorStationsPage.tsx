import React, { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2, Edit3, MapPin, Plus, Eye } from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';
import { ParkingStation, StationOperatingStatus, VehicleCategory } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { FormModal } from '../../components/common/FormModal';
import { ParkingMap } from '../../components/parking/ParkingMap';
import { formatINR } from '../../utils/formatters';

const stationSchema = z.object({
  name: z.string().min(3, 'Station name is required'),
  description: z.string().min(10, 'Description is required'),
  address: z.string().min(5, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  locality: z.string().min(2, 'Locality is required'),
  state: z.string().min(2, 'State is required'),
  postalCode: z.string().min(4, 'Postal code is required'),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  operatingHours: z.string().min(3, 'Operating hours required'),
  is24Hours: z.boolean(),
  hourly: z.coerce.number().min(5, 'Hourly rate required'),
  daily: z.coerce.number().min(20, 'Daily rate required'),
  monthly: z.coerce.number().min(100, 'Monthly rate required'),
  amenitiesText: z.string(),
  operatingStatus: z.enum(['OPEN', 'CLOSED', 'MAINTENANCE']),
});

type StationFormValues = z.infer<typeof stationSchema>;

const ALL_CATEGORIES: VehicleCategory[] = ['CAR', 'BIKE', 'SUV', 'EV'];

export const OperatorStationsPage: React.FC = () => {
  const { store, currentUser, addStation, updateStation } = useDemo();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStation, setEditingStation] = useState<ParkingStation | null>(null);
  const [detailStation, setDetailStation] = useState<ParkingStation | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<VehicleCategory[]>(['CAR', 'BIKE']);

  const myStations = useMemo(() => {
    if (!currentUser) return [];
    const list = store.stations.filter(
      (s) => s.operatorId === currentUser.id || currentUser.assignedStationIds.includes(s.id)
    );
    return list.length > 0 ? list : store.stations;
  }, [store.stations, currentUser]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<StationFormValues>({
    resolver: zodResolver(stationSchema),
    defaultValues: {
      name: '',
      description: '',
      address: '',
      city: 'Pune',
      locality: '',
      state: 'Maharashtra',
      postalCode: '411001',
      lat: 18.5204,
      lng: 73.8567,
      operatingHours: '24 Hours Open',
      is24Hours: true,
      hourly: 40,
      daily: 250,
      monthly: 3200,
      amenitiesText: 'CCTV Security, Digital Payment, 24/7 Attendant',
      operatingStatus: 'OPEN',
    },
  });

  const watchedLat = watch('lat');
  const watchedLng = watch('lng');

  const openCreateModal = () => {
    setEditingStation(null);
    setSelectedCategories(['CAR', 'BIKE', 'SUV']);
    reset({
      name: '',
      description: '',
      address: '',
      city: 'Pune',
      locality: '',
      state: 'Maharashtra',
      postalCode: '411001',
      lat: 18.5204,
      lng: 73.8567,
      operatingHours: '24 Hours Open',
      is24Hours: true,
      hourly: 40,
      daily: 250,
      monthly: 3200,
      amenitiesText: 'CCTV Security, Covered Parking, Digital Payment',
      operatingStatus: 'OPEN',
    });
    setModalOpen(true);
  };

  const openEditModal = (stn: ParkingStation) => {
    setEditingStation(stn);
    setSelectedCategories(stn.vehicleCategories);
    reset({
      name: stn.name,
      description: stn.description,
      address: stn.address,
      city: stn.city,
      locality: stn.locality,
      state: stn.state,
      postalCode: stn.postalCode,
      lat: stn.lat,
      lng: stn.lng,
      operatingHours: stn.operatingHours,
      is24Hours: stn.is24Hours,
      hourly: stn.pricing.hourly,
      daily: stn.pricing.daily,
      monthly: stn.pricing.monthly,
      amenitiesText: stn.amenities.join(', '),
      operatingStatus: stn.operatingStatus,
    });
    setModalOpen(true);
  };

  const toggleCategory = (cat: VehicleCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? (prev.length > 1 ? prev.filter((c) => c !== cat) : prev) : [...prev, cat]
    );
  };

  const onSubmit = (values: StationFormValues) => {
    const amenities = values.amenitiesText
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);

    if (editingStation) {
      updateStation(editingStation.id, {
        name: values.name,
        description: values.description,
        address: values.address,
        city: values.city,
        locality: values.locality,
        state: values.state,
        postalCode: values.postalCode,
        lat: Number(values.lat),
        lng: Number(values.lng),
        operatingHours: values.is24Hours ? '24 Hours Open' : values.operatingHours,
        is24Hours: values.is24Hours,
        amenities,
        vehicleCategories: selectedCategories,
        pricing: {
          hourly: Number(values.hourly),
          daily: Number(values.daily),
          monthly: Number(values.monthly),
        },
        operatingStatus: values.operatingStatus,
      });
    } else {
      addStation({
        name: values.name,
        description: values.description,
        address: values.address,
        city: values.city,
        locality: values.locality,
        state: values.state,
        postalCode: values.postalCode,
        lat: Number(values.lat),
        lng: Number(values.lng),
        distanceKm: 2.5,
        operatingHours: values.is24Hours ? '24 Hours Open' : values.operatingHours,
        is24Hours: values.is24Hours,
        amenities,
        vehicleCategories: selectedCategories,
        pricing: {
          hourly: Number(values.hourly),
          daily: Number(values.daily),
          monthly: Number(values.monthly),
        },
        images: [
          'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1000&q=80',
        ],
        operatingStatus: values.operatingStatus,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">My Parking Stations</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Configure facility details, coordinates, operating hours, and hourly/daily/monthly tariffs.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-royal px-4 py-2.5 text-xs font-semibold text-white hover:bg-royal-600 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          Add New Station
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {myStations.map((stn) => {
          const slots = store.slots.filter((sl) => sl.stationId === stn.id);
          const free = slots.filter((sl) => sl.status === 'AVAILABLE').length;
          return (
            <div
              key={stn.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={stn.approvalStatus} />
                    <StatusBadge status={stn.operatingStatus} />
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-navy">{stn.name}</h3>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-royal" />
                    {stn.address}, {stn.city} ({stn.postalCode})
                  </p>
                </div>
                <Building2 className="h-8 w-8 text-slate-200 shrink-0" />
              </div>

              <div className="grid grid-cols-4 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                <div>
                  <span className="text-slate-400 block">Hourly</span>
                  <span className="font-bold text-navy">{formatINR(stn.pricing.hourly)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Daily</span>
                  <span className="font-bold text-navy">{formatINR(stn.pricing.daily)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Monthly</span>
                  <span className="font-bold text-navy">{formatINR(stn.pricing.monthly)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Slots</span>
                  <span className="font-bold text-emeraldBrand">
                    {free}/{slots.length}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                <select
                  value={stn.operatingStatus}
                  onChange={(e) =>
                    updateStation(stn.id, {
                      operatingStatus: e.target.value as StationOperatingStatus,
                    })
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy focus:border-royal focus:outline-none"
                >
                  <option value="OPEN">Status: OPEN</option>
                  <option value="CLOSED">Status: CLOSED</option>
                  <option value="MAINTENANCE">Status: MAINTENANCE</option>
                </select>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailStation(stn)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-slate-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(stn)}
                    className="inline-flex items-center gap-1 rounded-xl bg-royal px-3 py-1.5 text-xs font-semibold text-white hover:bg-royal-600"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Modal */}
      <FormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStation ? `Edit ${editingStation.name}` : 'Add New Parking Station'}
        subtitle="Changes persist in browser localStorage"
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Station Name</label>
              <input
                type="text"
                {...register('name')}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              {errors.name && <p className="text-red-600 mt-0.5">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Operating Status</label>
              <select
                {...register('operatingStatus')}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="OPEN">OPEN</option>
                <option value="CLOSED">CLOSED</option>
                <option value="MAINTENANCE">MAINTENANCE</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={2}
              {...register('description')}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            {errors.description && <p className="text-red-600 mt-0.5">{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Street Address</label>
              <input
                type="text"
                {...register('address')}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Locality</label>
              <input
                type="text"
                {...register('locality')}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">City</label>
              <input
                type="text"
                {...register('city')}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">State</label>
                <input
                  type="text"
                  {...register('state')}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Postal Code</label>
                <input
                  type="text"
                  {...register('postalCode')}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Hourly (₹)</label>
              <input
                type="number"
                {...register('hourly')}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Daily (₹)</label>
              <input
                type="number"
                {...register('daily')}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Monthly (₹)</label>
              <input
                type="number"
                {...register('monthly')}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Operating Hours</label>
              <input
                type="text"
                {...register('operatingHours')}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <label className="inline-flex items-center gap-2 pt-5 font-semibold text-slate-700">
              <input type="checkbox" {...register('is24Hours')} className="rounded" />
              24-Hour Availability
            </label>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">
              Supported Vehicle Categories
            </label>
            <div className="flex flex-wrap gap-2">
              {ALL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    selectedCategories.includes(cat)
                      ? 'border-royal bg-royal-50 text-royal'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Amenities (comma-separated)
            </label>
            <input
              type="text"
              {...register('amenitiesText')}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          {/* Map Coordinate Picker */}
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Latitude</label>
                <input
                  type="number"
                  step="0.00001"
                  {...register('lat')}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Longitude</label>
                <input
                  type="number"
                  step="0.00001"
                  {...register('lng')}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <p className="text-[11px] text-slate-500">
              Click anywhere on the map to pick coordinates, or enter them manually above.
            </p>
            <ParkingMap
              stations={[]}
              availabilityByStation={{}}
              pickerCoords={{ lat: Number(watchedLat) || 18.5204, lng: Number(watchedLng) || 73.8567 }}
              onPickCoords={(lat, lng) => {
                setValue('lat', lat);
                setValue('lng', lng);
              }}
              heightClass="h-44"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-royal px-5 py-2 text-xs font-semibold text-white hover:bg-royal-600"
            >
              {editingStation ? 'Save Station Updates' : 'Create Station'}
            </button>
          </div>
        </form>
      </FormModal>

      {/* Detail Preview Modal */}
      <FormModal
        open={Boolean(detailStation)}
        onClose={() => setDetailStation(null)}
        title={detailStation?.name ?? ''}
        subtitle={detailStation ? `${detailStation.address}, ${detailStation.city}` : ''}
      >
        {detailStation && (
          <div className="space-y-4 text-xs">
            <p className="text-sm text-slate-600">{detailStation.description}</p>
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4">
              <div>
                <span className="text-slate-400 block">Operating Hours</span>
                <span className="font-semibold text-navy">{detailStation.operatingHours}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Coordinates</span>
                <span className="font-semibold text-navy">
                  {detailStation.lat}, {detailStation.lng}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {detailStation.amenities.map((a) => (
                <span key={a} className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-700 font-medium">
                  {a}
                </span>
              ))}
            </div>
          </div>
        )}
      </FormModal>
    </div>
  );
};
