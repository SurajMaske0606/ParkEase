import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { WifiOff, MapPin, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ParkingStation } from '../../types';
import { formatINR } from '../../utils/formatters';

interface ParkingMapProps {
  stations: ParkingStation[];
  availabilityByStation: Record<string, { available: number; total: number }>;
  selectedStationId?: string | null;
  onSelectStation?: (station: ParkingStation) => void;
  detailsBasePath?: string;
  heightClass?: string;
  // Optional coordinate picker mode for Operator station form
  pickerCoords?: { lat: number; lng: number };
  onPickCoords?: (lat: number, lng: number) => void;
}

function createPricePin(price: number, available: number, selected: boolean): L.DivIcon {
  const bg = selected ? '#101B35' : available > 0 ? '#315EF5' : '#64748B';
  return L.divIcon({
    className: 'custom-parkease-pin',
    html: `<div style="background:${bg};color:#fff;padding:4px 8px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap;border:2px solid #fff;box-shadow:0 4px 10px rgba(16,27,53,0.25);display:inline-flex;align-items:center;gap:4px;">
      <span>₹${price}</span>
      <span style="width:6px;height:6px;border-radius:999px;background:${available > 0 ? '#22C55E' : '#EF4444'};"></span>
    </div>`,
    iconSize: [64, 28],
    iconAnchor: [32, 14],
  });
}

function createPickerPin(): L.DivIcon {
  return L.divIcon({
    className: 'custom-picker-pin',
    html: `<div style="width:20px;height:20px;border-radius:999px;background:#315EF5;border:3px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,0.3);"></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

const RecenterMap: React.FC<{ lat: number; lng: number }> = ({ lat, lng }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom(), { animate: true });
  }, [lat, lng, map]);
  return null;
};

const MapClickHandler: React.FC<{ onPick?: (lat: number, lng: number) => void }> = ({ onPick }) => {
  useMapEvents({
    click(e) {
      if (onPick) {
        onPick(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
      }
    },
  });
  return null;
};

export const ParkingMap: React.FC<ParkingMapProps> = ({
  stations,
  availabilityByStation,
  selectedStationId,
  onSelectStation,
  detailsBasePath = '/stations',
  heightClass = 'h-[460px]',
  pickerCoords,
  onPickCoords,
}) => {
  const [tileError, setTileError] = useState(false);

  const selectedStation = stations.find((s) => s.id === selectedStationId);
  const centerLat = pickerCoords?.lat ?? selectedStation?.lat ?? stations[0]?.lat ?? 18.5204;
  const centerLng = pickerCoords?.lng ?? selectedStation?.lng ?? stations[0]?.lng ?? 73.8567;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-card">
      {tileError && (
        <div className="flex items-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800">
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>
            Map tiles unavailable offline. Interactive station pins & list remain usable below.
          </span>
        </div>
      )}

      <div className={heightClass}>
        <MapContainer
          center={[centerLat, centerLng]}
          zoom={pickerCoords ? 13 : 11}
          scrollWheelZoom
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            eventHandlers={{
              tileerror: () => setTileError(true),
            }}
          />

          <RecenterMap lat={centerLat} lng={centerLng} />
          {onPickCoords && <MapClickHandler onPick={onPickCoords} />}

          {pickerCoords ? (
            <Marker position={[pickerCoords.lat, pickerCoords.lng]} icon={createPickerPin()} />
          ) : (
            stations.map((stn) => {
              const avail = availabilityByStation[stn.id] ?? { available: 0, total: 0 };
              return (
                <Marker
                  key={stn.id}
                  position={[stn.lat, stn.lng]}
                  icon={createPricePin(stn.pricing.hourly, avail.available, stn.id === selectedStationId)}
                  eventHandlers={{
                    click: () => onSelectStation?.(stn),
                  }}
                >
                  <Popup minWidth={230}>
                    <div className="space-y-2 p-0.5">
                      <div>
                        <h4 className="text-sm font-bold text-navy leading-snug">{stn.name}</h4>
                        <p className="mt-0.5 flex items-start gap-1 text-[11px] text-slate-500">
                          <MapPin className="h-3 w-3 shrink-0 mt-0.5 text-royal" />
                          <span>{stn.address}, {stn.city}</span>
                        </p>
                      </div>
                      <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs">
                        <span className="font-semibold text-emeraldBrand">
                          {avail.available}/{avail.total} free
                        </span>
                        <span className="font-bold text-navy">
                          {formatINR(stn.pricing.hourly)}/hr
                        </span>
                      </div>
                      <Link
                        to={`${detailsBasePath}/${stn.id}`}
                        className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-royal px-3 py-1.5 text-xs font-semibold text-white hover:bg-royal-600"
                      >
                        View Details
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </Popup>
                </Marker>
              );
            })
          )}
        </MapContainer>
      </div>
    </div>
  );
};
