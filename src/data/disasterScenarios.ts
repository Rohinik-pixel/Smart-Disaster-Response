import type { DisasterScenario, GlossaryTerm } from '../types/disaster';

export const ADYAR_GEOFENCE = {
  minLat: 12.980,
  maxLat: 13.025,
  minLng: 80.170,
  maxLng: 80.265,
  regionName: 'Adyar River Flood Corridor, South Chennai (Manapakkam, Saidapet, Kotturpuram, Adyar Estuary)',
};

export function isInsideAdyarGeofence(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= ADYAR_GEOFENCE.minLat &&
    lat <= ADYAR_GEOFENCE.maxLat &&
    lng >= ADYAR_GEOFENCE.minLng &&
    lng <= ADYAR_GEOFENCE.maxLng
  );
}

export const DISASTER_SCENARIOS: DisasterScenario[] = [
  {
    id: 'flash_flood_breach',
    title: '1. Adyar Flash Flood & Breach',
    regionLabel: 'Adyar River Corridor, South Chennai',
    sensorSummary: 'ISRO RISAT SAR + UAV Optical · NavIC L1/L5/S (7 SVs)',
    center: { lat: 13.0105, lng: 80.2285 },
    zoom: 14,
    uavFlightPath: [
      { lat: 13.0165, lng: 80.1845 },
      { lat: 13.0142, lng: 80.2055 },
      { lat: 13.0115, lng: 80.2245 },
      { lat: 13.0088, lng: 80.2425 },
      { lat: 13.0055, lng: 80.2580 },
    ],
    affectedZones: [
      {
        id: 'zone-adyar-1',
        name: 'Kotturpuram – Saidapet Inundation Belt',
        severity: 'Severe',
        waterDepthM: 1.85,
        estimatedPopulation: 2450,
        coordinates: [
          { lat: 13.0155, lng: 80.2140 },
          { lat: 13.0148, lng: 80.2465 },
          { lat: 13.0042, lng: 80.2475 },
          { lat: 13.0048, lng: 80.2135 },
        ],
      },
      {
        id: 'zone-adyar-2',
        name: 'Manapakkam Riverfront Seepage Pocket',
        severity: 'Moderate',
        waterDepthM: 1.05,
        estimatedPopulation: 890,
        coordinates: [
          { lat: 13.0182, lng: 80.1780 },
          { lat: 13.0176, lng: 80.1975 },
          { lat: 13.0085, lng: 80.1982 },
          { lat: 13.0092, lng: 80.1785 },
        ],
      },
    ],
    facilities: [
      {
        id: 'fac-staging-1',
        name: 'Guindy Relief Staging Hub (Anna Salai)',
        kind: 'Staging Depot',
        latitude: 13.0067,
        longitude: 80.2102,
        status: 'Operational',
      },
      {
        id: 'fac-med-1',
        name: 'Guindy Trauma & Triage Center',
        kind: 'Medical Center',
        latitude: 13.0112,
        longitude: 80.2118,
        status: 'Operational',
      },
      {
        id: 'fac-target-1',
        name: 'Kotturpuram Housing Board Extraction',
        kind: 'Affected Sector',
        latitude: 13.0114,
        longitude: 80.2412,
        status: 'Priority Target',
      },
      {
        id: 'fac-target-2',
        name: 'Saidapet North Bank Approach',
        kind: 'Affected Sector',
        latitude: 13.0168,
        longitude: 80.2238,
        status: 'Priority Target',
      },
    ],
    detections: [
      {
        id: 'DET-01',
        objectClass: 'Person',
        label: 'Rooftop Civilians (4) · Kotturpuram',
        damageSeverity: 'Severe',
        confidence: 0.96,
        bboxPx: [148, 92, 74, 58],
        latitude: 13.0114,
        longitude: 80.2412,
        mpeMeters: 3.4,
        sourceSensor: 'UAV RGB',
        timestamp: '2026-11-30T08:14:12Z',
        note: 'Dispatch SDRF Boat #02 via Gandhi Mandapam elevated flyover (ETA 9 min).',
      },
      {
        id: 'DET-02',
        objectClass: 'Person',
        label: 'Trapped Elderly Group (2) · Saidapet',
        damageSeverity: 'Severe',
        confidence: 0.94,
        bboxPx: [275, 128, 68, 54],
        latitude: 13.0168,
        longitude: 80.2238,
        mpeMeters: 3.6,
        sourceSensor: 'UAV RGB',
        timestamp: '2026-11-30T08:14:29Z',
        note: 'Deploy NDRF Swift-Water Team #01 via Little Mount elevated loop (ETA 11 min).',
      },
      {
        id: 'DET-03',
        objectClass: 'Building',
        label: 'Bund Breach Seepage · Manapakkam',
        damageSeverity: 'Moderate',
        confidence: 0.92,
        bboxPx: [62, 146, 102, 64],
        latitude: 13.0145,
        longitude: 80.1842,
        mpeMeters: 3.8,
        sourceSensor: 'RISAT SAR',
        timestamp: '2026-11-30T08:15:08Z',
        note: 'Reinforce Manapakkam bund with sandbags & dewatering pumps via Mount-Poonamallee Rd.',
      },
      {
        id: 'DET-04',
        objectClass: 'Vehicle',
        label: 'Stalled Relief Van · Adyar Estuary',
        damageSeverity: 'Moderate',
        confidence: 0.90,
        bboxPx: [398, 162, 92, 54],
        latitude: 13.0064,
        longitude: 80.2546,
        mpeMeters: 3.6,
        sourceSensor: 'UAV RGB',
        timestamp: '2026-11-30T08:15:32Z',
        note: 'Divert traffic onto Sardar Patel Rd and tow stalled van from low causeway.',
      },
    ],
  },
  {
    id: 'cyclone_michaung_surge',
    title: '2. Cyclone Surge & Bridge Washout',
    regionLabel: 'Adyar Estuary – Kotturpuram Corridor',
    sensorSummary: 'Cartosat-3 EO + RISAT SAR · NavIC L1/L5/S',
    center: { lat: 13.0072, lng: 80.2445 },
    zoom: 14,
    uavFlightPath: [
      { lat: 13.0125, lng: 80.2280 },
      { lat: 13.0095, lng: 80.2395 },
      { lat: 13.0062, lng: 80.2510 },
      { lat: 13.0038, lng: 80.2605 },
    ],
    affectedZones: [
      {
        id: 'zone-surge-1',
        name: 'Adyar Estuary Tidal Backwater Zone',
        severity: 'Severe',
        waterDepthM: 2.2,
        estimatedPopulation: 1640,
        coordinates: [
          { lat: 13.0130, lng: 80.2450 },
          { lat: 13.0122, lng: 80.2625 },
          { lat: 13.0010, lng: 80.2620 },
          { lat: 13.0018, lng: 80.2445 },
        ],
      },
    ],
    facilities: [
      {
        id: 'fac-staging-2',
        name: 'Besant Nagar 4th Ave Staging Base',
        kind: 'Staging Depot',
        latitude: 12.9998,
        longitude: 80.2612,
        status: 'Operational',
      },
      {
        id: 'fac-med-2',
        name: 'Adyar Coastal Medical Post',
        kind: 'Medical Center',
        latitude: 13.0015,
        longitude: 80.2515,
        status: 'Operational',
      },
      {
        id: 'fac-target-3',
        name: 'Estuary Jetty Priority Extraction',
        kind: 'Affected Sector',
        latitude: 13.0068,
        longitude: 80.2598,
        status: 'Priority Target',
      },
    ],
    detections: [
      {
        id: 'DET-11',
        objectClass: 'Person',
        label: 'Stranded Workers on Jetty (3)',
        damageSeverity: 'Severe',
        confidence: 0.95,
        bboxPx: [410, 102, 76, 56],
        latitude: 13.0068,
        longitude: 80.2598,
        mpeMeters: 3.5,
        sourceSensor: 'UAV RGB',
        timestamp: '2026-11-30T09:05:19Z',
        note: 'Extract 3 workers from estuary jetty via shallow-draft Coastal SDRF Craft #01.',
      },
      {
        id: 'DET-12',
        objectClass: 'Building',
        label: 'Roof Sheet & Surge Damage · Canal Colony',
        damageSeverity: 'Severe',
        confidence: 0.93,
        bboxPx: [230, 118, 96, 62],
        latitude: 13.0102,
        longitude: 80.2428,
        mpeMeters: 3.7,
        sourceSensor: 'ISRO EO',
        timestamp: '2026-11-30T09:05:37Z',
        note: 'Transfer 18 residents to Kotturpuram Relief School shelter via Anna Salai.',
      },
      {
        id: 'DET-13',
        objectClass: 'Road',
        label: 'Fallen Tree & Debris · Sardar Patel Rd',
        damageSeverity: 'Moderate',
        confidence: 0.91,
        bboxPx: [115, 165, 110, 52],
        latitude: 13.0072,
        longitude: 80.2335,
        mpeMeters: 3.9,
        sourceSensor: 'UAV RGB',
        timestamp: '2026-11-30T09:06:10Z',
        note: 'Clear fallen tree blocking ambulance corridor near IIT Madras gate.',
      },
      {
        id: 'DET-14',
        objectClass: 'Vehicle',
        label: 'Submerged Utility Van · Saidapet East',
        damageSeverity: 'Moderate',
        confidence: 0.89,
        bboxPx: [315, 188, 84, 50],
        latitude: 13.0138,
        longitude: 80.2282,
        mpeMeters: 3.8,
        sourceSensor: 'UAV RGB',
        timestamp: '2026-11-30T09:06:42Z',
        note: 'Isolate flooded feeder line and recover utility vehicle via Little Mount overpass.',
      },
    ],
  },
  {
    id: 'saidapet_hospital_cutoff',
    title: '3. Saidapet Waterlogging & Clinic Cut-off',
    regionLabel: 'Saidapet – Manapakkam Sector, South Chennai',
    sensorSummary: 'Tactical UAV 30mm + ISRO NavIC L1/L5/S',
    center: { lat: 13.0145, lng: 80.2065 },
    zoom: 14,
    uavFlightPath: [
      { lat: 13.0160, lng: 80.1815 },
      { lat: 13.0155, lng: 80.1985 },
      { lat: 13.0168, lng: 80.2195 },
      { lat: 13.0125, lng: 80.2345 },
    ],
    affectedZones: [
      {
        id: 'zone-saidapet-1',
        name: 'Saidapet Market & West Health Post Pocket',
        severity: 'Severe',
        waterDepthM: 1.4,
        estimatedPopulation: 1920,
        coordinates: [
          { lat: 13.0205, lng: 80.2110 },
          { lat: 13.0202, lng: 80.2285 },
          { lat: 13.0115, lng: 80.2280 },
          { lat: 13.0118, lng: 80.2105 },
        ],
      },
    ],
    facilities: [
      {
        id: 'fac-med-3',
        name: 'Guindy Trauma Center (Elevated Access)',
        kind: 'Medical Center',
        latitude: 13.0088,
        longitude: 80.2112,
        status: 'Operational',
      },
      {
        id: 'fac-staging-3',
        name: 'Porur Link Staging Yard',
        kind: 'Staging Depot',
        latitude: 13.0218,
        longitude: 80.1765,
        status: 'Operational',
      },
      {
        id: 'fac-target-4',
        name: 'Saidapet West Health Post',
        kind: 'Affected Sector',
        latitude: 13.0172,
        longitude: 80.2196,
        status: 'Priority Target',
      },
    ],
    detections: [
      {
        id: 'DET-21',
        objectClass: 'Building',
        label: 'Clinic Ground Ward Flooded · Saidapet',
        damageSeverity: 'Severe',
        confidence: 0.97,
        bboxPx: [215, 98, 114, 68],
        latitude: 13.0172,
        longitude: 80.2196,
        mpeMeters: 3.3,
        sourceSensor: 'UAV RGB',
        timestamp: '2026-11-30T10:02:14Z',
        note: 'Evacuate 6 ground-ward patients via high-clearance 108 ICU Ambulance on Anna Salai.',
      },
      {
        id: 'DET-22',
        objectClass: 'Person',
        label: 'Commuters Stranded on Median (3)',
        damageSeverity: 'Severe',
        confidence: 0.94,
        bboxPx: [102, 148, 66, 56],
        latitude: 13.0148,
        longitude: 80.1865,
        mpeMeters: 3.5,
        sourceSensor: 'UAV RGB',
        timestamp: '2026-11-30T10:02:48Z',
        note: 'Rescue 3 commuters from flooded median near Manapakkam bridge.',
      },
      {
        id: 'DET-23',
        objectClass: 'Vehicle',
        label: 'Stalled School Mini-Bus · Saidapet Market',
        damageSeverity: 'Moderate',
        confidence: 0.92,
        bboxPx: [355, 142, 92, 56],
        latitude: 13.0156,
        longitude: 80.2225,
        mpeMeters: 3.6,
        sourceSensor: 'UAV RGB',
        timestamp: '2026-11-30T10:03:19Z',
        note: 'Assist passengers to dry elevated station and clear lane.',
      },
      {
        id: 'DET-24',
        objectClass: 'Road',
        label: 'Stormwater Drain Overflow · Kotturpuram West',
        damageSeverity: 'Moderate',
        confidence: 0.90,
        bboxPx: [445, 196, 108, 52],
        latitude: 13.0124,
        longitude: 80.2348,
        mpeMeters: 3.7,
        sourceSensor: 'ISRO EO',
        timestamp: '2026-11-30T10:03:55Z',
        note: 'Deploy super-sucker dewatering pump to reopen hospital feeder lane.',
      },
    ],
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Agentic AI',
    category: 'AI & Edge',
    definition: 'An AI architecture in which specialized autonomous agents (vision, damage, spatial, priority, planning) collaborate to complete multi-step analysis and support human decisions.',
  },
  {
    term: 'ISRO NavIC (IRNSS)',
    category: 'Geospatial',
    definition: 'India’s regional satellite navigation constellation (L1/L5/S bands across 7 satellites) delivering resilient positioning directly onto the interactive Location Map.',
  },
  {
    term: 'Georeferencing',
    category: 'Geospatial',
    definition: 'Mathematical transformation connecting image pixel coordinates or detected bounding boxes to real-world geographic coordinates (latitude, longitude, altitude).',
  },
  {
    term: 'Mean Positional Error (MPE)',
    category: 'Geospatial',
    definition: 'The average Euclidean ground distance in meters between estimated target coordinates and verified ground-truth locations. Target benchmark: <= 10.0 m.',
  },
  {
    term: 'Camera Intrinsic Parameters',
    category: 'Geospatial',
    definition: 'Internal optical calibration metrics—focal length (fx, fy), principal point (cx, cy), and lens distortion—required to project image rays onto ground terrain.',
  },
  {
    term: 'Camera Orientation',
    category: 'Geospatial',
    definition: 'The 3D attitude angles (yaw, pitch, roll) of the UAV airframe and stabilized gimbal indicating where the optical axis points.',
  },
  {
    term: 'SAR (Synthetic Aperture Radar)',
    category: 'Sensing',
    definition: 'Active microwave radar imagery (e.g., ISRO RISAT / EOS-04) capable of mapping floodwater extent through dense cloud cover and at night.',
  },
  {
    term: 'Hyperspectral Imagery',
    category: 'Sensing',
    definition: 'Remote sensing captured across dozens of narrow contiguous spectral bands to distinguish surface materials, water turbidity, and crop or structural stress.',
  },
  {
    term: 'Multimodal & Multisource Data',
    category: 'Sensing',
    definition: 'Fusing distinct data types (RGB video, SAR backscatter, vector road graphs, census grids) from heterogeneous orbital, aerial, and Location Map sources.',
  },
  {
    term: 'Multi-Temporal Change Detection',
    category: 'Sensing',
    definition: 'Comparing pre-disaster baseline imagery against post-event acquisitions to isolate newly inundated zones and collapsed structures.',
  },
  {
    term: 'Spatial Reasoning',
    category: 'Operations',
    definition: 'Evaluating topological relationships such as flooded road intersections, bridge cutoffs, hospital proximity, and navigable staging routes on the Location Map.',
  },
  {
    term: 'Embedded GPU / Edge Computing',
    category: 'AI & Edge',
    definition: 'Compact onboard compute modules (e.g., NVIDIA Jetson Orin) running quantized TensorRT inference directly near the UAV sensor.',
  },
  {
    term: 'GeoJSON / CSV Export',
    category: 'Operations',
    definition: 'Interoperable open-standard geospatial and tabular formats storing object class, bounding box, NavIC coordinates, and UTC timestamps.',
  },
  {
    term: 'Bounding Box',
    category: 'AI & Edge',
    definition: 'Axis-aligned rectangular region [x, y, width, height] localizing each detected person, vehicle, building, or damaged structure in a frame.',
  },
];

export const MPE_BENCHMARK_DATA = [
  { profile: 'UAV 60 m AGL (NavIC L1/L5/S)', mpeMeters: 2.8, target: 10.0, gsdCm: '1.6 cm/px' },
  { profile: 'UAV 120 m AGL (NavIC + IMU)', mpeMeters: 3.6, target: 10.0, gsdCm: '3.2 cm/px' },
  { profile: 'UAV 250 m Oblique Corridor', mpeMeters: 8.4, target: 10.0, gsdCm: '6.8 cm/px' },
  { profile: 'ISRO EOS-04 SAR + Cartosat Fusion', mpeMeters: 9.2, target: 10.0, gsdCm: '100 cm/px' },
];

export const SAMPLE_VISION_FRAMES = [
  {
    id: 'frame-uav-flood',
    title: 'UAV Oblique Pass · Adyar Riverside Flood',
    sensor: 'UAV 28mm RGB · 80 m AGL · NavIC',
    src: '/src/assets/images/uav_flood_assessment_1796104938830.jpg',
    context: 'Low-altitude UAV pass over inundated residential lane in Kotturpuram-Saidapet corridor with stranded vehicles and submerged ground-floor structures.',
    baseLat: 13.0114,
    baseLng: 80.2412,
  },
  {
    id: 'frame-sar-delta',
    title: 'Earth Observation Pass · Adyar Estuary Basin',
    sensor: 'Cartosat EO + RISAT SAR · Nadir',
    src: '/src/assets/images/sar_satellite_pass_1796104937119.jpg',
    context: 'High-resolution orbital observation showing dark floodwater inundation pockets adjacent to urban grid and highway bypass corridors.',
    baseLat: 13.0085,
    baseLng: 80.2465,
  },
  {
    id: 'frame-bridge-washout',
    title: 'UAV Inspection · Bridge Approach Washout',
    sensor: 'UAV 35mm RGB · 85 m AGL · NavIC',
    src: '/src/assets/images/bridge_damage_uav_1796104940216.jpg',
    context: 'Tactical bridge inspection showing collapsed concrete span, scoured riverbank, and halted freight truck on approach road.',
    baseLat: 13.0145,
    baseLng: 80.2238,
  },
];

export interface PhotogrammetryInput {
  uavLat: number;
  uavLng: number;
  altitudeM: number;
  pitchDeg: number;
  yawDeg: number;
  focalLengthMm: number;
  sensorWidthMm: number;
  imageWidthPx: number;
  imageHeightPx: number;
  pixelX: number;
  pixelY: number;
}

export interface PhotogrammetryOutput {
  estimatedLat: number;
  estimatedLng: number;
  groundDistanceM: number;
  gsdCmPerPx: number;
  estimatedMpeMeters: number;
  withinTenMeterTarget: boolean;
  insideAdyarCorridor: boolean;
}

export function computeGeoreferencedPoint(input: PhotogrammetryInput): PhotogrammetryOutput {
  const cx = input.imageWidthPx / 2;
  const cy = input.imageHeightPx / 2;
  const pixelSizeMm = input.sensorWidthMm / input.imageWidthPx;
  const focalPx = input.focalLengthMm / pixelSizeMm;

  const dxCam = (input.pixelX - cx) / focalPx;
  const dyCam = (cy - input.pixelY) / focalPx;

  const tiltFromNadirRad = ((90 + input.pitchDeg) * Math.PI) / 180;
  const effectiveTilt = Math.max(0, Math.min((72 * Math.PI) / 180, tiltFromNadirRad));

  const forwardAngle = effectiveTilt + Math.atan(dyCam);
  const clampedForward = Math.min((78 * Math.PI) / 180, Math.max((-45 * Math.PI) / 180, forwardAngle));

  const forwardOffsetM = input.altitudeM * Math.tan(clampedForward);
  const slantRangeM = Math.sqrt(input.altitudeM * input.altitudeM + forwardOffsetM * forwardOffsetM);
  const lateralOffsetM = slantRangeM * dxCam;

  const yawRad = (input.yawDeg * Math.PI) / 180;
  const northOffsetM = forwardOffsetM * Math.cos(yawRad) - lateralOffsetM * Math.sin(yawRad);
  const eastOffsetM = forwardOffsetM * Math.sin(yawRad) + lateralOffsetM * Math.cos(yawRad);

  const metersPerDegLat = 111320;
  const metersPerDegLng = 111320 * Math.cos((input.uavLat * Math.PI) / 180);

  const estimatedLat = input.uavLat + northOffsetM / metersPerDegLat;
  const estimatedLng = input.uavLng + eastOffsetM / metersPerDegLng;
  const groundDistanceM = Math.sqrt(northOffsetM * northOffsetM + eastOffsetM * eastOffsetM);

  const gsdCmPerPx = ((input.altitudeM * pixelSizeMm) / input.focalLengthMm) * 100;

  const attitudeErrRad = (0.5 * Math.PI) / 180;
  const angularErrM = slantRangeM * attitudeErrRad / Math.max(0.25, Math.cos(clampedForward));
  const estimatedMpeMeters = Number(Math.sqrt(1.8 * 1.8 + angularErrM * angularErrM).toFixed(2));

  const latRounded = Number(estimatedLat.toFixed(6));
  const lngRounded = Number(estimatedLng.toFixed(6));

  return {
    estimatedLat: latRounded,
    estimatedLng: lngRounded,
    groundDistanceM: Number(groundDistanceM.toFixed(1)),
    gsdCmPerPx: Number(gsdCmPerPx.toFixed(2)),
    estimatedMpeMeters,
    withinTenMeterTarget: estimatedMpeMeters <= 10.0,
    insideAdyarCorridor: isInsideAdyarGeofence(latRounded, lngRounded),
  };
}
