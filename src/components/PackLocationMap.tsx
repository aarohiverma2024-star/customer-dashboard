import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Crosshair,
  Maximize2,
  Minimize2,
  Minus,
  Navigation,
  Plus,
  Radio,
} from 'lucide-react';
import { BatteryStatus, CustomerBattery } from '../types/customer';
import {
  formatDateTimeIST,
  formatRelativeAge,
  isTimestampStale,
  STATUS_APPEARANCE,
} from '../utils/formatters';
import { StatusIndicator } from './StatusIndicator';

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
  const isFixStale =
    isOffline || isTimestampStale(location.lastGnssFixIso, referenceNowMs);
  // Always reflect exact NMC PDF battery status colour on map beacon & accuracy circle
  const markerColor = STATUS_APPEARANCE[effectiveStatus].hex;
  const readingTone = isOffline ? 'text-[#6B7280]' : 'text-[#090909]';

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [tilesLoading, setTilesLoading] = useState(hasCoordinates);
  const [tileError, setTileError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedCoords, setCopiedCoords] = useState(false);

  // Initialize Leaflet map
  useEffect(() => {
    if (!hasCoordinates || !containerRef.current) return;
    if (mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [location.lat!, location.lng!],
      zoom: variant === 'stage' ? 18 : 17,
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

  // Sync marker, accuracy circle, and route trace
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group || !hasCoordinates) return;

    const lat = location.lat!;
    const lng = location.lng!;
    group.clearLayers();

    if (location.lastTripRoute && location.lastTripRoute.length >= 2) {
      L.polyline(location.lastTripRoute, {
        color: isFixStale ? '#7A786E' : '#1E1F22',
        weight: 2.2,
        opacity: isFixStale ? 0.45 : 0.65,
        dashArray: '4 6',
      }).addTo(group);
    }

    if (location.accuracyMeters != null && location.accuracyMeters > 0) {
      L.circle([lat, lng], {
        radius: location.accuracyMeters,
        color: markerColor,
        weight: 1.75,
        opacity: isFixStale ? 0.5 : 0.72,
        fillColor: markerColor,
        fillOpacity: isFixStale ? 0.12 : 0.18,
      }).addTo(group);
    }

    const iconHtml = `
      <div class="nmc-map-beacon" style="width: 24px; height: 24px;">
        ${
          !isFixStale
            ? `<span class="nmc-map-beacon-ring" style="background-color: ${markerColor}; opacity: 0.45;"></span>`
            : ''
        }
        <span class="nmc-map-beacon-dot" style="width: 12px; height: 12px; background-color: ${markerColor};"></span>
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
      `<div style="font-size:12px;line-height:1.45;min-width:170px;">
        <div style="font-family:var(--font-mono);font-size:10.5px;color:#5C6472;">${battery.id} · ${
          isFixStale ? 'Stale location' : 'Last known location'
        }</div>
        <div style="font-weight:600;color:#090909;margin-top:2px;">${
          location.locationName ?? formatCoordPair(lat, lng)
        }</div>
        <div style="color:#5C6472;margin-top:4px;font-size:10.5px;">Fix: ${formatDateTimeIST(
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
    isFixStale,
    markerColor,
  ]);

  // Safe dimension recalculation when toggling fullscreen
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
  }, [isFullscreen]);

  const handleRecenter = () => {
    if (!mapRef.current || !hasCoordinates) return;
    mapRef.current.setView(
      [location.lat!, location.lng!],
      variant === 'stage' ? 18 : 17,
      { animate: true }
    );
  };

  const handleCopyCoords = async () => {
    if (!hasCoordinates) return;
    const raw = `${location.lat!.toFixed(5)}, ${location.lng!.toFixed(5)}`;
    try {
      await navigator.clipboard.writeText(raw);
      setCopiedCoords(true);
      window.setTimeout(() => setCopiedCoords(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  const freshnessBadgeText = !hasCoordinates
    ? 'Location unavailable'
    : isFixStale
    ? `Stale fix · ${formatRelativeAge(location.lastGnssFixIso, referenceNowMs)}`
    : `Recent fix · ${formatRelativeAge(location.lastGnssFixIso, referenceNowMs)}`;

  // ---------------------------------------------------------------------------
  // FULLSCREEN OVERLAY
  // ---------------------------------------------------------------------------
  if (isFullscreen && hasCoordinates) {
    return (
      <section
        aria-label="Expanded GPS map"
        className="fixed inset-0 z-50 nmc-warm-canvas flex flex-col p-3 sm:p-5 pt-safe pb-safe"
      >
        <div className="flex-1 nmc-vessel-light rounded-[28px] p-3.5 sm:p-5 flex flex-col gap-3 overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-1">
            <div>
              <h2 className="font-display text-[20px] font-normal text-[#090909]">
                Last known location
              </h2>
              <div className="text-[12px] text-[#5C6472]">
                {freshnessBadgeText}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              className="h-10 px-4 rounded-full bg-[#1E1F22] text-[#F6F5EE] text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Close</span>
            </button>
          </div>

          <div className="relative flex-1 rounded-[22px] overflow-hidden bg-[#F4F1E4]">
            <div ref={containerRef} className="w-full h-full" />

            <div className="absolute top-3.5 right-3.5 z-20 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => mapRef.current?.zoomIn()}
                aria-label="Zoom in"
                className="w-10 h-10 rounded-full bg-white shadow-[0_4px_14px_rgba(9,9,9,0.08)] text-[#090909] flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => mapRef.current?.zoomOut()}
                aria-label="Zoom out"
                className="w-10 h-10 rounded-full bg-white shadow-[0_4px_14px_rgba(9,9,9,0.08)] text-[#090909] flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleRecenter}
                aria-label="Center map on battery"
                className="w-10 h-10 rounded-full bg-white shadow-[0_4px_14px_rgba(9,9,9,0.08)] text-[#090909] flex items-center justify-center cursor-pointer"
              >
                <Crosshair className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="rounded-[22px] bg-white px-4 py-3.5 flex flex-wrap items-center justify-between gap-2 text-[12.5px] tabular-nums">
            <span className="font-medium text-[#090909]">
              {location.locationName ?? formatCoordPair(location.lat!, location.lng!)}
            </span>
            <span className="font-mono text-[11.5px] text-[#5C6472]">
              Last fix {formatDateTimeIST(location.lastGnssFixIso)}
              {location.accuracyMeters != null
                ? ` · ±${Math.round(location.accuracyMeters)} m`
                : ''}
              {' · '}
              {isOffline ? 'Last seen ' : 'Last updated '}
              {formatDateTimeIST(
                isOffline ? battery.lastSeenIso : battery.lastUpdatedIso
              )}
            </span>
          </div>
        </div>
      </section>
    );
  }

  // ---------------------------------------------------------------------------
  // DEDICATED LOCATION SCREEN — EXACT DRIBBBLE SCREEN 2 ("Devices / Map Session")
  // ---------------------------------------------------------------------------
  if (variant === 'stage') {
    return (
      <div className="max-w-2xl mx-auto space-y-4 animate-view-enter">
        {/* Editorial Page Title Directly on Cream Canvas */}
        <div className="px-1 pt-1">
          <h1 className="font-display text-[32px] sm:text-[38px] font-light text-[#090909] tracking-[-0.028em] leading-[1.08]">
            Location
          </h1>
          <div className="mt-1 text-[12px] text-[#5C6472]">
            {battery.id} · {battery.nickname}
            {isOffline ? ' · Showing last known readings' : ''}
          </div>
        </div>

        {/* Two Compact Summary Tiles (matching "MacBook Pro / iPhone 16 Pro" tiles on Screen 2) */}
        <div className="grid grid-cols-2 gap-3">
          <div className="nmc-vessel-light rounded-[22px] p-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-[14px] bg-[#EFECE0] text-[#090909] flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <div className={`text-[13px] font-medium truncate ${readingTone}`}>
                {!hasCoordinates
                  ? 'Unavailable'
                  : isFixStale
                  ? 'Stale location'
                  : 'Recent fix'}
              </div>
              <div className="text-[11.5px] text-[#7A786E] truncate tabular-nums">
                {location.lastGnssFixIso
                  ? formatRelativeAge(location.lastGnssFixIso, referenceNowMs)
                  : 'No report'}
              </div>
            </div>
          </div>

          <div className="nmc-vessel-light rounded-[22px] p-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-[14px] bg-[#EFECE0] text-[#090909] flex items-center justify-center shrink-0">
              <Radio className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <div className={`text-[13px] font-medium truncate tabular-nums ${readingTone}`}>
                {hasCoordinates && location.accuracyMeters != null
                  ? `±${Math.round(location.accuracyMeters)} m`
                  : 'No radius'}
              </div>
              <div className="text-[11.5px] text-[#7A786E] truncate">
                Accuracy radius
              </div>
            </div>
          </div>
        </div>

        {/* Main "Map Session" Rounded-[28px] Vessel */}
        <section
          aria-label="Last known GPS location"
          className="nmc-vessel-light rounded-[28px] p-4 sm:p-5 space-y-3.5"
        >
          <div className="flex items-center justify-between gap-3 px-1">
            <div>
              <h2 className="font-display text-[20px] font-normal text-[#090909]">
                Last known location
              </h2>
              {hasCoordinates && isFixStale && (
                <p className="text-[11.5px] text-[#7A786E] mt-0.5">
                  Stale report — showing last recorded satellite fix, not live tracking
                </p>
              )}
            </div>

            {hasCoordinates && (
              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                aria-label="Expand map fullscreen"
                className="w-9 h-9 rounded-full bg-white hover:bg-[#FAF9F4] shadow-[0_2px_10px_rgba(9,9,9,0.05)] text-[#090909] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" strokeWidth={1.75} />
              </button>
            )}
          </div>

          {!hasCoordinates ? (
            <div className="rounded-[22px] bg-[#F3F0E2] px-6 py-12 text-center space-y-2">
              <div className="font-mono text-[11px] text-[#7A786E]">
                {battery.id} · GNSS Status
              </div>
              <div className="font-display text-[17px] font-medium text-[#090909]">
                Last known location unavailable
              </div>
              <p className="text-[12.5px] text-[#5C6472] max-w-xs mx-auto leading-relaxed">
                No satellite position fix has been reported for this pack yet. Fixes are
                sent every minute while the device is awake.
              </p>
            </div>
          ) : (
            <div className="relative h-[320px] sm:h-[380px] w-full rounded-[22px] overflow-hidden bg-[#F4F1E4]">
              <div ref={containerRef} className="w-full h-full" />

              {tilesLoading && (
                <div className="pointer-events-none absolute inset-0 z-20 bg-[#F4F1E4]/70 flex items-center justify-center">
                  <span className="px-3.5 py-1.5 rounded-full bg-white text-[11.5px] text-[#5C6472]">
                    Loading map…
                  </span>
                </div>
              )}

              {tileError && (
                <div className="absolute top-3 left-3 right-16 z-20 px-3 py-1.5 rounded-[14px] bg-white/95 text-[11.5px] text-[#5C6472]">
                  Street tiles unavailable; coordinates and accuracy circle remain plotted.
                </div>
              )}

              {/* Separate Floating Circular + / - / Center Buttons (Dribbble Screen 2) */}
              <div className="absolute top-3.5 right-3.5 z-20 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => mapRef.current?.zoomIn()}
                  aria-label="Zoom in"
                  className="w-10 h-10 rounded-full bg-white hover:bg-[#FAF9F4] active:scale-95 shadow-[0_4px_14px_rgba(9,9,9,0.07)] text-[#090909] flex items-center justify-center transition cursor-pointer"
                >
                  <Plus className="w-[17px] h-[17px]" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={() => mapRef.current?.zoomOut()}
                  aria-label="Zoom out"
                  className="w-10 h-10 rounded-full bg-white hover:bg-[#FAF9F4] active:scale-95 shadow-[0_4px_14px_rgba(9,9,9,0.07)] text-[#090909] flex items-center justify-center transition cursor-pointer"
                >
                  <Minus className="w-[17px] h-[17px]" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={handleRecenter}
                  aria-label="Center map on battery"
                  className="w-10 h-10 rounded-full bg-white hover:bg-[#FAF9F4] active:scale-95 shadow-[0_4px_14px_rgba(9,9,9,0.07)] text-[#090909] flex items-center justify-center transition cursor-pointer"
                >
                  <Crosshair className="w-[16px] h-[16px]" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          )}

          {/* Bottom Floating Pure-White Card with Dotted Divider (Dribbble Screen 2 Bottom Card) */}
          <div className="rounded-[24px] bg-white px-4 py-4 sm:px-5 shadow-[0_6px_22px_rgba(9,9,9,0.04)]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0 ${
                    isOffline
                      ? 'bg-[#374151] text-[#D1D5DB]'
                      : 'bg-[#1E1F22] text-[#F6F5EE]'
                  }`}
                >
                  <Navigation className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <div className={`font-display text-[15.5px] font-medium leading-snug truncate ${readingTone}`}>
                    {hasCoordinates
                      ? location.locationName ??
                        formatCoordPair(location.lat!, location.lng!)
                      : 'No GNSS coordinates recorded'}
                  </div>
                  <div className="font-mono text-[11.5px] text-[#7A786E] truncate mt-0.5 tabular-nums">
                    {hasCoordinates
                      ? formatCoordPair(location.lat!, location.lng!)
                      : `${battery.id} · Awaiting satellite fix`}
                  </div>
                </div>
              </div>

              {hasCoordinates && (
                <button
                  type="button"
                  onClick={handleCopyCoords}
                  aria-label="Copy coordinates"
                  title="Copy coordinates"
                  className="w-9 h-9 rounded-full bg-[#F5F3E8] hover:bg-[#EAE7D7] text-[#090909] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  {copiedCoords ? (
                    <Check className="w-4 h-4 text-[#16A34A]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>

            <div className="border-t-2 border-dotted border-[#E3E0D2] my-3.5" />

            <div className="space-y-2 text-[12px] tabular-nums">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StatusIndicator status={effectiveStatus} size="sm" />
                  <span className={`text-[11.5px] ${readingTone}`}>
                    {freshnessBadgeText}
                  </span>
                </div>

                {hasCoordinates && location.lastGnssFixIso && (
                  <span className="font-mono text-[11px] text-[#5C6472]">
                    Time of fix: {formatDateTimeIST(location.lastGnssFixIso)}
                  </span>
                )}
              </div>

              <div className="pt-1.5 border-t border-[#ECEAD9] flex items-center justify-between text-[11px] text-[#7A786E]">
                <span>{isOffline ? 'Last seen' : 'Last updated'}</span>
                <span className="font-mono text-[#5C6472]">
                  {formatDateTimeIST(
                    isOffline ? battery.lastSeenIso : battery.lastUpdatedIso
                  )}
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // HOME OVERVIEW LOCATION VESSEL (Variant = 'preview')
  // ---------------------------------------------------------------------------
  return (
    <section
      aria-label="Last known GPS location"
      className="nmc-vessel-light rounded-[28px] p-4 sm:p-5 space-y-3.5"
    >
      <div className="flex items-center justify-between gap-3 px-1">
        <h2 className="font-display text-[19px] font-normal text-[#090909]">
          Last known location
        </h2>

        {onOpenFullLocation && (
          <button
            type="button"
            onClick={onOpenFullLocation}
            className="h-8 px-3 rounded-full bg-white hover:bg-[#FAF9F4] text-[12px] font-medium text-[#090909] inline-flex items-center gap-1 shadow-[0_2px_8px_rgba(9,9,9,0.04)] cursor-pointer"
          >
            <span>Open map</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        )}
      </div>

      {!hasCoordinates ? (
        <div className="rounded-[20px] bg-[#F3F0E2] px-5 py-7 space-y-2">
          <div className="font-display text-[15px] font-medium text-[#090909]">
            Last known location unavailable
          </div>
          <p className="text-[12.5px] text-[#5C6472] leading-relaxed">
            No GNSS fix has been reported for {battery.id} yet. Fixes are reported every
            minute while awake.
          </p>
          <div className="pt-2 border-t border-[#E3E0D2] flex items-center justify-between text-[11px] text-[#7A786E] tabular-nums">
            <span>{isOffline ? 'Last seen' : 'Last updated'}</span>
            <span className="font-mono text-[#5C6472]">
              {formatDateTimeIST(
                isOffline ? battery.lastSeenIso : battery.lastUpdatedIso
              )}
            </span>
          </div>
        </div>
      ) : (
        <>
          <div className="relative h-[196px] w-full rounded-[20px] overflow-hidden bg-[#F4F1E4]">
            <div ref={containerRef} className="w-full h-full" />

            <div className="absolute top-2.5 right-2.5 z-20 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => mapRef.current?.zoomIn()}
                aria-label="Zoom in"
                className="w-8 h-8 rounded-full bg-white shadow-[0_2px_10px_rgba(9,9,9,0.08)] text-[#090909] flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => mapRef.current?.zoomOut()}
                aria-label="Zoom out"
                className="w-8 h-8 rounded-full bg-white shadow-[0_2px_10px_rgba(9,9,9,0.08)] text-[#090909] flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                aria-label="Expand map fullscreen"
                className="w-8 h-8 rounded-full bg-white shadow-[0_2px_10px_rgba(9,9,9,0.08)] text-[#090909] flex items-center justify-center cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="rounded-[20px] bg-white px-4 py-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className={`font-display text-[14.5px] font-medium truncate ${readingTone}`}>
                {location.locationName ??
                  formatCoordPair(location.lat!, location.lng!)}
              </div>
              {location.accuracyMeters != null && (
                <span className="font-mono text-[11px] text-[#5C6472] shrink-0 tabular-nums">
                  ±{Math.round(location.accuracyMeters)} m
                </span>
              )}
            </div>
            <div className="border-t-2 border-dotted border-[#E3E0D2]" />
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] tabular-nums">
              <div className="flex items-center gap-2">
                <StatusIndicator status={effectiveStatus} size="sm" />
                <span className={readingTone}>{freshnessBadgeText}</span>
              </div>
              <span className="font-mono text-[11px] text-[#5C6472]">
                Fix: {formatDateTimeIST(location.lastGnssFixIso)}
              </span>
            </div>
            <div className="pt-1.5 border-t border-[#ECEAD9] flex items-center justify-between text-[11px] text-[#7A786E] tabular-nums">
              <span>{isOffline ? 'Last seen' : 'Last updated'}</span>
              <span className="font-mono text-[#5C6472]">
                {formatDateTimeIST(
                  isOffline ? battery.lastSeenIso : battery.lastUpdatedIso
                )}
              </span>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
