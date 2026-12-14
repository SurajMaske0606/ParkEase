import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';
import { StationCard } from '../../components/parking/StationCard';
import { EmptyState } from '../../components/common/EmptyState';

export const FavouritesPage: React.FC = () => {
  const { store, userFavourites, toggleFavourite } = useDemo();

  const favStations = store.stations.filter((s) => userFavourites.includes(s.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy">Favourite Parking Stations</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Quick access to your saved locations, persisted in browser localStorage.
          </p>
        </div>
        <Link
          to="/user/explore"
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy hover:bg-slate-50"
        >
          Discover More Stations
        </Link>
      </div>

      {favStations.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favourite stations saved yet"
          description="Tap the heart icon on any parking station card in Explore Parking to save it here."
          action={
            <Link
              to="/user/explore"
              className="rounded-xl bg-royal px-4 py-2 text-xs font-semibold text-white"
            >
              Browse Stations
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {favStations.map((stn) => {
            const slots = store.slots.filter((sl) => sl.stationId === stn.id);
            const available = slots.filter((sl) => sl.status === 'AVAILABLE').length;
            return (
              <StationCard
                key={stn.id}
                station={stn}
                availableSlots={available}
                totalSlots={slots.length}
                isFavourite
                onToggleFavourite={toggleFavourite}
                detailsBasePath="/user/station"
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
