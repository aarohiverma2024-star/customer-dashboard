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
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sheetExpanded, setSheetExpanded] = useState(false);
  const [showRouteTrace, setShowRouteTrace] = useState(true);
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

  // Sync marker, accuracy circle, and optional last-trip route polyline
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group || !hasCoordinates) return;

    const lat = location.lat!;
    const lng = location.lng!;
    group.clearLayers();

    if (
      showRouteTrace &&
      location.lastTripRoute &&
      location.lastTripRoute.length >= 2
    ) {
      L.polyline(location.lastTripRoute, {
        color: isOffline ? '#64748B' : '#0B1220',
        weight: 2.2,
        opacity: 0.55,
        dashArray: '4 5',
      }).addTo(group);
    }

    const radiusMeters = location.accuracyMeters ?? 20;
    L.circle([lat, lng], {
      radius: radiusMeters,
      color: isOffline ? '#64748B' : statusColor,
      weight: 1.35,
      opacity: 0.6,
      fillColor: isOffline ? '#94A3B8' : statusColor,
      fillOpacity: 0.14,
    }).addTo(group);

    const iconHtml = `
      <div class="nmc-map-beacon" style="width: 24px; height: 24px;">
        ${
          !isOffline
            ? `<span class="nmc-map-beacon-ring" style="background-color: ${statusColor}; opacity: 0.45;"></span>`
            : ''
        }
        <span class="nmc-map-beacon-dot" style="width: 13px; height: 13px; background-color: ${statusColor};"></span>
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
      `<div style="font-size:12px;line-height:1.45;min-width:165px;">
        <div style="font-family:var(--font-mono);font-size:10.5px;color:#64748B;">${battery.id} · Last known location</div>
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
    showRouteTrace,
    battery.id,
    isOffline,
    statusColor,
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
          // ignore if unmounted during transition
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
  // FULL-CANVAS AUTOMOTIVE MAP STAGE (Location Tab or Fullscreen)
  // ---------------------------------------------------------------------------
  if (variant === 'stage' || isFullscreen) {
    return (
      <section
        aria-label="Last known GPS location"
        className={
          isFullscreen
            ? 'fixed inset-0 z-50 bg-[#ECEFF4] flex flex-col pt-safe pb-safe'
            : 'relative flex-1 w-full min-h-[470px] flex flex-col bg-[#ECEFF4]'
        }
      >
        {!hasCoordinates ? (
          <div className="relative flex-1 flex flex-col items-center justify-center px-6 py-16 text-center bg-[#F5F7FA]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-50"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #E4E9F0 1px, transparent 1px), linear-gradient(to bottom, #E4E9F0 1px, transparent 1px)',
                backgroundSize: '40px 40px',
              }}
            />
            <div className="relative max-w-sm space-y-2.5 bg-white/95 border border-[#E6EAF0] rounded-2xl p-6">
              <div className="font-mono text-[11px] text-[#64748B]">
                {battery.id} · GNSS Status
              </div>
              <h1 className="text-[17px] font-medium text-[#0B1220]">
                Last known location unavailable
              </h1>
              <p className="text-[13px] text-[#64748B] leading-relaxed">
                No satellite fix has been reported for this pack yet. Position updates
                are sent every minute while the device is awake with sky visibility.
              </p>
              <div className="pt-1 text-[11.5px] text-[#94A3B8] tabular-nums">
                Last updated {formatDateTimeIST(battery.lastUpdatedIso)}
              </div>
            </div>
          </div>
        ) : (
          <div className="relative flex-1 w-full flex flex-col">
            <div ref={containerRef} className="absolute inset-0 w-full h-full" />

            {tilesLoading && (
              <div className="pointer-events-none absolute inset-0 z-20 bg-[#ECEFF4]/65 flex items-center justify-center">
                <span className="px-3 py-1.5 rounded-full bg-white/95 border border-[#E2E8F0] text-[11.5px] text-[#475569]">
                  Loading map…
                </span>
              </div>
            )}

            {tileError && (
              <div className="absolute top-14 left-3 right-14 z-20 px-3 py-1.5 rounded-lg bg-white/95 border border-[#CBD5E1] text-[11.5px] text-[#475569]">
                Map tiles unavailable; position and accuracy radius remain plotted.
              </div>
            )}

            {/* Floating Top-Left Context Pill */}
            <div className="absolute top-3.5 left-3.5 sm:left-6 z-20 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-[#E2E8F0] shadow-[0_2px_10px_rgba(11,18,32,0.06)] text-[12px]">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: statusColor }}
              />
              <span className="font-medium text-[#0B1220]">Last known location</span>
              {location.accuracyMeters != null && (
                <>
                  <span className="text-[#CBD5E1]">·</span>
                  <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                    ±{Math.round(location.accuracyMeters)}m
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
                  className="h-9 px-3 rounded-xl bg-white/95 backdrop-blur-md border border-[#E2E8F0] shadow-[0_2px_10px_rgba(11,18,32,0.08)] text-[12px] font-medium text-[#0B1220] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Minimize2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Close</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsFullscreen(true)}
                  aria-label="Expand map fullscreen"
                  className="w-9 h-9 rounded-xl bg-white/95 backdrop-blur-md border border-[#E2E8F0] shadow-[0_2px_10px_rgba(11,18,32,0.08)] text-[#0B1220] hover:bg-white flex items-center justify-center cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" strokeWidth={1.75} />
                </button>
              )}

              <div className="flex flex-col rounded-xl bg-white/95 backdrop-blur-md border border-[#E2E8F0] shadow-[0_2px_10px_rgba(11,18,32,0.08)] overflow-hidden self-end">
                <button
                  type="button"
                  onClick={() => mapRef.current?.zoomIn()}
                  aria-label="Zoom in"
                  className="w-9 h-9 flex items-center justify-center text-[#0B1220] hover:bg-[#F5F7FA] border-b border-[#ECEFF4] cursor-pointer"
                >
                  <Plus className="w-4 h-4" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={() => mapRef.current?.zoomOut()}
                  aria-label="Zoom out"
                  className="w-9 h-9 flex items-center justify-center text-[#0B1220] hover:bg-[#F5F7FA] cursor-pointer"
                >
                  <Minus className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleRecenter}
                aria-label="Center map on battery"
                className="w-9 h-9 self-end rounded-xl bg-white/95 backdrop-blur-md border border-[#E2E8F0] shadow-[0_2px_10px_rgba(11,18,32,0.08)] text-[#0B1220] hover:bg-white flex items-center justify-center cursor-pointer"
              >
                <Crosshair className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            {/* Apple HIG Multi-Detent Bottom Sheet (Mobile) / Floating Dock (Desktop) */}
            <div className="absolute inset-x-3 bottom-3 md:inset-x-auto md:left-6 md:bottom-6 md:w-[368px] z-20 rounded-2xl bg-white/97 backdrop-blur-md border border-[#E2E8F0] shadow-[0_12px_36px_rgba(11,18,32,0.12)] overflow-hidden">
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
                    <h2 className="text-[15.5px] font-medium text-[#0B1220] leading-snug">
                      {location.locationName ??
                        formatCoordPair(location.lat!, location.lng!)}
                    </h2>
                    <div className="mt-1 flex items-center gap-2 text-[12px] text-[#64748B] tabular-nums flex-wrap">
                      <span>
                        Last GNSS fix{' '}
                        <span className="text-[#334155] font-medium">
                          {location.lastGnssFixIso
                            ? formatDateTimeIST(location.lastGnssFixIso)
                            : 'Unavailable'}
                        </span>
                      </span>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#64748B] shrink-0 pt-0.5">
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
                <div className="px-4 pb-4 pt-1 border-t border-[#ECEFF4] space-y-2.5 text-[12.5px] tabular-nums">
                  <div className="pt-2 flex items-center justify-between gap-3">
                    <span className="text-[#64748B]">Coordinates</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11.5px] text-[#0B1220]">
                        {formatCoordPair(location.lat!, location.lng!)}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyCoords}
                        aria-label="Copy coordinates"
                        className="p-1 rounded hover:bg-[#F5F7FA] text-[#64748B] hover:text-[#0B1220] cursor-pointer"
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
                    <span className="text-[#64748B]">Accuracy circle</span>
                    <span className="text-[#0B1220]">
                      {location.accuracyMeters != null
                        ? `±${Math.round(location.accuracyMeters)} m radius`
                        : 'Unavailable'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#64748B]">Wake reporting</span>
                    <span className="text-[#0B1220]">Every 1 min while awake</span>
                  </div>

                  {location.lastTripRoute && location.lastTripRoute.length >= 2 && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[#64748B]">Last trip path</span>
                      <button
                        type="button"
                        onClick={() => setShowRouteTrace((v) => !v)}
                        className="text-[12px] font-medium text-[#3B82F6] hover:text-[#2563EB] cursor-pointer"
                      >
                        {showRouteTrace ? 'Hide trace' : 'Show trace'}
                      </button>
                    </div>
                  )}

                  <div className="pt-1.5 border-t border-[#F1F5F9] flex items-center justify-between text-[11px] text-[#94A3B8]">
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
  // STREAMLINED SPATIAL PREVIEW (On Overview Screen)
  // ---------------------------------------------------------------------------
  return (
    <section aria-label="Last known GPS location" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-medium text-[#0B1220]">
          Last known location
        </h2>
        {onOpenFullLocation && (
          <button
            type="button"
            onClick={onOpenFullLocation}
            className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#64748B] hover:text-[#0B1220] transition-colors cursor-pointer"
          >
            <span>Open map</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        )}
      </div>

      {!hasCoordinates ? (
        <div className="rounded-xl bg-[#F5F7FA] px-5 py-7 space-y-1.5">
          <div className="text-[13.5px] font-medium text-[#0B1220]">
            Last known location unavailable
          </div>
          <p className="text-[12.5px] text-[#64748B] leading-relaxed">
            No GNSS fix has been reported for {battery.id} yet. Position updates every
            minute while awake.
          </p>
        </div>
      ) : (
        <div className="rounded-xl overflow-hidden border border-[#E6EAF0] bg-[#F5F7FA]">
          <div className="relative h-[200px] w-full bg-[#ECEFF4]">
            <div ref={containerRef} className="w-full h-full" />

            <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleRecenter}
                aria-label="Center map on battery"
                className="w-8 h-8 rounded-lg bg-white/95 border border-[#E2E8F0] text-[#0B1220] flex items-center justify-center cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                aria-label="Expand map fullscreen"
                className="w-8 h-8 rounded-lg bg-white/95 border border-[#E2E8F0] text-[#0B1220] flex items-center justify-center cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div className="px-4 py-3 bg-white flex flex-wrap items-center justify-between gap-2 text-[12px] tabular-nums">
            <span className="font-medium text-[#0B1220] truncate max-w-[230px] sm:max-w-xs">
              {location.locationName ??
                formatCoordPair(location.lat!, location.lng!)}
            </span>
            <span className="text-[11.5px] text-[#64748B]">
              Last updated{' '}
              {formatDateTimeIST(
                location.lastGnssFixIso ?? battery.lastUpdatedIso
              )}
              {location.accuracyMeters != null
                ? ` · ±${Math.round(location.accuracyMeters)}m`
                : ''}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
