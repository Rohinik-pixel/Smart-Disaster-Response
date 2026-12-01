import { useMemo, useState } from 'react';
import { CheckCircle2, Crosshair } from 'lucide-react';
import { computeGeoreferencedPoint } from '../data/disasterScenarios';

interface PipelineStep {
  step: number;
  title: string;
  subtitle: string;
  description: string;
  inputs: string;
  outputs: string;
}

const PIPELINE_STEPS: PipelineStep[] = [
  {
    step: 1,
    title: '01. Multimodal Data Ingestion',
    subtitle: 'EO · SAR · UAV · Road Graph',
    description:
      'Synchronizes pre/post-event satellite imagery (optical & C-band SAR), low-altitude UAV RGB video frames, GNSS flight telemetry, road network topology, census population grids, and hospital/depot locations.',
    inputs: 'Cartosat/EOS-04 passes, UAV MP4 + SRT telemetry, OpenStreetMap/GIS vectors',
    outputs: 'Time-aligned multimodal spatial workspace',
  },
  {
    step: 2,
    title: '02. Edge Object & Damage Detection',
    subtitle: 'Computer Vision · Deep Learning',
    description:
      'Runs quantized object detection and segmentation models on embedded GPU hardware to identify persons, stranded vehicles, inundated structures, and washed-out bridges with severity scoring.',
    inputs: '1080p/4K UAV video frames, multi-temporal SAR backscatter deltas',
    outputs: 'Bounding boxes [x, y, w, h], class labels, confidence, damage tier',
  },
  {
    step: 3,
    title: '03. Photogrammetric Georeferencing',
    subtitle: 'GNSS · Attitude · Camera Intrinsics',
    description:
      'Projects 2D pixel bounding-box centers onto the Earth surface via ray-ground intersection using UAV GNSS coordinates, gimbal yaw/pitch/roll angles, focal length, and sensor dimensions.',
    inputs: 'GNSS (lat, lng, alt), Euler angles, intrinsic matrix K [fx, fy, cx, cy]',
    outputs: 'Real-world ground coordinates (lat, lng) with MPE <= 10 m',
  },
  {
    step: 4,
    title: '04. Geospatial Access & Topological Reasoning',
    subtitle: 'Road Network · Facilities · Detours',
    description:
      'Intersects detected flood polygons and collapsed bridge spans against road segments to flag blocked routes and compute navigable paths from staging depots to affected neighborhoods.',
    inputs: 'Georeferenced damage points, Google Maps Routes API, facility coordinates',
    outputs: 'Accessible relief corridors, travel ETAs, and cut-off zone flags',
  },
  {
    step: 5,
    title: '05. Multi-Agent AI Coordination',
    subtitle: '5 Specialized Reasoning Agents',
    description:
      'Orchestrates Image Interpretation, Damage Analysis, Spatial Reasoning, Prioritization, and Emergency Response Planning agents to cross-verify evidence before proposing actions.',
    inputs: 'Vision detections, GIS access constraints, live resource inventory',
    outputs: 'Structured inter-agent reasoning dossier',
  },
  {
    step: 6,
    title: '06. Explainable Resource Recommendations',
    subtitle: 'Priority Ranking · Unit Allocation',
    description:
      'Ranks priority zones (P1–P3) using population exposure, structural severity, and isolation index, generating human-verifiable recommendations on where to deploy boats, medical teams, and supplies.',
    inputs: 'Priority weights, available rescue units, staging depot proximity',
    outputs: 'Explainable dispatch table with rationale and verification checklist',
  },
  {
    step: 7,
    title: '07. Annotated Media & GIS Exports',
    subtitle: 'Annotated Video · Map · GeoJSON / CSV',
    description:
      'Renders bounding-box annotated UAV playback synchronized with an interactive Google Maps console, and exports all georeferenced records in standard GeoJSON and CSV schemas.',
    inputs: 'Verified detection records & timestamps',
    outputs: 'Annotated video stream, interactive map layers, .geojson & .csv files',
  },
];

export function SolutionPipeline() {
  const [activeStep, setActiveStep] = useState(3);

  // Interactive Photogrammetric Georeferencing Calculator State
  const [altitudeM, setAltitudeM] = useState(120);
  const [pitchDeg, setPitchDeg] = useState(-55);
  const [yawDeg, setYawDeg] = useState(42);
  const [focalLengthMm, setFocalLengthMm] = useState(24);
  const [pixelX, setPixelX] = useState(2420);
  const [pixelY, setPixelY] = useState(1340);

  const geoResult = useMemo(
    () =>
      computeGeoreferencedPoint({
        uavLat: 13.010,
        uavLng: 80.232,
        altitudeM,
        pitchDeg,
        yawDeg,
        focalLengthMm,
        sensorWidthMm: 36,
        imageWidthPx: 4000,
        imageHeightPx: 3000,
        pixelX,
        pixelY,
      }),
    [altitudeM, pitchDeg, yawDeg, focalLengthMm, pixelX, pixelY]
  );

  const selectedStep = PIPELINE_STEPS.find((s) => s.step === activeStep) ?? PIPELINE_STEPS[0];

  return (
    <section id="pipeline" className="bg-white border-b border-slate-200 py-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-2">
            02. Seven-Step Solution Architecture
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            End-to-End Methodology: From Raw Pixels to Deployment Decisions
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Every stage of the pipeline is engineered to connect multimodal sensing with deterministic photogrammetry
            and explainable multi-agent reasoning.
          </p>
        </div>

        {/* Interactive 7-Step Architectural Stepper */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14">
          <div className="lg:col-span-5 space-y-2" role="tablist" aria-label="Solution Pipeline Steps">
            {PIPELINE_STEPS.map((item) => {
              const isSelected = item.step === activeStep;
              return (
                <button
                  key={item.step}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveStep(item.step)}
                  className={`w-full text-left px-4 py-3 rounded-md border transition-colors cursor-pointer flex items-center justify-between gap-4 ${
                    isSelected
                      ? 'bg-blue-50/70 border-blue-700 text-slate-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{item.title}</p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{item.subtitle}</p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                    0{item.step}/07
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 bg-slate-50/70 border border-slate-200 rounded-lg p-6 lg:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <span className="text-xs font-mono text-blue-700">STAGE 0{selectedStep.step} SPECIFICATION</span>
                  <h3 className="text-xl font-bold text-slate-900 mt-1">{selectedStep.title}</h3>
                </div>
                <span className="text-xs font-medium text-slate-600">{selectedStep.subtitle}</span>
              </div>

              <p className="mt-5 text-base text-slate-700 leading-relaxed">{selectedStep.description}</p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-md p-4">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Stage Inputs</p>
                  <p className="mt-1.5 text-sm text-slate-800 leading-relaxed">{selectedStep.inputs}</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-md p-4">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Stage Outputs</p>
                  <p className="mt-1.5 text-sm text-slate-800 leading-relaxed">{selectedStep.outputs}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
              <span>Pipeline Mode: Modular Edge-to-Cloud Inference</span>
              <span className="font-mono">Output Schema: GeoJSON / JSON-LD</span>
            </div>
          </div>
        </div>

        {/* Interactive Camera-to-Ground Georeferencing Calculator */}
        <div className="border border-slate-200 rounded-lg bg-white p-6 lg:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-1">
                <Crosshair className="w-4 h-4" aria-hidden="true" />
                <span>Interactive ISRO NavIC Photogrammetric Georeferencing Lab</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                Pixel-to-Ground Coordinate Projection &amp; MPE Estimator
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Adjust UAV altitude, camera orientation, focal length, and detected bounding-box center to project
                ISRO NavIC coordinates onto the Location Map and validate against the &le; 10 m MPE requirement.
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs text-slate-500">UAV Reference (ISRO NavIC L1/L5/S)</p>
              <p className="text-sm font-mono tabular-nums font-semibold text-slate-900">
                13.010000&deg; N, 80.232000&deg; E
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-start">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                  <label htmlFor="geo-alt">UAV Altitude (AGL)</label>
                  <span className="font-mono tabular-nums text-slate-900">{altitudeM} m</span>
                </div>
                <input
                  id="geo-alt"
                  type="range"
                  min={40}
                  max={300}
                  step={5}
                  value={altitudeM}
                  onChange={(e) => setAltitudeM(Number(e.target.value))}
                  className="w-full accent-blue-700 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                  <label htmlFor="geo-pitch">Gimbal Pitch (&minus;90&deg; Nadir)</label>
                  <span className="font-mono tabular-nums text-slate-900">{pitchDeg}&deg;</span>
                </div>
                <input
                  id="geo-pitch"
                  type="range"
                  min={-90}
                  max={-30}
                  step={1}
                  value={pitchDeg}
                  onChange={(e) => setPitchDeg(Number(e.target.value))}
                  className="w-full accent-blue-700 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                  <label htmlFor="geo-yaw">Airframe Heading (Yaw)</label>
                  <span className="font-mono tabular-nums text-slate-900">{yawDeg}&deg;</span>
                </div>
                <input
                  id="geo-yaw"
                  type="range"
                  min={0}
                  max={359}
                  step={1}
                  value={yawDeg}
                  onChange={(e) => setYawDeg(Number(e.target.value))}
                  className="w-full accent-blue-700 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                  <label htmlFor="geo-focal">Camera Focal Length</label>
                  <span className="font-mono tabular-nums text-slate-900">{focalLengthMm} mm</span>
                </div>
                <input
                  id="geo-focal"
                  type="range"
                  min={16}
                  max={50}
                  step={1}
                  value={focalLengthMm}
                  onChange={(e) => setFocalLengthMm(Number(e.target.value))}
                  className="w-full accent-blue-700 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                  <label htmlFor="geo-px">Detection BBox Center X (4000 px)</label>
                  <span className="font-mono tabular-nums text-slate-900">{pixelX} px</span>
                </div>
                <input
                  id="geo-px"
                  type="range"
                  min={200}
                  max={3800}
                  step={20}
                  value={pixelX}
                  onChange={(e) => setPixelX(Number(e.target.value))}
                  className="w-full accent-blue-700 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1.5">
                  <label htmlFor="geo-py">Detection BBox Center Y (3000 px)</label>
                  <span className="font-mono tabular-nums text-slate-900">{pixelY} px</span>
                </div>
                <input
                  id="geo-py"
                  type="range"
                  min={200}
                  max={2800}
                  step={20}
                  value={pixelY}
                  onChange={(e) => setPixelY(Number(e.target.value))}
                  className="w-full accent-blue-700 cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-md p-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Projected Ground Solution
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                    geoResult.withinTenMeterTarget ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{geoResult.withinTenMeterTarget ? 'Within <= 10 m Target' : 'Exceeds 10 m Target'}</span>
                </span>
              </div>

              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-600">Estimated Latitude</dt>
                  <dd className="font-mono tabular-nums font-semibold text-slate-900">
                    {geoResult.estimatedLat.toFixed(6)}&deg; N
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Estimated Longitude</dt>
                  <dd className="font-mono tabular-nums font-semibold text-slate-900">
                    {geoResult.estimatedLng.toFixed(6)}&deg; E
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Ground Slant Offset</dt>
                  <dd className="font-mono tabular-nums text-slate-900">{geoResult.groundDistanceM} m</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Ground Sample Distance (GSD)</dt>
                  <dd className="font-mono tabular-nums text-slate-900">{geoResult.gsdCmPerPx} cm/px</dd>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200">
                  <dt className="font-medium text-slate-800">Estimated Mean Positional Error</dt>
                  <dd
                    className={`font-mono tabular-nums font-bold ${
                      geoResult.withinTenMeterTarget ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {geoResult.estimatedMpeMeters} m
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
