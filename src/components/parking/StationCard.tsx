import React from 'react';
import { Heart, MapPin, Star, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ParkingStation } from '../../types';
import { formatINR } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';

interface StationCardProps {
  station: ParkingStation;
  availableSlots: number;
  totalSlots: number;
  isFavourite?: boolean;
  onToggleFavourite?: (stationId: string) => void;
  detailsBasePath?: string;
  viewMode?: 'grid' | 'list';
}

export const StationCard: React.FC<StationCardProps> = ({
  station,
  availableSlots,
  totalSlots,
  isFavourite = false,
  onToggleFavourite,
  detailsBasePath = '/stations',
  viewMode = 'grid',
}) => {
  const detailsUrl = `${detailsBasePath}/${station.id}`;

  return (
    <div
      className={`group rounded-2xl border border-slate-200/80 bg-white shadow-card hover:shadow-elevated transition-all overflow-hidden flex ${
        viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col'
      }`}
    >
      <div
        className={`relative overflow-hidden bg-slate-100 shrink-0 ${
          viewMode === 'list' ? 'sm:w-64 h-48 sm:h-auto' : 'h-44 w-full'
        }`}
      >
        <img
          src={station.images[0]}
          alt={station.name}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <StatusBadge status={station.operatingStatus} />
        </div>
        {onToggleFavourite && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleFavourite(station.id);
            }}
            aria-label={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
            className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition ${
              isFavourite
                ? 'bg-red-500 text-white shadow-sm'
                : 'bg-white/90 text-slate-600 hover:bg-white hover:text-red-500'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavourite ? 'fill-current' : ''}`} />
          </button>
        )}
        <div className="absolute bottom-3 left-3 rounded-lg bg-navy/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
          {station.distanceKm} km away
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-navy group-hover:text-royal transition-colors">
                {station.name}
              </h3>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-royal shrink-0" />
                <span className="line-clamp-1">
                  {station.address}, {station.city}
                </span>
              </p>
            </div>
            <div className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700 shrink-0">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {station.rating}
              <span className="text-[11px] font-normal text-slate-500">({station.reviewCount})</span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {station.amenities.slice(0, 3).map((amenity) => (
              <span
                key={amenity}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
              >
                {amenity}
              </span>
            ))}
            {station.amenities.length > 3 && (
              <span className="text-[11px] font-medium text-slate-400">
                +{station.amenities.length - 3} more
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 border-t border-slate-100 pt-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <div>
              <p className="text-[11px] text-slate-400">Pricing</p>
              <p className="text-sm font-bold text-navy">
                {formatINR(station.pricing.hourly)}
                <span className="text-xs font-normal text-slate-500">/hr</span>
              </p>
              <p className="text-[10px] text-slate-400">
                Day {formatINR(station.pricing.daily)} • Mo {formatINR(station.pricing.monthly)}
              </p>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div>
              <p className="text-[11px] text-slate-400">Slots Free</p>
              <p className="text-sm font-bold text-emeraldBrand">
                {availableSlots}
                <span className="text-xs font-normal text-slate-500"> / {totalSlots}</span>
              </p>
              <p className="flex items-center gap-1 text-[10px] text-slate-400">
                <Clock className="h-3 w-3" />
                {station.is24Hours ? '24/7' : 'Timed'}
              </p>
            </div>
          </div>

          <Link
            to={detailsUrl}
            className="inline-flex items-center gap-1.5 rounded-xl bg-royal px-3.5 py-2 text-xs font-semibold text-white hover:bg-royal-600 transition shadow-sm"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
