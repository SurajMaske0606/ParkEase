import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  LayoutGrid,
  List,
  Map as MapIcon,
  SlidersHorizontal,
  RotateCcw,
  MapPin,
} from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';
import { SearchBar } from '../../components/common/SearchBar';
import { StationCard } from '../../components/parking/StationCard';
import { ParkingMap } from '../../components/parking/ParkingMap';
import { EmptyState } from '../../components/common/EmptyState';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { ParkingStation, VehicleCategory } from '../../types';

interface ExploreParkingPageProps {
  isPublic?: boolean;
}

export const ExploreParkingPage: React.FC<ExploreParkingPageProps> = ({ isPublic = false }) => {
  const { store, userFavourites, toggleFavourite } = useDemo();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [cityFilter, setCityFilter] = useState<string>('ALL');
  const [vehicleFilter, setVehicleFilter] = useState<string>(searchParams.get('vehicle') ?? 'ALL');
  const [maxPrice, setMaxPrice] = useState<number>(100);
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'distance' | 'price_asc' | 'availability' | 'rating'>('distance');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showMap, setShowMap] = useState<boolean>(true);
  const [selectedStation, setSelectedStation] = useState<ParkingStation | null>(null);

  const detailsBasePath = isPublic ? '/stations' : '/user/station';

  const cities = useMemo(
    () => Array.from(new Set(store.stations.filter((s) => s.approvalStatus === 'APPROVED').map((s) => s.city))),
    [store.stations]
  );

  const availabilityByStation = useMemo(() => {
    const map: Record<string, { available: number; total: number }> = {};
    store.stations.forEach((s) => {
      const stSlots = store.slots.filter((sl) => sl.stationId === s.id);
      map[s.id] = {
        available: stSlots.filter((sl) => sl.status === 'AVAILABLE').length,
        total: stSlots.length,
      };
    });
    return map;
  }, [store.stations, store.slots]);

  const filteredStations = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = store.stations.filter((stn) => {
      if (stn.approvalStatus !== 'APPROVED') return false;
      if (
        q &&
        !stn.name.toLowerCase().includes(q) &&
        !stn.city.toLowerCase().includes(q) &&
        !stn.locality.toLowerCase().includes(q) &&
        !stn.address.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (cityFilter !== 'ALL' && stn.city !== cityFilter) return false;
      if (vehicleFilter !== 'ALL' && !stn.vehicleCategories.includes(vehicleFilter as VehicleCategory)) {
        return false;
      }
      if (stn.pricing.hourly > maxPrice) return false;
      if (stn.rating < minRating) return false;
      const avail = availabilityByStation[stn.id]?.available ?? 0;
      if (onlyAvailable && avail === 0) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.pricing.hourly - b.pricing.hourly;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'availability') {
        return (availabilityByStation[b.id]?.available ?? 0) - (availabilityByStation[a.id]?.available ?? 0);
      }
      return a.distanceKm - b.distanceKm;
    });
  }, [
    store.stations,
    query,
    cityFilter,
    vehicleFilter,
    maxPrice,
    minRating,
    onlyAvailable,
    sortBy,
    availabilityByStation,
  ]);

  const clearFilters = () => {
    setQuery('');
    setCityFilter('ALL');
    setVehicleFilter('ALL');
    setMaxPrice(100);
    setOnlyAvailable(false);
    setMinRating(0);
    setSortBy('distance');
    setSearchParams({});
  };

  const content = (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Explore Parking Stations</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Discover stations across Pune, Mumbai, and Washim with operator-reported slot counts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMap((m) => !m)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              showMap
                ? 'border-royal bg-royal-50 text-royal'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <MapIcon className="h-4 w-4" />
            {showMap ? 'Hide Map' : 'Show Map'}
          </button>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`rounded-lg p-1.5 ${viewMode === 'grid' ? 'bg-navy text-white' : 'text-slate-500'}`}
              aria-label="Grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`rounded-lg p-1.5 ${viewMode === 'list' ? 'bg-navy text-white' : 'text-slate-500'}`}
              aria-label="List view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-4">
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Search city, locality, or station name..."
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-royal focus:outline-none"
            >
              <option value="ALL">All Cities</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={vehicleFilter}
              onChange={(e) => setVehicleFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-royal focus:outline-none"
            >
              <option value="ALL">All Vehicles</option>
              <option value="CAR">Car</option>
              <option value="BIKE">Bike</option>
              <option value="SUV">SUV</option>
              <option value="EV">EV</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-royal focus:outline-none"
            >
              <option value={0}>Any Rating</option>
              <option value={4}>4.0+ Stars</option>
              <option value={4.5}>4.5+ Stars</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-royal focus:outline-none"
            >
              <option value="distance">Sort: Nearest</option>
              <option value="price_asc">Sort: Lowest Price</option>
              <option value="availability">Sort: Most Slots</option>
              <option value="rating">Sort: Highest Rated</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-medium text-slate-600">Max Hourly Rate:</span>
              <input
                type="range"
                min={20}
                max={100}
                step={5}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="accent-royal"
              />
              <span className="font-bold text-navy">₹{maxPrice}/hr</span>
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-slate-700">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="rounded border-slate-300 text-royal focus:ring-royal"
              />
              Available slots only
            </label>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-slate-500">
              Showing <strong className="text-navy">{filteredStations.length}</strong> station(s)
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium text-royal hover:bg-royal-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Map */}
      {showMap && filteredStations.length > 0 && (
        <ParkingMap
          stations={filteredStations}
          availabilityByStation={availabilityByStation}
          selectedStationId={selectedStation?.id}
          onSelectStation={setSelectedStation}
          detailsBasePath={detailsBasePath}
          heightClass="h-[340px] sm:h-[380px]"
        />
      )}

      {/* Results */}
      {filteredStations.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No parking stations match your filters"
          description="Try widening your maximum hourly rate, clearing the city filter, or searching another locality."
          action={
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl bg-royal px-4 py-2 text-xs font-semibold text-white hover:bg-royal-600"
            >
              Clear All Filters
            </button>
          }
        />
      ) : (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3'
              : 'space-y-4'
          }
        >
          {filteredStations.map((stn) => {
            const avail = availabilityByStation[stn.id] ?? { available: 0, total: 0 };
            return (
              <StationCard
                key={stn.id}
                station={stn}
                availableSlots={avail.available}
                totalSlots={avail.total}
                isFavourite={userFavourites.includes(stn.id)}
                onToggleFavourite={toggleFavourite}
                detailsBasePath={detailsBasePath}
                viewMode={viewMode}
              />
            );
          })}
        </div>
      )}
    </div>
  );

  if (isPublic) {
    return (
      <div className="min-h-screen flex flex-col bg-canvas">
        <Navbar />
        <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-8 sm:px-6 lg:px-8">{content}</main>
        <Footer />
      </div>
    );
  }

  return content;
};
