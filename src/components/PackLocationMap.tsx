import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  ArrowUpRight,
  Check,
  ChevronUp,
  Copy,
  Crosshair,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
} from 'lucide-react';
import { BatteryStatus, CustomerBattery } from '../types/customer';
import {
  formatDateTimeIST,
  formatRelativeAge,
  isTimestampStale,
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
  const isFixStale =
    isOffline || isTimestampStale(location.lastGnssFixIso, referenceNowMs);
  const markerColor = isFixStale
    ? '#475569'
    : STATUS_APPEARANCE[effectiveStatus].hex;

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [tilesLoading, setTilesLoading] = useState(hasCoordinates);
  const [tileError, setTileError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sheetExpanded, setSheetExpanded] = useState(false);
  const [copiedCoords, setCopiedCoords] = useState(false);

  // Initialize Leaflet map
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

  // Sync marker, accuracy circle, and route trace (never pulse when fix is stale)
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group || !hasCoordinates) return;

    const lat = location.lat!;
    const lng = location.lng!;
    group.clearLayers();

    if (location.lastTripRoute && location.lastTripRoute.length >= 2) {
      L.polyline(location.lastTripRoute, {
        color: isFixStale ? '#64748B' : '#356AE6',
        weight: 2.2,
        opacity: isFixStale ? 0.45 : 0.65,
        dashArray: '4 5',
      }).addTo(group);
    }

    if (location.accuracyMeters != null && location.accuracyMeters > 0) {
      L.circle([lat, lng], {
        radius: location.accuracyMeters,
        color: markerColor,
        weight: 1.35,
        opacity: isFixStale ? 0.45 : 0.6,
        fillColor: markerColor,
        fillOpacity: isFixStale ? 0.09 : 0.14,
      }).addTo(group);
    }

    const iconHtml = `
      <div class="nmc-map-beacon" style="width: 24px; height: 24px;">
        ${
          !isFixStale
            ? `<span class="nmc-map-beacon-ring" style="background-color: ${markerColor}; opacity: 0.45;"></span>`
            : ''
        }
        <span class="nmc-map-beacon-dot" style="width: 13px; height: 13px; background-color: ${markerColor};"></span>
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
        <div style="font-family:var(--font-mono);font-size:10.5px;color:#536278;">${battery.id} · ${
          isFixStale ? 'Stale location' : 'Last known location'
        }</div>
        <div style="font-weight:600;color:#101B2D;margin-top:2px;">${
          location.locationName ?? formatCoordPair(lat, lng)
        }</div>
        <div style="color:#536278;margin-top:4px;font-size:10.5px;">Last GNSS fix: ${formatDateTimeIST(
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
      variant === 'stage' ? 16 : 15,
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

  // ---------------------------------------------------------------------------
  // FULL-CANVAS LOCATION STAGE (Location Tab or Fullscreen)
  // ---------------------------------------------------------------------------
  if (variant === 'stage' || isFullscreen) {
    return (
      <section
        aria-label="Last known GPS location"
        className={
          isFullscreen
            ? 'fixed inset-0 z-50 bg-[#EAEFF5] flex flex-col pt-safe pb-safe'
            : 'relative flex-1 w-full min-h-[470px] flex flex-col bg-[#EAEFF5]'
        }
      >
        {!hasCoordinates ? (
          <div className="relative flex-1 flex flex-col items-center justify-center px-6 py-16 text-center bg-[#F6F8FB]">
            <div className="max-w-sm bg-white border border-[#E6EAF0] rounded-[12px] p-6 space-y-2.5">
              <div className="font-mono text-[11px] text-[#536278]">
                {battery.id} · GNSS Location
              </div>
              <h1 className="font-display text-[17px] font-semibold text-[#101B2D]">
                Last known location unavailable
              </h1>
              <p className="text-[13px] text-[#536278] leading-relaxed">
                No GNSS satellite fix has been reported for this pack yet. Position is
                reported every minute while the device is awake.
              </p>
              <div className="pt-1 font-mono text-[11px] text-[#8492A6] tabular-nums">
                Last updated {formatDateTimeIST(battery.lastUpdatedIso)}
              </div>
            </div>
          </div>
        ) : (
          <div className="relative flex-1 w-full flex flex-col">
            <div ref={containerRef} className="absolute inset-0 w-full h-full" />

            {tilesLoading && (
              <div className="pointer-events-none absolute inset-0 z-20 bg-[#EAEFF5]/65 flex items-center justify-center">
                <span className="px-3 py-1.5 rounded-md bg-white/95 border border-[#E6EAF0] text-[11.5px] text-[#536278]">
                  Loading map…
                </span>
              </div>
            )}

            {tileError && (
              <div className="absolute top-14 left-3 right-14 z-20 px-3 py-1.5 rounded-lg bg-white/95 border border-[#CBD5E1] text-[11.5px] text-[#536278]">
                Map tiles unavailable; coordinates and accuracy circle remain plotted.
              </div>
            )}

            {/* Floating Top-Left Context & Stale Honesty Pill */}
            <div className="absolute top-3.5 left-3.5 sm:left-6 z-20 inline-flex items-center gap-2 px-3 py-1.5 rounded-[8px] bg-white/96 backdrop-blur-md border border-[#E6EAF0] shadow-[0_2px_10px_rgba(16,27,45,0.06)] text-[12px]">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: markerColor }}
              />
              <span className="font-medium text-[#101B2D]">
                {isFixStale ? 'Stale location · Last known' : 'Last known location'}
              </span>
              {location.accuracyMeters != null && (
                <>
                  <span className="text-[#CBD5E1]">·</span>
                  <span className="font-mono text-[11px] text-[#536278] tabular-nums">
                    ±{Math.round(location.accuracyMeters)} m
                  </span>
                </>
              )}
            </div>

            {/* Floating Right-Hand Map Controls */}
            <div className="absolute top-3.5 right-3.5 sm:right-6 z-20 flex flex-col gap-2">
              {isFullscreen ? (
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  aria-label="Exit fullscreen map"
                  className="h-9 px-3 rounded-[8px] bg-white/96 backdrop-blur-md border border-[#E6EAF0] shadow-[0_2px_10px_rgba(16,27,45,0.08)] text-[12px] font-medium text-[#101B2D] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Minimize2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                  <span>Close</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsFullscreen(true)}
                  aria-label="Expand map fullscreen"
                  className="w-9 h-9 rounded-[8px] bg-white/96 backdrop-blur-md border border-[#E6EAF0] shadow-[0_2px_10px_rgba(16,27,45,0.08)] text-[#101B2D] hover:bg-white flex items-center justify-center cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" strokeWidth={1.8} />
                </button>
              )}

              <div className="flex flex-col rounded-[8px] bg-white/96 backdrop-blur-md border border-[#E6EAF0] shadow-[0_2px_10px_rgba(16,27,45,0.08)] overflow-hidden self-end">
                <button
                  type="button"
                  onClick={() => mapRef.current?.zoomIn()}
                  aria-label="Zoom in"
                  className="w-9 h-9 flex items-center justify-center text-[#101B2D] hover:bg-[#F6F8FB] border-b border-[#E6EAF0] cursor-pointer"
                >
                  <Plus className="w-4 h-4" strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  onClick={() => mapRef.current?.zoomOut()}
                  aria-label="Zoom out"
                  className="w-9 h-9 flex items-center justify-center text-[#101B2D] hover:bg-[#F6F8FB] cursor-pointer"
                >
                  <Minus className="w-4 h-4" strokeWidth={1.8} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleRecenter}
                aria-label="Center map on battery"
                className="w-9 h-9 self-end rounded-[8px] bg-white/96 backdrop-blur-md border border-[#E6EAF0] shadow-[0_2px_10px_rgba(16,27,45,0.08)] text-[#101B2D] hover:bg-white flex items-center justify-center cursor-pointer"
              >
                <Crosshair className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>

            {/* Bottom Telemetry Sheet (Mobile) / Docked Panel (Desktop) */}
            <div className="absolute inset-x-3 bottom-5 md:inset-x-auto md:left-6 md:bottom-6 md:w-[372px] z-20 rounded-[12px] bg-white/97 backdrop-blur-md border border-[#E6EAF0] shadow-[0_10px_30px_rgba(16,27,45,0.11)] overflow-hidden">
              <button
                type="button"
                onClick={() => setSheetExpanded((v) => !v)}
                aria-expanded={sheetExpanded}
                className="w-full px-4 pt-2.5 pb-3.5 text-left cursor-pointer"
              >
                <div
                  aria-hidden="true"
                  className="w-8 h-1 rounded-full bg-[#CBD5E1] mx-auto mb-2.5 md:hidden"
                />
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-display text-[15.5px] font-semibold text-[#101B2D] leading-snug">
                      {location.locationName ??
                        formatCoordPair(location.lat!, location.lng!)}
                    </h2>
                    <div className="mt-1 font-mono text-[11.5px] text-[#536278] tabular-nums">
                      Last GNSS fix:{' '}
                      <span className="text-[#101B2D] font-medium">
                        {location.lastGnssFixIso
                          ? formatDateTimeIST(location.lastGnssFixIso)
                          : 'Unavailable'}
                      </span>
                    </div>
                    {isFixStale && (
                      <div className="mt-1 text-[11.5px] text-[#475569]">
                        Stale report ({formatRelativeAge(location.lastGnssFixIso, referenceNowMs)}) — position reflects last reported fix.
                      </div>
                    )}
                  </div>

                  <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#356AE6] shrink-0 pt-0.5">
                    <span>{sheetExpanded ? 'Less' : 'Details'}</span>
                    <ChevronUp
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        sheetExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </div>
              </button>

              {sheetExpanded && (
                <div className="px-4 pb-4 pt-1 border-t border-[#E6EAF0] space-y-2.5 text-[12.5px] tabular-nums">
                  <div className="pt-2 flex items-center justify-between gap-3">
                    <span className="text-[#536278]">Coordinates</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11.5px] text-[#101B2D]">
                        {formatCoordPair(location.lat!, location.lng!)}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyCoords}
                        aria-label="Copy coordinates"
                        className="p-1 rounded hover:bg-[#F1F4F9] text-[#536278] hover:text-[#101B2D] cursor-pointer"
                      >
                        {copiedCoords ? (
                          <Check className="w-3.5 h-3.5 text-[#10B981]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#536278]">Accuracy circle</span>
                    <span className="font-mono text-[12px] text-[#101B2D]">
                      {location.accuracyMeters != null
                        ? `±${Math.round(location.accuracyMeters)} m`
                        : 'Not reported'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#536278]">Reporting interval</span>
                    <span className="text-[#101B2D]">Every 1 min while awake</span>
                  </div>

                  <div className="pt-1.5 border-t border-[#EEF2F6] flex items-center justify-between font-mono text-[10.5px] text-[#8492A6]">
                    <span>
                      Last updated{' '}
                      {formatDateTimeIST(
                        location.lastGnssFixIso ?? battery.lastUpdatedIso
                      )}
                    </span>
                    {location.lastGnssFixIso && (
                      <span>
                        {formatRelativeAge(location.lastGnssFixIso, referenceNowMs)}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    );
  }

  // ---------------------------------------------------------------------------
  // OVERVIEW LOCATION PANEL (Variant = 'preview')
  // ---------------------------------------------------------------------------
  return (
    <section
      aria-label="Last known GPS location"
      className="bg-white border border-[#E6EAF0] rounded-[12px] overflow-hidden"
    >
      <div className="px-5 py-3.5 border-b border-[#E6EAF0] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-[15px] font-semibold text-[#101B2D]">
              Last known location
            </h2>
            {hasCoordinates && isFixStale && (
              <span className="px-1.5 py-0.5 rounded bg-[#F1F5F9] text-[#334155] font-mono text-[10px]">
                Stale fix
              </span>
            )}
          </div>
          <p className="text-[12px] text-[#536278] truncate mt-0.5">
            {hasCoordinates
              ? location.locationName ??
                formatCoordPair(location.lat!, location.lng!)
              : 'GNSS position unavailable'}
          </p>
        </div>

        {onOpenFullLocation && (
          <button
            type="button"
            onClick={onOpenFullLocation}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#356AE6] hover:text-[#2857C8] shrink-0 transition-colors cursor-pointer"
          >
            <span>Open map</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.8} />
          </button>
        )}
      </div>

      {!hasCoordinates ? (
        <div className="px-5 py-8 bg-[#FAFBFD] space-y-1.5">
          <div className="font-display text-[13.5px] font-semibold text-[#101B2D]">
            Last known location unavailable
          </div>
          <p className="text-[12.5px] text-[#536278] leading-relaxed">
            No GNSS fix has been reported for {battery.id} yet. Fixes are reported every
            minute while the device is awake.
          </p>
        </div>
      ) : (
        <div className="relative h-[208px] w-full bg-[#EAEFF5]">
          <div ref={containerRef} className="w-full h-full" />

          {/* Interactive Zoom, Center, and Expand Controls */}
          <div className="absolute top-2.5 right-2.5 z-20 flex flex-col gap-1.5">
            <div className="flex flex-col rounded-[7px] bg-white/95 border border-[#E6EAF0] overflow-hidden shadow-2xs">
              <button
                type="button"
                onClick={() => mapRef.current?.zoomIn()}
                aria-label="Zoom in"
                className="w-7 h-7 flex items-center justify-center text-[#101B2D] hover:bg-[#F6F8FB] border-b border-[#E6EAF0] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.8} />
              </button>
              <button
                type="button"
                onClick={() => mapRef.current?.zoomOut()}
                aria-label="Zoom out"
                className="w-7 h-7 flex items-center justify-center text-[#101B2D] hover:bg-[#F6F8FB] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" strokeWidth={1.8} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleRecenter}
              aria-label="Center map on battery"
              className="w-7 h-7 rounded-[7px] bg-white/95 border border-[#E6EAF0] text-[#101B2D] hover:bg-[#F6F8FB] flex items-center justify-center shadow-2xs cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              aria-label="Expand map fullscreen"
              className="w-7 h-7 rounded-[7px] bg-white/95 border border-[#E6EAF0] text-[#101B2D] hover:bg-[#F6F8FB] flex items-center justify-center shadow-2xs cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.8} />
            </button>
          </div>
        </div>
      )}

      <div className="px-5 py-2.5 border-t border-[#E6EAF0] bg-white flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#536278] tabular-nums">
        <span>
          Last updated:{' '}
          <span className="font-medium text-[#101B2D]">
            {location.lastGnssFixIso
              ? formatDateTimeIST(location.lastGnssFixIso)
              : formatDateTimeIST(battery.lastUpdatedIso)}
          </span>
        </span>
        {hasCoordinates && location.accuracyMeters != null && (
          <span>±{Math.round(location.accuracyMeters)} m</span>
        )}
      </div>
    </section>
  );
}
