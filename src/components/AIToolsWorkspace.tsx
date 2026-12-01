import { useState } from 'react';
import { Bot, Cpu, Eye, MessageSquare, Send, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { SAMPLE_VISION_FRAMES } from '../data/disasterScenarios';
import type {
  AgenticPlanResponse,
  GeoreferencedDetection,
  ObjectClass,
  DamageSeverity,
  VisionAssessResponse,
} from '../types/disaster';

type ActiveToolTab = 'vision' | 'agents' | 'analyst';

interface AIToolsWorkspaceProps {
  activeScenarioTitle: string;
  existingDetectionsCount: number;
  missionSummaryContext: string;
  onAddDetectionsToMap: (newDetections: GeoreferencedDetection[]) => void;
}

function normalizeObjectClass(raw: string): ObjectClass {
  const lower = raw.toLowerCase();
  if (lower.includes('person') || lower.includes('people') || lower.includes('human')) return 'Person';
  if (lower.includes('vehicle') || lower.includes('car') || lower.includes('truck')) return 'Vehicle';
  if (lower.includes('bridge')) return 'Bridge';
  if (lower.includes('road') || lower.includes('highway')) return 'Road';
  if (lower.includes('flood') || lower.includes('water')) return 'FloodedArea';
  return 'Building';
}

function normalizeSeverity(raw: string): DamageSeverity {
  const lower = raw.toLowerCase();
  if (lower.includes('severe') || lower.includes('critical') || lower.includes('collapsed')) return 'Severe';
  if (lower.includes('moderate') || lower.includes('partial')) return 'Moderate';
  if (lower.includes('minor')) return 'Minor';
  return 'Intact';
}

export function AIToolsWorkspace({
  activeScenarioTitle,
  existingDetectionsCount,
  missionSummaryContext,
  onAddDetectionsToMap,
}: AIToolsWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<ActiveToolTab>('vision');

  // --- Tool 1: AI Vision State ---
  const [selectedFrameId, setSelectedFrameId] = useState(SAMPLE_VISION_FRAMES[0].id);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [uploadedBase64, setUploadedBase64] = useState<string | null>(null);
  const [uploadedMime, setUploadedMime] = useState<string>('image/jpeg');
  const [visionLoading, setVisionLoading] = useState(false);
  const [visionError, setVisionError] = useState<string | null>(null);
  const [visionResult, setVisionResult] = useState<VisionAssessResponse | null>(null);
  const [pushedToMapNotice, setPushedToMapNotice] = useState(false);

  const selectedFrame =
    SAMPLE_VISION_FRAMES.find((f) => f.id === selectedFrameId) ?? SAMPLE_VISION_FRAMES[0];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVisionResult(null);
    setVisionError(null);
    setPushedToMapNotice(false);
    setUploadedMime(file.type || 'image/jpeg');

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      setUploadedPreviewUrl(dataUrl);
      const commaIdx = dataUrl.indexOf(',');
      setUploadedBase64(commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleRunVisionAssess = async () => {
    setVisionLoading(true);
    setVisionError(null);
    setPushedToMapNotice(false);

    try {
      let base64Payload = uploadedBase64;
      let mimePayload = uploadedMime;

      if (!base64Payload) {
        const imgResp = await fetch(selectedFrame.src);
        const blob = await imgResp.blob();
        mimePayload = blob.type || 'image/jpeg';
        base64Payload = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => {
            const url = String(r.result);
            const idx = url.indexOf(',');
            resolve(idx >= 0 ? url.slice(idx + 1) : url);
          };
          r.onerror = () => reject(new Error('Failed to encode sample frame.'));
          r.readAsDataURL(blob);
        });
      }

      const response = await fetch('/api/ai/vision-assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64Payload,
          mimeType: mimePayload,
          scenarioContext: uploadedBase64
            ? 'Operator-uploaded aerial/satellite assessment image.'
            : selectedFrame.context,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Vision assessment request failed.');
      }
      setVisionResult(data as VisionAssessResponse);
    } catch (err) {
      setVisionError(err instanceof Error ? err.message : 'Unable to analyze imagery.');
    } finally {
      setVisionLoading(false);
    }
  };

  const handlePushDetectionsToMap = () => {
    if (!visionResult?.detections?.length) return;
    const baseLat = selectedFrame.baseLat;
    const baseLng = selectedFrame.baseLng;

    const mapped: GeoreferencedDetection[] = visionResult.detections.map((det, idx) => {
      const [ymin = 300, xmin = 300, ymax = 500, xmax = 500] = det.bbox;
      const cxNorm = (xmin + xmax) / 2000 - 0.25;
      const cyNorm = (ymin + ymax) / 2000 - 0.25;
      return {
        id: `ai-det-${Date.now()}-${idx}`,
        objectClass: normalizeObjectClass(det.objectClass),
        label: det.label,
        damageSeverity: normalizeSeverity(det.damageSeverity),
        confidence: Math.min(0.99, Math.max(0.5, det.confidence)),
        bboxPx: [xmin, ymin, Math.max(20, xmax - xmin), Math.max(20, ymax - ymin)],
        latitude: Number((baseLat - cyNorm * 0.0045).toFixed(6)),
        longitude: Number((baseLng + cxNorm * 0.0055).toFixed(6)),
        mpeMeters: Number((3.5 + idx * 0.4).toFixed(1)),
        sourceSensor: 'AI Vision',
        timestamp: new Date().toISOString(),
        note: det.assessmentNote,
      };
    });

    onAddDetectionsToMap(mapped);
    setPushedToMapNotice(true);
  };

  // --- Tool 2: 5-Agent Coordination Engine State ---
  const [disasterType, setDisasterType] = useState('Adyar River Flash Flood & Cyclone Surge');
  const [affectedAreaName, setAffectedAreaName] = useState('Adyar River Corridor (Manapakkam – Saidapet – Kotturpuram)');
  const [cloudCoverPct, setCloudCoverPct] = useState(74);
  const [floodDepthMeters, setFloodDepthMeters] = useState(1.85);
  const [blockedCorridors, setBlockedCorridors] = useState(
    'Saidapet Bridge approach submerged; Manapakkam subway flooded; Gandhi Mandapam flyover dry'
  );
  const [availableTeams, setAvailableTeams] = useState(
    'SDRF Boat #02, NDRF Swift-Water #01, PWD Dewatering #04, 108 ICU Ambulance #01'
  );
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentError, setAgentError] = useState<string | null>(null);
  const [agentPlan, setAgentPlan] = useState<AgenticPlanResponse | null>(null);

  const handleRunAgenticPlan = async () => {
    setAgentLoading(true);
    setAgentError(null);
    try {
      const response = await fetch('/api/ai/agentic-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          disasterType,
          affectedAreaName,
          cloudCoverPct,
          floodDepthMeters,
          blockedCorridors,
          availableTeams,
          detectionsSummary: missionSummaryContext,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Agentic planning failed.');
      }
      setAgentPlan(data as AgenticPlanResponse);
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : 'Unable to execute agent coordination.');
    } finally {
      setAgentLoading(false);
    }
  };

  // --- Tool 3: Geospatial Decision Analyst Chat State ---
  const [analystQuestion, setAnalystQuestion] = useState('');
  const [analystLoading, setAnalystLoading] = useState(false);
  const [analystError, setAnalystError] = useState<string | null>(null);
  const [analystMessages, setAnalystMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: 'Ready to assist with situational analysis. Ask about georeferenced detections, road blockages, sensor selection under cloud cover, or priority team assignments.',
    },
  ]);

  const handleSendAnalystQuestion = async (promptOverride?: string) => {
    const q = (promptOverride ?? analystQuestion).trim();
    if (!q) return;

    setAnalystMessages((prev) => [...prev, { role: 'user', text: q }]);
    if (!promptOverride) setAnalystQuestion('');
    setAnalystLoading(true);
    setAnalystError(null);

    try {
      const response = await fetch('/api/ai/analyst-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          missionContext: `${activeScenarioTitle} (${existingDetectionsCount} records). ${missionSummaryContext}`,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Analyst query failed.');
      }
      setAnalystMessages((prev) => [...prev, { role: 'assistant', text: data.answer }]);
    } catch (err) {
      setAnalystError(err instanceof Error ? err.message : 'Failed to reach AI analyst.');
    } finally {
      setAnalystLoading(false);
    }
  };

  const activeImageSrc = uploadedPreviewUrl ?? selectedFrame.src;

  return (
    <section id="ai-tools" className="bg-white border-b border-slate-200 py-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-2">
              04. Integrated AI Tools Suite
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              AI Vision Detector, Multi-Agent Coordinator &amp; Decision Analyst
            </h2>
            <p className="mt-2 text-base text-slate-600">
              Run real multimodal inference on aerial/satellite frames, coordinate five specialized reasoning agents,
              and interrogate live mission telemetry.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md self-start" role="tablist" aria-label="AI Tools">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'vision'}
              onClick={() => setActiveTab('vision')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'vision' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>AI Vision Detector</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'agents'}
              onClick={() => setActiveTab('agents')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'agents' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Bot className="w-3.5 h-3.5" aria-hidden="true" />
              <span>5-Agent Coordinator</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'analyst'}
              onClick={() => setActiveTab('analyst')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'analyst' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Decision Analyst</span>
            </button>
          </div>
        </div>

        {/* TAB 1: AI VISION DETECTOR */}
        {activeTab === 'vision' && (
          <div className="border border-slate-200 rounded-lg bg-white overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-50/70">
              <div className="flex flex-wrap items-center gap-2">
                {SAMPLE_VISION_FRAMES.map((frame) => (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => {
                      setSelectedFrameId(frame.id);
                      setUploadedPreviewUrl(null);
                      setUploadedBase64(null);
                      setVisionResult(null);
                      setVisionError(null);
                      setPushedToMapNotice(false);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      !uploadedPreviewUrl && selectedFrameId === frame.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {frame.title}
                  </button>
                ))}

                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Upload Aerial Image</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <button
                type="button"
                disabled={visionLoading}
                onClick={handleRunVisionAssess}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{visionLoading ? 'Scanning Imagery...' : 'Run AI Vision Detection'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Image + SVG Bounding Box Overlay */}
              <div className="lg:col-span-7 p-6 border-b lg:border-b-0 lg:border-r border-slate-200">
                <div className="relative rounded-md overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/9]">
                  <img
                    src={activeImageSrc}
                    alt={uploadedPreviewUrl ? 'Uploaded disaster assessment image' : selectedFrame.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />

                  {visionResult?.detections && visionResult.detections.length > 0 && (
                    <svg
                      viewBox="0 0 1000 1000"
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      aria-label="Detected object bounding boxes"
                    >
                      {visionResult.detections.map((det, idx) => {
                        const [ymin = 0, xmin = 0, ymax = 100, xmax = 100] = det.bbox;
                        const w = Math.max(10, xmax - xmin);
                        const h = Math.max(10, ymax - ymin);
                        const sev = normalizeSeverity(det.damageSeverity);
                        const stroke =
                          sev === 'Severe'
                            ? '#DC2626'
                            : sev === 'Moderate'
                              ? '#D97706'
                              : '#16A34A';

                        return (
                          <g key={`${det.label}-${idx}`}>
                            <rect
                              x={xmin}
                              y={ymin}
                              width={w}
                              height={h}
                              fill={stroke}
                              fillOpacity={0.14}
                              stroke={stroke}
                              strokeWidth={4}
                            />
                            <rect
                              x={xmin}
                              y={Math.max(0, ymin - 34)}
                              width={Math.min(420, Math.max(150, det.label.length * 14))}
                              height={32}
                              fill={stroke}
                            />
                            <text
                              x={xmin + 8}
                              y={Math.max(22, ymin - 11)}
                              fill="#FFFFFF"
                              fontSize="20"
                              fontFamily="IBM Plex Mono, monospace"
                              fontWeight="600"
                            >
                              {det.objectClass}: {(det.confidence * 100).toFixed(0)}%
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>{uploadedPreviewUrl ? 'Custom Uploaded Frame' : selectedFrame.sensor}</span>
                  <span className="font-mono tabular-nums">
                    Ref Center: {selectedFrame.baseLat.toFixed(4)}&deg; N, {selectedFrame.baseLng.toFixed(4)}&deg; E
                  </span>
                </div>
              </div>

              {/* Structured Detection Results Panel */}
              <div className="lg:col-span-5 p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">AI Vision Assessment Output</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Structured detections with normalized bounding boxes and damage classification.
                  </p>

                  {visionError && (
                    <div className="mt-4 p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{visionError}</span>
                    </div>
                  )}

                  {!visionResult && !visionLoading && !visionError && (
                    <div className="mt-6 p-5 rounded-md bg-slate-50 border border-slate-200 text-sm text-slate-600">
                      Select a sample aerial/satellite pass or upload your own drone image, then click{' '}
                      <strong className="text-slate-900">Run AI Vision Detection</strong> to localize persons,
                      vehicles, buildings, and flood damage.
                    </div>
                  )}

                  {visionLoading && (
                    <div className="mt-6 space-y-3" aria-live="polite">
                      <div className="h-16 bg-slate-100 rounded-md animate-pulse" />
                      <div className="h-12 bg-slate-100 rounded-md animate-pulse" />
                      <div className="h-12 bg-slate-100 rounded-md animate-pulse" />
                    </div>
                  )}

                  {visionResult && (
                    <div className="mt-4 space-y-4">
                      <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 text-xs space-y-2">
                        <div className="flex items-center justify-between font-mono tabular-nums">
                          <span className="text-slate-600">
                            Inundation Est: <strong className="text-slate-900">{visionResult.inundationEstimatePct}%</strong>
                          </span>
                          <span className="font-semibold text-red-700">{visionResult.recommendedPriority}</span>
                        </div>
                        <p className="text-slate-700 leading-relaxed">{visionResult.sceneSummary}</p>
                      </div>

                      <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-md">
                        {visionResult.detections.map((det, idx) => (
                          <div key={`${det.label}-${idx}`} className="p-3 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-slate-900">{det.label}</span>
                              <span className="font-mono tabular-nums text-slate-600">
                                {det.damageSeverity} · {(det.confidence * 100).toFixed(0)}%
                              </span>
                            </div>
                            <p className="text-slate-600 mt-1">{det.assessmentNote}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {visionResult && (
                  <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handlePushDetectionsToMap}
                      className="px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Georeference &amp; Plot on Google Map
                    </button>
                    {pushedToMapNotice && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Added to Map &amp; GeoJSON</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: 5-AGENT COORDINATION ENGINE */}
        {activeTab === 'agents' && (
          <div className="border border-slate-200 rounded-lg bg-white p-6 lg:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Situation Input Form */}
              <div className="lg:col-span-4 space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Mission Parameters</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Configure telemetry &amp; available units for multi-agent synthesis.
                  </p>
                </div>

                <div>
                  <label htmlFor="agent-disaster" className="block text-xs font-medium text-slate-700 mb-1">
                    Disaster Event Type
                  </label>
                  <input
                    id="agent-disaster"
                    type="text"
                    value={disasterType}
                    onChange={(e) => setDisasterType(e.target.value)}
                    className="w-full text-sm border border-slate-200 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div>
                  <label htmlFor="agent-area" className="block text-xs font-medium text-slate-700 mb-1">
                    Target Corridor
                  </label>
                  <input
                    id="agent-area"
                    type="text"
                    value={affectedAreaName}
                    onChange={(e) => setAffectedAreaName(e.target.value)}
                    className="w-full text-sm border border-slate-200 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="agent-cloud" className="block text-xs font-medium text-slate-700 mb-1">
                      Cloud Cover (%)
                    </label>
                    <input
                      id="agent-cloud"
                      type="number"
                      min={0}
                      max={100}
                      value={cloudCoverPct}
                      onChange={(e) => setCloudCoverPct(Number(e.target.value))}
                      className="w-full text-sm font-mono tabular-nums border border-slate-200 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                  <div>
                    <label htmlFor="agent-depth" className="block text-xs font-medium text-slate-700 mb-1">
                      Peak Flood (m)
                    </label>
                    <input
                      id="agent-depth"
                      type="number"
                      step={0.1}
                      min={0}
                      max={10}
                      value={floodDepthMeters}
                      onChange={(e) => setFloodDepthMeters(Number(e.target.value))}
                      className="w-full text-sm font-mono tabular-nums border border-slate-200 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="agent-roads" className="block text-xs font-medium text-slate-700 mb-1">
                    Observed Road &amp; Bridge Constraints
                  </label>
                  <textarea
                    id="agent-roads"
                    rows={2}
                    value={blockedCorridors}
                    onChange={(e) => setBlockedCorridors(e.target.value)}
                    className="w-full text-sm border border-slate-200 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div>
                  <label htmlFor="agent-teams" className="block text-xs font-medium text-slate-700 mb-1">
                    Available Response Resources
                  </label>
                  <textarea
                    id="agent-teams"
                    rows={2}
                    value={availableTeams}
                    onChange={(e) => setAvailableTeams(e.target.value)}
                    className="w-full text-sm border border-slate-200 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <button
                  type="button"
                  disabled={agentLoading}
                  onClick={handleRunAgenticPlan}
                  className="w-full px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                >
                  {agentLoading ? 'Coordinating 5 AI Agents...' : 'Execute 5-Agent Assessment'}
                </button>
              </div>

              {/* Agentic Dossier Output */}
              <div className="lg:col-span-8">
                {agentError && (
                  <div className="p-4 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
                    {agentError}
                  </div>
                )}

                {!agentPlan && !agentLoading && !agentError && (
                  <div className="h-full min-h-[360px] flex flex-col items-center justify-center p-8 bg-slate-50 border border-slate-200 rounded-md text-center">
                    <Bot className="w-8 h-8 text-slate-400 mb-3" aria-hidden="true" />
                    <p className="text-sm font-semibold text-slate-900">
                      Multi-Agent Decision Support Ready
                    </p>
                    <p className="text-xs text-slate-600 mt-1 max-w-md">
                      Click Execute 5-Agent Assessment to synthesize Image Interpretation, Damage Analysis, Spatial
                      Reasoning, Prioritization, and Explainable Deployment Planning.
                    </p>
                  </div>
                )}

                {agentLoading && (
                  <div className="space-y-4">
                    <div className="h-24 bg-slate-100 rounded-md animate-pulse" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="h-32 bg-slate-100 rounded-md animate-pulse" />
                      <div className="h-32 bg-slate-100 rounded-md animate-pulse" />
                      <div className="h-32 bg-slate-100 rounded-md animate-pulse" />
                    </div>
                  </div>
                )}

                {agentPlan && (
                  <div className="space-y-6">
                    <div className="p-4 rounded-md bg-slate-50 border border-slate-200">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                          Coordinated Executive Brief
                        </span>
                        <span className="text-xs font-mono text-slate-600">{agentPlan.recommendedSensorMode}</span>
                      </div>
                      <p className="text-sm text-slate-800 leading-relaxed">{agentPlan.executiveBrief}</p>
                    </div>

                    {/* Agents 1, 2, 3 */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="border border-slate-200 rounded-md p-4">
                        <p className="text-xs font-semibold text-slate-500">Agent 1 · Image Interpretation</p>
                        <p className="text-xs text-slate-700 mt-2 leading-relaxed">
                          {agentPlan.agents.imageInterpretation.summary}
                        </p>
                        <ul className="mt-2.5 space-y-1 text-xs text-slate-600 list-disc pl-4">
                          {agentPlan.agents.imageInterpretation.keySignals.map((sig, i) => (
                            <li key={i}>{sig}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="border border-slate-200 rounded-md p-4">
                        <p className="text-xs font-semibold text-slate-500">Agent 2 · Damage Analysis</p>
                        <p className="text-xs text-slate-700 mt-2 leading-relaxed">
                          {agentPlan.agents.damageAnalysis.summary}
                        </p>
                        <ul className="mt-2.5 space-y-1 text-xs text-slate-600 list-disc pl-4">
                          {agentPlan.agents.damageAnalysis.criticalAssetsImpacted.map((asset, i) => (
                            <li key={i}>{asset}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="border border-slate-200 rounded-md p-4">
                        <p className="text-xs font-semibold text-slate-500">Agent 3 · Spatial Reasoning</p>
                        <p className="text-xs text-slate-700 mt-2 leading-relaxed">
                          {agentPlan.agents.spatialReasoning.summary}
                        </p>
                        <ul className="mt-2.5 space-y-1 text-xs text-slate-600 list-disc pl-4">
                          {agentPlan.agents.spatialReasoning.accessConstraints.map((con, i) => (
                            <li key={i}>{con}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Agent 4: Prioritization */}
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                        Agent 4 · Sector Prioritization Ranking
                      </h4>
                      <div className="border border-slate-200 rounded-md divide-y divide-slate-100">
                        {agentPlan.agents.prioritization.map((p, idx) => (
                          <div key={idx} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                            <div>
                              <span className="font-semibold text-slate-900">
                                {p.rank} · {p.sectorName}
                              </span>
                              <p className="text-slate-600 mt-0.5">{p.rationale}</p>
                            </div>
                            <span className="font-mono tabular-nums font-semibold text-red-700 shrink-0">
                              Risk Index {p.riskIndex}/100
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Agent 5: Explainable Response Planning */}
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                        Agent 5 · Explainable Resource Deployment Plan
                      </h4>
                      <div className="overflow-x-auto border border-slate-200 rounded-md">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                            <tr>
                              <th className="py-2.5 px-3 font-semibold">Resource Unit</th>
                              <th className="py-2.5 px-3 font-semibold">Target Sector</th>
                              <th className="py-2.5 px-3 font-semibold">Recommended Action &amp; Rationale</th>
                              <th className="py-2.5 px-3 font-semibold text-right">Window</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {agentPlan.agents.responsePlanning.map((row, idx) => (
                              <tr key={idx} className="hover:bg-slate-50/70">
                                <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">
                                  {row.unitAssigned}
                                </td>
                                <td className="py-2.5 px-3 text-slate-800">{row.targetLocation}</td>
                                <td className="py-2.5 px-3 text-slate-600">
                                  <p className="font-medium text-slate-900">{row.actionDirective}</p>
                                  <p className="mt-0.5">{row.explainableJustification}</p>
                                </td>
                                <td className="py-2.5 px-3 font-mono tabular-nums text-right text-slate-700 whitespace-nowrap">
                                  {row.estimatedWindow}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: GEOSPATIAL DECISION ANALYST */}
        {activeTab === 'analyst' && (
          <div className="border border-slate-200 rounded-lg bg-white p-6 lg:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-900">Geospatial Decision-Support Analyst</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Grounded in {activeScenarioTitle} ({existingDetectionsCount} georeferenced detections).
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  'Which detections indicate stranded people or vehicles with blocked access?',
                  'Summarize why SAR imagery is critical for this corridor.',
                  'Draft a 4-hour staging plan for medical triage units.',
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => handleSendAnalystQuestion(sample)}
                    className="px-2.5 py-1 text-xs text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded transition-colors cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 h-72 overflow-y-auto space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-md">
              {analystMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`max-w-3xl rounded-md px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'ml-auto bg-blue-700 text-white'
                      : 'bg-white border border-slate-200 text-slate-800'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              ))}
              {analystLoading && (
                <div className="max-w-md rounded-md px-4 py-3 text-xs bg-white border border-slate-200 text-slate-500">
                  Analyzing geospatial records...
                </div>
              )}
            </div>

            {analystError && (
              <p className="mt-2 text-xs text-red-700">{analystError}</p>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendAnalystQuestion();
              }}
              className="mt-4 flex items-center gap-3"
            >
              <input
                type="text"
                value={analystQuestion}
                onChange={(e) => setAnalystQuestion(e.target.value)}
                placeholder="Ask about georeferenced targets, road detours, or resource prioritization..."
                aria-label="Ask Geospatial Decision Analyst"
                className="flex-1 text-sm border border-slate-200 rounded-md px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
              <button
                type="submit"
                disabled={analystLoading || !analystQuestion.trim()}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Ask Analyst</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
