import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Crosshair,
  MapPinOff,
  Maximize2,
  Minimize2,
  Minus,
  Navigation,
  Plus,
} from 'lucide-react';
import { BatteryStatus, CustomerBattery } from '../types/customer';
import {
  formatDateTimeIST,
  formatRelativeAge,
  STATUS_APPEARANCE,
} from '../utils/formatters';

interface PackLocationMapProps {
  battery: CustomerBattery;
  effectiveStatus: BatteryStatus;
  referenceNowMs: number;
  heightClass?: string;
  compactHeader?: boolean;
  onOpenFullLocation?: () => void;
}

export function PackLocationMap({
  battery,
  effectiveStatus,
  referenceNowMs,
  heightClass = 'h-[260px]',
  compactHeader = false,
  onOpenFullLocation,
}: PackLocationMapProps) {
  const { location } = battery;
  const hasCoordinates =
    typeof location.lat === 'number' &&
    typeof location.lng === 'number' &&
    !Number.isNaN(location.lat) &&
    !Number.isNaN(location.lng);

  const isOffline = effectiveStatus === 'offline';
  const statusColor = STATUS_APPEARANCE[effectiveStatus].hex;

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [tilesLoading, setTilesLoading] = useState(hasCoordinates);
  const [tileError, setTileError] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Initialize Leaflet map instance
  useEffect(() => {
    if (!hasCoordinates || !containerRef.current) return;
    if (mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [location.lat!, location.lng!],
      zoom: 15,
      zoomControl: false,
      attributionControl: true,
    });

    const tileLayer = L.tileLayer(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }
    );

    tileLayer.on('loading', () => setTilesLoading(true));
    tileLayer.on('load', () => {
      setTilesLoading(false);
      setTileError(false);
    });
    tileLayer.on('tileerror', () => {
      setTilesLoading(false);
      setTileError(true);
    });

    tileLayer.addTo(map);
    const group = L.layerGroup().addTo(map);

    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, [hasCoordinates]);

  // Update marker, accuracy circle, and route whenever battery/location/status changes
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group || !hasCoordinates) return;

    const lat = location.lat!;
    const lng = location.lng!;
    group.clearLayers();

    // Optional last trip route polyline
    if (location.lastTripRoute && location.lastTripRoute.length >= 2) {
      L.polyline(location.lastTripRoute, {
        color: isOffline ? '#64748B' : '#3B82F6',
        weight: 3,
        opacity: 0.72,
        dashArray: '5 6',
      }).addTo(group);
    }

    // Real GPS accuracy circle in meters
    const radiusMeters = location.accuracyMeters ?? 20;
    L.circle([lat, lng], {
      radius: radiusMeters,
      color: isOffline ? '#64748B' : '#3B82F6',
      weight: 1.5,
      opacity: 0.5,
      fillColor: isOffline ? '#94A3B8' : '#3B82F6',
      fillOpacity: 0.14,
    }).addTo(group);

    // Status-colored custom marker (static when offline)
    const iconHtml = `
      <div class="nmc-map-beacon" style="width: 24px; height: 24px;">
        ${
          !isOffline
            ? `<span class="nmc-map-beacon-ring" style="background-color: ${statusColor}; opacity: 0.45;"></span>`
            : ''
        }
        <span class="nmc-map-beacon-dot" style="width: 14px; height: 14px; background-color: ${statusColor};"></span>
      </div>
    `;

    const customIcon = L.divIcon({
      className: '',
      html: iconHtml,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    const marker = L.marker([lat, lng], { icon: customIcon }).addTo(group);
    marker.bindPopup(
      `<div style="font-size:12px;line-height:1.45;min-width:160px;">
        <div style="font-weight:600;color:#111827;">${battery.id} · Last known location</div>
        <div style="color:#64748B;margin-top:2px;">${
          location.locationName ?? `${lat.toFixed(5)}, ${lng.toFixed(5)}`
        }</div>
        <div style="color:#64748B;margin-top:4px;font-size:11px;">Fix: ${formatDateTimeIST(
          location.lastGnssFixIso
        )}</div>
      </div>`
    );

    map.setView([lat, lng], map.getZoom(), { animate: true });
  }, [
    hasCoordinates,
    location.lat,
    location.lng,
    location.accuracyMeters,
    location.locationName,
    location.lastGnssFixIso,
    location.lastTripRoute,
    battery.id,
    isOffline,
    statusColor,
  ]);

  // Recalculate Leaflet container dimensions when toggling expanded view
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const timer = window.setTimeout(() => {
      const container = map.getContainer();
      if (mapRef.current === map && container && container.isConnected) {
        try {
          map.invalidateSize();
        } catch {
          // ignore if map was unmounted during transition
        }
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [isExpanded]);

  const handleRecenter = () => {
    if (!mapRef.current || !hasCoordinates) return;
    mapRef.current.setView([location.lat!, location.lng!], 15, { animate: true });
  };

  const handleZoomIn = () => mapRef.current?.zoomIn();
  const handleZoomOut = () => mapRef.current?.zoomOut();

  return (
    <section
      aria-label="Last known GPS location"
      className={`nmc-surface overflow-hidden flex flex-col ${
        isExpanded
          ? 'fixed inset-0 z-50 rounded-none bg-white pt-safe pb-safe'
          : 'rounded-2xl'
      }`}
    >
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-[#E4E9F0] flex items-center justify-between gap-2 bg-white">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Navigation
              className={`w-3.5 h-3.5 shrink-0 ${
                isOffline ? 'text-slate-500' : 'text-[#3B82F6]'
              }`}
            />
            <h3 className="text-[14px] font-semibold text-[#111827] truncate">
              Last known location
            </h3>
          </div>
          <p className="text-[11.5px] text-[#64748B] truncate mt-0.5">
            {hasCoordinates
              ? location.locationName ??
                `${location.lat!.toFixed(5)}, ${location.lng!.toFixed(5)}`
              : 'GNSS position unavailable'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {compactHeader && onOpenFullLocation && !isExpanded && (
            <button
              type="button"
              onClick={onOpenFullLocation}
              className="h-8 px-2.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[11.5px] font-medium text-[#111827] cursor-pointer"
            >
              Details
            </button>
          )}
          {hasCoordinates && (
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              aria-label={isExpanded ? 'Close expanded map' : 'Expand map'}
              className="h-8 px-2.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#475569] hover:text-[#111827] flex items-center gap-1.5 text-[11.5px] font-medium cursor-pointer"
            >
              {isExpanded ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Close</span>
                </>
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Map Canvas or Unavailable State */}
      {!hasCoordinates ? (
        <div className="px-5 py-10 bg-[#FAFBFD] flex flex-col items-center text-center space-y-2.5">
          <div className="w-10 h-10 rounded-full bg-slate-200/70 flex items-center justify-center text-[#64748B]">
            <MapPinOff className="w-5 h-5" />
          </div>
          <div className="text-[13.5px] font-semibold text-[#111827]">
            Last known location unavailable
          </div>
          <p className="text-[12px] text-[#64748B] max-w-xs leading-relaxed">
            No GNSS fix has been reported for {battery.id} yet. Position updates are sent
            every minute while the pack is awake with sky visibility.
          </p>
        </div>
      ) : (
        <div
          className={`relative w-full bg-[#EAEFF5] ${
            isExpanded ? 'flex-1 min-h-[320px]' : heightClass
          }`}
        >
          <div ref={containerRef} className="w-full h-full" />

          {/* Tile Loading Skeleton Overlay */}
          {tilesLoading && (
            <div className="pointer-events-none absolute inset-0 z-20 bg-[#EAEFF5]/75 backdrop-blur-[1px] flex items-center justify-center">
              <div className="px-3 py-1.5 rounded-lg bg-white border border-[#E4E9F0] text-[11.5px] font-medium text-[#475569]">
                Loading map tiles…
              </div>
            </div>
          )}

          {/* Tile Error Notice */}
          {tileError && (
            <div className="absolute top-3 left-3 right-14 z-20 px-3 py-2 rounded-lg bg-white/95 border border-amber-200 text-[11.5px] text-amber-900">
              Map tiles could not load from the tile server. Marker coordinates and accuracy
              circle remain positioned accurately.
            </div>
          )}

          {/* Custom Accessible Map Controls */}
          <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
            <div className="flex flex-col rounded-xl border border-[#E4E9F0] bg-white/95 overflow-hidden shadow-xs">
              <button
                type="button"
                onClick={handleZoomIn}
                aria-label="Zoom in"
                className="w-9 h-9 flex items-center justify-center text-[#111827] hover:bg-[#F5F7FA] border-b border-[#E4E9F0] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                aria-label="Zoom out"
                className="w-9 h-9 flex items-center justify-center text-[#111827] hover:bg-[#F5F7FA] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleRecenter}
              aria-label="Center map on battery"
              className="w-9 h-9 rounded-xl border border-[#E4E9F0] bg-white/95 hover:bg-[#F5F7FA] text-[#111827] flex items-center justify-center shadow-xs cursor-pointer"
            >
              <Crosshair className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Location Metadata Footer */}
      <div className="px-5 py-3 border-t border-[#E4E9F0] bg-white flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-[11.5px] text-[#64748B] tabular-nums">
        <div className="flex items-center gap-3 flex-wrap">
          <span>
            Last GNSS fix:{' '}
            <strong className="font-medium text-[#111827]">
              {location.lastGnssFixIso
                ? formatDateTimeIST(location.lastGnssFixIso)
                : 'Unavailable'}
            </strong>
          </span>
          {hasCoordinates && location.accuracyMeters != null && (
            <span>
              Accuracy:{' '}
              <strong className="font-medium text-[#111827]">
                ±{Math.round(location.accuracyMeters)} m
              </strong>
            </span>
          )}
        </div>
        {location.lastGnssFixIso && (
          <span>{formatRelativeAge(location.lastGnssFixIso, referenceNowMs)}</span>
        )}
      </div>
    </section>
  );
}
