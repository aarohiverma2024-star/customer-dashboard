import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { ArrowUpRight, Crosshair, Maximize2, Minimize2, Minus, Plus } from 'lucide-react';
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
  variant?: 'preview' | 'stage';
  onOpenFullLocation?: () => void;
}

function formatCoordPair(lat: number, lng: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(5)}° ${ns}, ${Math.abs(lng).toFixed(5)}° ${ew}`;
}

export function PackLocationMap({
  battery,
  effectiveStatus,
  referenceNowMs,
  variant = 'preview',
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
      zoom: variant === 'stage' ? 16 : 15,
      zoomControl: false,
      attributionControl: true,
    });

    const tileLayer = L.tileLayer(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; OpenStreetMap',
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
  }, [hasCoordinates, variant]);

  // Update marker, accuracy circle, and route polyline
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group || !hasCoordinates) return;

    const lat = location.lat!;
    const lng = location.lng!;
    group.clearLayers();

    if (location.lastTripRoute && location.lastTripRoute.length >= 2) {
      L.polyline(location.lastTripRoute, {
        color: isOffline ? '#64748B' : '#0B1220',
        weight: 2,
        opacity: 0.55,
        dashArray: '4 5',
      }).addTo(group);
    }

    const radiusMeters = location.accuracyMeters ?? 20;
    L.circle([lat, lng], {
      radius: radiusMeters,
      color: isOffline ? '#64748B' : statusColor,
      weight: 1.25,
      opacity: 0.55,
      fillColor: isOffline ? '#94A3B8' : statusColor,
      fillOpacity: 0.13,
    }).addTo(group);

    const iconHtml = `
      <div class="nmc-map-beacon" style="width: 24px; height: 24px;">
        ${
          !isOffline
            ? `<span class="nmc-map-beacon-ring" style="background-color: ${statusColor}; opacity: 0.45;"></span>`
            : ''
        }
        <span class="nmc-map-beacon-dot" style="width: 12px; height: 12px; background-color: ${statusColor};"></span>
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
      `<div style="font-size:11.5px;line-height:1.45;min-width:165px;">
        <div style="font-family:var(--font-mono);font-size:10.5px;color:#64748B;">${battery.id} · LAST KNOWN</div>
        <div style="font-weight:500;color:#0B1220;margin-top:2px;">${
          location.locationName ?? formatCoordPair(lat, lng)
        }</div>
        <div style="color:#64748B;margin-top:4px;font-size:10.5px;">Fix ${formatDateTimeIST(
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

  // Recalculate dimensions safely when toggling fullscreen
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const timer = window.setTimeout(() => {
      const container = map.getContainer();
      if (mapRef.current === map && container && container.isConnected) {
        try {
          map.invalidateSize();
        } catch {
          // ignore unmounted transition
        }
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [isExpanded]);

  const handleRecenter = () => {
    if (!mapRef.current || !hasCoordinates) return;
    mapRef.current.setView(
      [location.lat!, location.lng!],
      variant === 'stage' ? 16 : 15,
      { animate: true }
    );
  };

  const mapCanvasHeight = isExpanded
    ? 'flex-1 min-h-[340px]'
    : variant === 'stage'
    ? 'h-[50vh] min-h-[320px] max-h-[500px]'
    : 'h-[230px]';

  return (
    <section
      aria-label="Last known GPS location"
      className={
        isExpanded
          ? 'fixed inset-0 z-50 bg-white flex flex-col pt-safe pb-safe'
          : 'space-y-3.5'
      }
    >
      {/* Editorial Section Header */}
      <div
        className={
          isExpanded
            ? 'px-4 sm:px-8 py-3 border-b border-[#E6EAF0] flex items-center justify-between gap-3 bg-white'
            : 'flex items-end justify-between gap-3'
        }
      >
        <div className="min-w-0 space-y-1">
          <div className="nmc-kicker">Last known location</div>
          <h2
            className={`${
              variant === 'stage' && !isExpanded
                ? 'text-[20px] sm:text-[22px]'
                : 'text-[15px] truncate'
            } font-medium text-[#0B1220] leading-snug`}
          >
            {hasCoordinates
              ? location.locationName ??
                formatCoordPair(location.lat!, location.lng!)
              : 'GNSS position unavailable'}
          </h2>
          {variant === 'stage' && !isExpanded && hasCoordinates && (
            <div className="font-mono text-[11.5px] text-[#64748B] tabular-nums">
              {formatCoordPair(location.lat!, location.lng!)}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {variant === 'preview' && onOpenFullLocation && !isExpanded && (
            <button
              type="button"
              onClick={onOpenFullLocation}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0B1220] hover:text-[#3B82F6] transition-colors cursor-pointer"
            >
              <span>Location details</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          )}

          {isExpanded && (
            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              aria-label="Close expanded map"
              className="h-8 px-3 rounded-[4px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[12px] font-medium text-[#0B1220] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Close</span>
            </button>
          )}
        </div>
      </div>

      {/* Map Viewport or Architectural Unavailable State */}
      {!hasCoordinates ? (
        <div
          className={`relative border border-[#E6EAF0] bg-[#FAFBFD] px-6 py-12 flex flex-col justify-between ${
            variant === 'stage' ? 'min-h-[300px]' : 'min-h-[210px]'
          }`}
        >
          {/* Subtle technical coordinate reticle */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                'linear-gradient(to right, #E6EAF0 1px, transparent 1px), linear-gradient(to bottom, #E6EAF0 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />

          <div className="relative flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em] text-[#94A3B8]">
            <span>{battery.id} · GNSS</span>
            <span>NO FIX REPORTED</span>
          </div>

          <div className="relative max-w-sm space-y-1.5 my-auto pt-4">
            <div className="text-[14px] font-medium text-[#0B1220]">
              Last known location unavailable
            </div>
            <p className="text-[12.5px] text-[#64748B] leading-relaxed">
              No satellite position fix is on record for this pack yet. Fixes are
              transmitted once per minute while the device is awake with sky visibility.
            </p>
          </div>
        </div>
      ) : (
        <div
          className={`relative bg-[#EDF1F5] overflow-hidden ${
            isExpanded
              ? ''
              : variant === 'stage'
              ? '-mx-4 sm:mx-0 border-y sm:border border-[#E6EAF0] sm:rounded-[4px]'
              : 'border border-[#E6EAF0] rounded-[4px]'
          } ${mapCanvasHeight}`}
        >
          <div ref={containerRef} className="w-full h-full" />

          {tilesLoading && (
            <div className="pointer-events-none absolute inset-0 z-20 bg-[#EDF1F5]/70 flex items-center justify-center">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#64748B] bg-white/90 px-2.5 py-1 border border-[#E6EAF0]">
                Loading cartography
              </span>
            </div>
          )}

          {tileError && (
            <div className="absolute top-3 left-3 right-14 z-20 px-3 py-1.5 bg-white/95 border border-[#CBD5E1] text-[11px] text-[#475569]">
              Street tiles unavailable; coordinates and accuracy radius remain plotted to
              scale.
            </div>
          )}

          {/* Precision Automotive Map Controls */}
          <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
            <div className="flex flex-col bg-white/95 border border-[#CBD5E1] rounded-[4px] overflow-hidden">
              <button
                type="button"
                onClick={() => mapRef.current?.zoomIn()}
                aria-label="Zoom in"
                className="w-8 h-8 flex items-center justify-center text-[#0B1220] hover:bg-[#F8FAFC] border-b border-[#E6EAF0] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => mapRef.current?.zoomOut()}
                aria-label="Zoom out"
                className="w-8 h-8 flex items-center justify-center text-[#0B1220] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleRecenter}
              aria-label="Center map on battery"
              className="w-8 h-8 bg-white/95 hover:bg-[#F8FAFC] border border-[#CBD5E1] rounded-[4px] text-[#0B1220] flex items-center justify-center cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>

            {!isExpanded && (
              <button
                type="button"
                onClick={() => setIsExpanded(true)}
                aria-label="Expand map"
                className="w-8 h-8 bg-white/95 hover:bg-[#F8FAFC] border border-[#CBD5E1] rounded-[4px] text-[#0B1220] flex items-center justify-center cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            )}
          </div>

          {/* Subtle Bottom-Left Accuracy Datum Tag */}
          {location.accuracyMeters != null && (
            <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-20 bg-[#0B1220]/90 text-white px-2 py-1 rounded-[3px] font-mono text-[10px] tracking-[0.04em] tabular-nums">
              ±{Math.round(location.accuracyMeters)}m GNSS
            </div>
          )}
        </div>
      )}

      {/* Telemetry Footer / Full Stage GNSS Ledger */}
      {variant === 'stage' && !isExpanded ? (
        <div className="-mt-3.5 border-b border-[#E6EAF0] divide-y sm:divide-y-0 sm:grid sm:grid-cols-4 sm:divide-x divide-[#E6EAF0] text-[12.5px] tabular-nums">
          <div className="py-3 sm:pr-4 flex sm:block items-center justify-between">
            <div className="nmc-kicker">Last GNSS Fix</div>
            <div className="font-medium text-[#0B1220] sm:mt-1">
              {location.lastGnssFixIso
                ? formatDateTimeIST(location.lastGnssFixIso)
                : 'Unavailable'}
            </div>
          </div>

          <div className="py-3 sm:px-4 flex sm:block items-center justify-between">
            <div className="nmc-kicker">Accuracy Circle</div>
            <div className="font-medium text-[#0B1220] sm:mt-1">
              {hasCoordinates && location.accuracyMeters != null
                ? `±${Math.round(location.accuracyMeters)} m radius`
                : 'Unavailable'}
            </div>
          </div>

          <div className="py-3 sm:px-4 flex sm:block items-center justify-between">
            <div className="nmc-kicker">Wake Cadence</div>
            <div className="font-medium text-[#0B1220] sm:mt-1">1 min interval</div>
          </div>

          <div className="py-3 sm:pl-4 flex sm:block items-center justify-between">
            <div className="nmc-kicker">Last Updated</div>
            <div className="font-medium text-[#0B1220] sm:mt-1">
              {location.lastGnssFixIso
                ? formatRelativeAge(location.lastGnssFixIso, referenceNowMs)
                : '—'}
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#64748B] tabular-nums ${
            isExpanded ? 'px-4 sm:px-8 py-3 border-t border-[#E6EAF0] bg-white' : ''
          }`}
        >
          <span>
            Last updated{' '}
            <span className="text-[#0B1220] font-medium">
              {location.lastGnssFixIso
                ? formatDateTimeIST(location.lastGnssFixIso)
                : formatDateTimeIST(battery.lastUpdatedIso)}
            </span>
          </span>
          <span>
            {location.lastGnssFixIso
              ? `Fix ${formatRelativeAge(location.lastGnssFixIso, referenceNowMs)}`
              : 'GNSS fix pending'}
          </span>
        </div>
      )}
    </section>
  );
}
