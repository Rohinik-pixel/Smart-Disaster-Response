import { useCallback, useEffect, useMemo, useState } from 'react';
import { TopNav } from './components/TopNav';
import { HeroSection } from './components/HeroSection';
import { ProblemAndGlossary } from './components/ProblemAndGlossary';
import { SolutionPipeline } from './components/SolutionPipeline';
import { GeospatialMapWorkspace } from './components/GeospatialMapWorkspace';
import { AIToolsWorkspace } from './components/AIToolsWorkspace';
import { ResultsAndDeliverables } from './components/ResultsAndDeliverables';
import { DISASTER_SCENARIOS } from './data/disasterScenarios';
import type { GeoreferencedDetection } from './types/disaster';

export default function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [activeScenarioId, setActiveScenarioId] = useState(DISASTER_SCENARIOS[0].id);
  const [customDetectionsByScenario, setCustomDetectionsByScenario] = useState<
    Record<string, GeoreferencedDetection[]>
  >({});

  useEffect(() => {
    const handleQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  const activeScenario = useMemo(
    () => DISASTER_SCENARIOS.find((s) => s.id === activeScenarioId) ?? DISASTER_SCENARIOS[0],
    [activeScenarioId]
  );

  const customDetections = customDetectionsByScenario[activeScenarioId] ?? [];

  const handleAddDetectionsToMap = useCallback(
    (newDetections: GeoreferencedDetection[]) => {
      setCustomDetectionsByScenario((prev) => ({
        ...prev,
        [activeScenarioId]: [...(prev[activeScenarioId] ?? []), ...newDetections],
      }));
      const mapEl = document.getElementById('map-workspace');
      if (mapEl) {
        mapEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [activeScenarioId]
  );

  const missionSummaryContext = useMemo(() => {
    const combined = [...activeScenario.detections, ...customDetections];
    return combined
      .map(
        (d) =>
          `${d.objectClass} "${d.label}" (${d.damageSeverity}, conf ${(d.confidence * 100).toFixed(0)}%, ${d.latitude.toFixed(4)}, ${d.longitude.toFixed(4)}, MPE ${d.mpeMeters}m): ${d.note}`
      )
      .join(' | ');
  }, [activeScenario, customDetections]);

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <TopNav />

      <main className="flex-1">
        <HeroSection />
        <ProblemAndGlossary />
        <SolutionPipeline />
        <GeospatialMapWorkspace
          scenarios={DISASTER_SCENARIOS}
          activeScenarioId={activeScenarioId}
          onSelectScenario={setActiveScenarioId}
          customDetections={customDetections}
        />
        <AIToolsWorkspace
          activeScenarioTitle={activeScenario.title}
          existingDetectionsCount={activeScenario.detections.length + customDetections.length}
          missionSummaryContext={missionSummaryContext}
          onAddDetectionsToMap={handleAddDetectionsToMap}
        />
        <ResultsAndDeliverables />
      </main>

      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>AegisGeo · PromptWars × TechSpark Disaster Assessment &amp; Emergency Response Solution</p>
          <div className="flex items-center gap-6">
            <a href="#problem" className="hover:text-slate-900 transition-colors">
              Problem Brief
            </a>
            <a href="#pipeline" className="hover:text-slate-900 transition-colors">
              Methodology
            </a>
            <a href="#map-workspace" className="hover:text-slate-900 transition-colors">
              Google Maps Console
            </a>
            <a href="#ai-tools" className="hover:text-slate-900 transition-colors">
              AI Tools
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
