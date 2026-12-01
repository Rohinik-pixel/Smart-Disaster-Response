import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Download, Layers, MapPin, Navigation, RotateCcw, ShieldCheck } from 'lucide-react';
import { ADYAR_GEOFENCE, isInsideAdyarGeofence } from '../data/disasterScenarios';
import type {
  AffectedZonePolygon,
  DisasterScenario,
  FacilityNode,
  GeoreferencedDetection,
  ObjectClass,
} from '../types/disaster';
import { buildCSV, buildGeoJSON, triggerFileDownload } from '../utils/exportFormats';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';

interface GeospatialMapWorkspaceProps {
  scenarios: DisasterScenario[];
  activeScenarioId: string;
  onSelectScenario: (id: string) => void;
  customDetections: GeoreferencedDetection[];
}

const SEVERITY_PIN_COLORS: Record<string, { bg: string; border: string; glyph: string }> = {
  Severe: { bg: '#DC2626', border: '#991B1B', glyph: '#FFFFFF' },
  Moderate: { bg: '#D97706', border: '#92400E', glyph: '#FFFFFF' },
  Minor: { bg: '#2563EB', border: '#1E40AF', glyph: '#FFFFFF' },
  Intact: { bg: '#16A34A', border: '#166534', glyph: '#FFFFFF' },
};

function DetectionMarkerItem({
  detection,
  isSelected,
  onSelect,
}: {
  detection: GeoreferencedDetection;
  isSelected: boolean;
  onSelect: (det: GeoreferencedDetection | null) => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const colors = SEVERITY_PIN_COLORS[detection.damageSeverity] ?? SEVERITY_PIN_COLORS.Minor;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: detection.latitude, lng: detection.longitude }}
        title={`${detection.objectClass}: ${detection.label}`}
        onClick={() => onSelect(detection)}
        zIndex={isSelected ? 50 : 10}
      >
        <Pin
          background={colors.bg}
          borderColor={colors.border}
          glyphColor={colors.glyph}
          scale={isSelected ? 1.2 : 0.95}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={290} onCloseClick={() => onSelect(null)}>
          <div className="p-1 text-slate-900">
            <p className="text-xs font-semibold text-blue-700 uppercase tracking-wider">
              {detection.objectClass} · {detection.damageSeverity}
            </p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{detection.label}</p>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{detection.note}</p>
            <div className="mt-2 pt-2 border-t border-slate-200 space-y-1 text-[11px] font-mono tabular-nums text-slate-700">
              <div>
                NavIC: {detection.latitude.toFixed(5)}°N, {detection.longitude.toFixed(5)}°E
              </div>
              <div>
                MPE: ±{detection.mpeMeters.toFixed(1)} m · Conf: {(detection.confidence * 100).toFixed(0)}%
              </div>
              <div>Sensor: {detection.sourceSensor}</div>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function FacilityMarkerItem({ facility }: { facility: FacilityNode }) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [open, setOpen] = useState(false);

  const isTarget = facility.kind === 'Affected Sector';
  const bg = isTarget ? '#0F172A' : '#1D4ED8';
  const border = isTarget ? '#020617' : '#1E3A8A';

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: facility.latitude, lng: facility.longitude }}
        title={facility.name}
        onClick={() => setOpen(true)}
        zIndex={20}
      >
        <div
          className="px-2 py-1 rounded text-[11px] font-semibold text-white shadow-sm border whitespace-nowrap"
          style={{ backgroundColor: bg, borderColor: border }}
        >
          {facility.kind === 'Staging Depot'
            ? 'Staging'
            : facility.kind === 'Medical Center'
              ? 'Medical'
              : 'Target'}
        </div>
      </AdvancedMarker>
      {open && marker && (
        <InfoWindow anchor={marker} maxWidth={240} onCloseClick={() => setOpen(false)}>
          <div className="p-1">
            <p className="text-xs font-semibold text-blue-700">{facility.kind}</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">{facility.name}</p>
            <p className="text-xs text-slate-600 mt-1">Status: {facility.status}</p>
            <p className="text-[11px] font-mono tabular-nums text-slate-500 mt-1">
              {facility.latitude.toFixed(5)}°N, {facility.longitude.toFixed(5)}°E
            </p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

interface GmpOverlay {
  setMap: (map: unknown | null) => void;
}

interface GmpPolyline extends GmpOverlay {
  setOptions: (opts: Record<string, unknown>) => void;
}

function VectorOverlays({
  uavFlightPath,
  affectedZones,
  showFlightPath,
  showFloodZones,
  showGeofence,
}: {
  uavFlightPath: Array<{ lat: number; lng: number }>;
  affectedZones: AffectedZonePolygon[];
  showFlightPath: boolean;
  showFloodZones: boolean;
  showGeofence: boolean;
}) {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');

  useEffect(() => {
    if (!map || !mapsLib) return;

    const overlays: GmpOverlay[] = [];

    if (showGeofence) {
      const geofencePoly = new mapsLib.Polygon({
        paths: [
          { lat: ADYAR_GEOFENCE.maxLat, lng: ADYAR_GEOFENCE.minLng },
          { lat: ADYAR_GEOFENCE.maxLat, lng: ADYAR_GEOFENCE.maxLng },
          { lat: ADYAR_GEOFENCE.minLat, lng: ADYAR_GEOFENCE.maxLng },
          { lat: ADYAR_GEOFENCE.minLat, lng: ADYAR_GEOFENCE.minLng },
        ],
        strokeColor: '#1D4ED8',
        strokeOpacity: 0.85,
        strokeWeight: 2,
        fillColor: '#3B82F6',
        fillOpacity: 0.04,
        map,
      });
      overlays.push(geofencePoly);
    }

    if (showFloodZones) {
      affectedZones.forEach((zone) => {
        const polygon = new mapsLib.Polygon({
          paths: zone.coordinates,
          strokeColor: zone.severity === 'Severe' ? '#DC2626' : '#D97706',
          strokeOpacity: 0.9,
          strokeWeight: 2,
          fillColor: zone.severity === 'Severe' ? '#EF4444' : '#F59E0B',
          fillOpacity: 0.22,
          map,
        });
        overlays.push(polygon);
      });
    }

    if (showFlightPath && uavFlightPath.length > 1) {
      const flightLine = new mapsLib.Polyline({
        path: uavFlightPath,
        geodesic: true,
        strokeColor: '#1D4ED8',
        strokeOpacity: 0.9,
        strokeWeight: 3,
        map,
      });
      overlays.push(flightLine);
    }

    return () => {
      overlays.forEach((ov) => ov.setMap(null));
    };
  }, [map, mapsLib, uavFlightPath, affectedZones, showFlightPath, showFloodZones, showGeofence]);

  return null;
}

function RouteCorridorLayer({
  origin,
  destination,
  computeTrigger,
  onRouteResult,
}: {
  origin: FacilityNode | null;
  destination: FacilityNode | null;
  computeTrigger: number;
  onRouteResult: (summary: { distanceKm: string; durationMin: string; error: string | null } | null) => void;
}) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<GmpPolyline[]>([]);

  useEffect(() => {
    if (!map || !routesLib || !origin || !destination || computeTrigger === 0) return;

    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    const request = {
      origin: { lat: origin.latitude, lng: origin.longitude },
      destination: { lat: destination.latitude, lng: destination.longitude },
      travelMode: 'DRIVING',
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    };

    let cancelled = false;

    (routesLib.Route as unknown as {
      computeRoutes: (req: typeof request) => Promise<{
        routes?: Array<{
          distanceMeters?: number;
          durationMillis?: number;
          viewport?: unknown;
          createPolylines: () => GmpPolyline[];
        }>;
      }>;
    })
      .computeRoutes(request)
      .then((res) => {
        if (cancelled) return;
        const primaryRoute = res.routes?.[0];
        if (!primaryRoute) {
          onRouteResult({ distanceKm: '—', durationMin: '—', error: 'No navigable road route found.' });
          return;
        }

        const lines = primaryRoute.createPolylines();
        lines.forEach((line) => {
          line.setOptions({
            strokeColor: '#0F766E',
            strokeWeight: 5,
            strokeOpacity: 0.9,
          });
          line.setMap(map);
        });
        polylinesRef.current = lines;

        if (primaryRoute.viewport) {
          (map as unknown as { fitBounds: (b: unknown) => void }).fitBounds(primaryRoute.viewport);
        }

        const km = ((primaryRoute.distanceMeters ?? 0) / 1000).toFixed(2);
        const mins = Math.max(1, Math.round((primaryRoute.durationMillis ?? 0) / 60000));
        onRouteResult({ distanceKm: `${km} km`, durationMin: `${mins} min`, error: null });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('OVER_QUERY_LIMIT') || msg.includes('429')) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onRouteResult({
          distanceKm: '—',
          durationMin: '—',
          error: 'Unable to compute route corridor. Check network or road connectivity.',
        });
      });

    return () => {
      cancelled = true;
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, [map, routesLib, origin, destination, computeTrigger, onRouteResult]);

  return null;
}

function MapViewportController({ center, zoom }: { center: { lat: number; lng: number }; zoom: number }) {
  const map = useMap();

  useEffect(() => {
    if (map) {
      map.panTo(center);
      map.setZoom(zoom);
    }
  }, [map, center, zoom]);

  return null;
}

function MapStatusGuard({ children }: { children: React.ReactNode }) {
  const status = useApiLoadingStatus();

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="h-[600px] flex flex-col items-center justify-center bg-slate-50 border border-slate-200 rounded-md p-6 text-center">
        <MapPin className="w-8 h-8 text-slate-400 mb-3" aria-hidden="true" />
        <p className="text-sm font-semibold text-slate-900">Google Maps Location Map could not initialize</p>
        <p className="text-xs text-slate-600 mt-1 max-w-md">
          Please verify that Google Maps Platform is enabled and API quota is available.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}

export function GeospatialMapWorkspace({
  scenarios,
  activeScenarioId,
  onSelectScenario,
  customDetections,
}: GeospatialMapWorkspaceProps) {
  const activeScenario = useMemo(
    () => scenarios.find((s) => s.id === activeScenarioId) ?? scenarios[0],
    [scenarios, activeScenarioId]
  );

  const [classFilter, setClassFilter] = useState<'All' | ObjectClass>('All');
  const [showFlightPath, setShowFlightPath] = useState(true);
  const [showFloodZones, setShowFloodZones] = useState(true);
  const [showFacilities, setShowFacilities] = useState(true);
  const [showGeofence, setShowGeofence] = useState(true);
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'hybrid'>('hybrid');
  const [selectedDetection, setSelectedDetection] = useState<GeoreferencedDetection | null>(null);

  // Adyar Geofence Verifier State
  const [probeLat, setProbeLat] = useState('13.011');
  const [probeLng, setProbeLng] = useState('80.241');
  const [verifiedProbe, setVerifiedProbe] = useState<{
    lat: number;
    lng: number;
    inside: boolean;
    message: string;
  }>({
    lat: 13.011,
    lng: 80.241,
    inside: true,
    message: 'Verified: 13.0110°N, 80.2410°E is inside the Adyar River Corridor Location Map geofence.',
  });

  const handleVerifyCoordinate = (latVal?: number, lngVal?: number) => {
    const lat = latVal ?? parseFloat(probeLat);
    const lng = lngVal ?? parseFloat(probeLng);
    const inside = isInsideAdyarGeofence(lat, lng);
    setVerifiedProbe({
      lat,
      lng,
      inside,
      message: inside
        ? `Verified: ${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E is inside the Adyar River Corridor Location Map geofence.`
        : `Blocked (${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E): Outside Adyar Corridor (12.980°–13.025°N, 80.170°–80.265°E).`,
    });
  };

  const originFacilities = useMemo(
    () => activeScenario.facilities.filter((f) => f.kind === 'Staging Depot' || f.kind === 'Medical Center'),
    [activeScenario]
  );
  const targetFacilities = useMemo(
    () => activeScenario.facilities.filter((f) => f.kind === 'Affected Sector'),
    [activeScenario]
  );

  const [selectedOriginId, setSelectedOriginId] = useState<string>(originFacilities[0]?.id ?? '');
  const [selectedTargetId, setSelectedTargetId] = useState<string>(targetFacilities[0]?.id ?? '');
  const [routeTrigger, setRouteTrigger] = useState(0);
  const [routeSummary, setRouteSummary] = useState<{
    distanceKm: string;
    durationMin: string;
    error: string | null;
  } | null>(null);

  useEffect(() => {
    setSelectedOriginId(originFacilities[0]?.id ?? '');
    setSelectedTargetId(targetFacilities[0]?.id ?? '');
    setRouteTrigger(0);
    setRouteSummary(null);
    setSelectedDetection(null);
  }, [activeScenario.id, originFacilities, targetFacilities]);

  const allDetections = useMemo(
    () => [...activeScenario.detections, ...customDetections],
    [activeScenario.detections, customDetections]
  );

  const filteredDetections = useMemo(
    () =>
      classFilter === 'All'
        ? allDetections
        : allDetections.filter((d) => d.objectClass === classFilter),
    [allDetections, classFilter]
  );

  const originNode = originFacilities.find((f) => f.id === selectedOriginId) ?? null;
  const targetNode = targetFacilities.find((f) => f.id === selectedTargetId) ?? null;

  const handleRouteResult = useCallback(
    (summary: { distanceKm: string; durationMin: string; error: string | null } | null) => {
      setRouteSummary(summary);
    },
    []
  );

  const handleExportGeoJSON = () => {
    const fc = buildGeoJSON(filteredDetections, activeScenario.title);
    triggerFileDownload(JSON.stringify(fc, null, 2), `${activeScenario.id}_NavIC_LocationMap.geojson`, 'application/geo+json');
  };

  const handleExportCSV = () => {
    const csv = buildCSV(filteredDetections);
    triggerFileDownload(csv, `${activeScenario.id}_NavIC_LocationMap.csv`, 'text/csv;charset=utf-8;');
  };

  const mapCenter = verifiedProbe.inside && verifiedProbe.lat !== 13.011
    ? { lat: verifiedProbe.lat, lng: verifiedProbe.lng }
    : activeScenario.center;

  return (
    <section id="map-workspace" className="bg-slate-50/70 border-b border-slate-200 py-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-2">
              03. Live Google Maps Location Map · ISRO NavIC (IRNSS)
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Adyar Corridor Location Map, Geofence &amp; Relief Routing
            </h2>
            <p className="mt-2 text-base text-slate-600">
              Interactive Google Maps Location Map displaying ISRO NavIC georeferenced detections, Adyar River flood
              extents, geofence validation, and live Routes API access corridors.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {scenarios.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSelectScenario(sc.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  sc.id === activeScenario.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {sc.title}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          {/* Workspace Control Bar */}
          <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-white">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">{activeScenario.regionLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{activeScenario.sensorSummary}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-blue-700 font-medium">
                {filteredDetections.length} NavIC records
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMapTypeId((prev) => (prev === 'hybrid' ? 'roadmap' : 'hybrid'))}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Location Map: {mapTypeId === 'hybrid' ? 'Satellite + Labels' : 'Road Vector'}
              </button>
              <button
                type="button"
                onClick={handleExportGeoJSON}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white hover:bg-slate-50 border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>Export GeoJSON</span>
              </button>
              <button
                type="button"
                onClick={handleExportCSV}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white hover:bg-slate-50 border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Inspector Column */}
            <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 p-5 flex flex-col gap-5 bg-white">
              {/* Layer Visibility */}
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Location Map Layers</span>
                </div>
                <div className="space-y-1.5 text-sm">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-slate-700">Adyar Corridor Geofence</span>
                    <input
                      type="checkbox"
                      checked={showGeofence}
                      onChange={(e) => setShowGeofence(e.target.checked)}
                      className="accent-blue-700 w-4 h-4 cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-slate-700">Inundation &amp; Damage Zones</span>
                    <input
                      type="checkbox"
                      checked={showFloodZones}
                      onChange={(e) => setShowFloodZones(e.target.checked)}
                      className="accent-blue-700 w-4 h-4 cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-slate-700">UAV Survey Flight Corridor</span>
                    <input
                      type="checkbox"
                      checked={showFlightPath}
                      onChange={(e) => setShowFlightPath(e.target.checked)}
                      className="accent-blue-700 w-4 h-4 cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-slate-700">Staging, Medical &amp; Targets</span>
                    <input
                      type="checkbox"
                      checked={showFacilities}
                      onChange={(e) => setShowFacilities(e.target.checked)}
                      className="accent-blue-700 w-4 h-4 cursor-pointer"
                    />
                  </label>
                </div>
              </div>

              {/* Adyar Geofence Coordinate Validator */}
              <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                    <span>Geofence Check</span>
                  </div>
                  <span
                    className={`text-[11px] font-mono font-semibold ${
                      verifiedProbe.inside ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {verifiedProbe.inside ? 'INSIDE BOUNDS' : 'OUTSIDE · BLOCKED'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-2">
                  <input
                    type="number"
                    step="0.001"
                    value={probeLat}
                    onChange={(e) => setProbeLat(e.target.value)}
                    aria-label="Test Latitude"
                    className="text-xs font-mono tabular-nums border border-slate-200 rounded-md px-2.5 py-1.5 text-slate-900"
                  />
                  <input
                    type="number"
                    step="0.001"
                    value={probeLng}
                    onChange={(e) => setProbeLng(e.target.value)}
                    aria-label="Test Longitude"
                    className="text-xs font-mono tabular-nums border border-slate-200 rounded-md px-2.5 py-1.5 text-slate-900"
                  />
                </div>

                <div className="flex gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => handleVerifyCoordinate()}
                    className="flex-1 px-2.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                  >
                    Verify on Map
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProbeLat('12.924');
                      setProbeLng('80.127');
                      handleVerifyCoordinate(12.924, 80.127);
                    }}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                  >
                    Test Outside
                  </button>
                </div>

                <p
                  className={`text-[11px] p-2 rounded border leading-snug ${
                    verifiedProbe.inside
                      ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                      : 'bg-red-50 border-red-200 text-red-900'
                  }`}
                >
                  {verifiedProbe.message}
                </p>
              </div>

              {/* Object Class Filter */}
              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Filter Detected Classes
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(['All', 'Person', 'Vehicle', 'Building', 'Road'] as const).map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => setClassFilter(cls)}
                      className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        classFilter === cls
                          ? 'bg-blue-700 text-white border-blue-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
              </div>

              {/* Google Maps Routes API Relief Corridor Calculator */}
              <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                  <Navigation className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                  <span>Relief Route Access (Routes API)</span>
                </div>

                <div className="space-y-2.5">
                  <select
                    aria-label="Origin Hub"
                    value={selectedOriginId}
                    onChange={(e) => setSelectedOriginId(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-md px-2.5 py-2 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    {originFacilities.map((f) => (
                      <option key={f.id} value={f.id}>
                        Origin: {f.name}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Target Priority Sector"
                    value={selectedTargetId}
                    onChange={(e) => setSelectedTargetId(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-md px-2.5 py-2 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    {targetFacilities.map((f) => (
                      <option key={f.id} value={f.id}>
                        Target: {f.name}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRouteTrigger((c) => c + 1)}
                      className="flex-1 px-3 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Compute Access Route
                    </button>
                    {routeTrigger > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setRouteTrigger(0);
                          setRouteSummary(null);
                        }}
                        aria-label="Clear route"
                        className="p-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {routeSummary && (
                    <div className="p-2.5 rounded-md bg-slate-50 border border-slate-200 text-xs">
                      {routeSummary.error ? (
                        <p className="text-red-700">{routeSummary.error}</p>
                      ) : (
                        <div className="flex items-center justify-between font-mono tabular-nums">
                          <span className="text-slate-600">
                            Dist: <strong className="text-slate-900">{routeSummary.distanceKm}</strong>
                          </span>
                          <span className="text-slate-600">
                            ETA: <strong className="text-emerald-700">{routeSummary.durationMin}</strong>
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Compact Detection List */}
              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  NavIC Detections (Click to Inspect)
                </p>
                <div className="max-h-40 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-md">
                  {filteredDetections.map((det) => (
                    <button
                      key={det.id}
                      type="button"
                      onClick={() => setSelectedDetection(det)}
                      className={`w-full text-left px-3 py-2 text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        selectedDetection?.id === det.id ? 'bg-blue-50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">{det.label}</p>
                        <p className="text-slate-500 truncate">
                          {det.objectClass} · {det.damageSeverity} · ±{det.mpeMeters.toFixed(1)} m
                        </p>
                      </div>
                      <span className="font-mono tabular-nums text-[11px] text-slate-500 shrink-0">
                        {(det.confidence * 100).toFixed(0)}%
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Interactive Google Maps Location Map */}
            <div className="lg:col-span-8 relative">
              {!MAPS_API_KEY ? (
                <div className="h-[640px] flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
                  <MapPin className="w-8 h-8 text-slate-400 mb-3" aria-hidden="true" />
                  <p className="text-sm font-semibold text-slate-900">Google Maps API Key Not Configured</p>
                  <p className="text-xs text-slate-600 mt-1 max-w-md">
                    Configure VITE_GOOGLE_MAPS_API_KEY to activate the interactive Google Maps Location Map.
                  </p>
                </div>
              ) : (
                <APIProvider apiKey={MAPS_API_KEY} language="en" region="IN" libraries={['marker', 'routes', 'maps']}>
                  <MapStatusGuard>
                    <div className="h-[640px] w-full">
                      <GoogleMap
                        mapId="DEMO_MAP_ID"
                        defaultCenter={activeScenario.center}
                        defaultZoom={activeScenario.zoom}
                        mapTypeId={mapTypeId}
                        gestureHandling="greedy"
                        streetViewControl={false}
                        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                        style={{ width: '100%', height: '100%' }}
                      >
                        <MapViewportController center={mapCenter} zoom={activeScenario.zoom} />

                        <VectorOverlays
                          uavFlightPath={activeScenario.uavFlightPath}
                          affectedZones={activeScenario.affectedZones}
                          showFlightPath={showFlightPath}
                          showFloodZones={showFloodZones}
                          showGeofence={showGeofence}
                        />

                        <RouteCorridorLayer
                          origin={originNode}
                          destination={targetNode}
                          computeTrigger={routeTrigger}
                          onRouteResult={handleRouteResult}
                        />

                        {verifiedProbe.inside && (
                          <AdvancedMarker
                            position={{ lat: verifiedProbe.lat, lng: verifiedProbe.lng }}
                            title="Verified Location Map Coordinate"
                            zIndex={35}
                          >
                            <Pin background="#1D4ED8" borderColor="#1E3A8A" glyphColor="#FFFFFF" scale={0.9} />
                          </AdvancedMarker>
                        )}

                        {showFacilities &&
                          activeScenario.facilities.map((fac) => (
                            <FacilityMarkerItem key={fac.id} facility={fac} />
                          ))}

                        {filteredDetections.map((det) => (
                          <DetectionMarkerItem
                            key={det.id}
                            detection={det}
                            isSelected={selectedDetection?.id === det.id}
                            onSelect={setSelectedDetection}
                          />
                        ))}
                      </GoogleMap>
                    </div>
                  </MapStatusGuard>
                </APIProvider>
              )}

              {/* Location Map Legend Strip */}
              <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-red-600 inline-block" aria-hidden="true" />
                    <span>Critical Rescue</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-amber-600 inline-block" aria-hidden="true" />
                    <span>Moderate Hazard</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-blue-700 inline-block" aria-hidden="true" />
                    <span>Adyar Geofence &amp; UAV Path</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-teal-700 inline-block" aria-hidden="true" />
                    <span>Computed Relief Route</span>
                  </span>
                </div>
                <span className="font-mono text-[11px] text-slate-500">ISRO NavIC L1/L5/S · Location Map</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
