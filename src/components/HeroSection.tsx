import { useState } from 'react';
import { ArrowRight, Compass } from 'lucide-react';

export function HeroSection() {
  const [imgFailed, setImgFailed] = useState(false);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="top" className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 pt-12 pb-14 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-sm font-medium text-blue-700 tracking-tight mb-4">
                PromptWars × TechSpark · ISRO Disaster Management Support Alignment
              </p>

              <h1
                className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-slate-900 leading-[1.12] mb-6"
                style={{ textWrap: 'balance' }}
              >
                Agentic AI for Disaster Assessment &amp; Emergency Response Planning
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                An integrated geospatial decision-support platform fusing Earth Observation satellite imagery,
                low-altitude UAV video, photogrammetric georeferencing, Google Maps routing, and coordinated
                AI agents to transform aerial feeds into explainable field deployment plans.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollTo('ai-tools')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  <span>Run AI Vision &amp; Agent Suite</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollTo('map-workspace')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  <Compass className="w-4 h-4 text-slate-600" aria-hidden="true" />
                  <span>Explore Google Maps Console</span>
                </button>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
              <span>Multimodal EO + SAR + UAV</span>
              <span aria-hidden="true">·</span>
              <span>Direct Ray-Ground Georeferencing</span>
              <span aria-hidden="true">·</span>
              <span>GeoJSON &amp; CSV Interoperability</span>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <div className="relative flex-1 min-h-[300px] lg:min-h-[380px] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/hero_aerial_survey_1796104937753.jpg"
                  alt="Industrial survey UAV quadcopter flying over a coastal river valley and road bridge corridor"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-50 text-slate-500">
                  <Compass className="w-10 h-10 text-slate-400 mb-3" aria-hidden="true" />
                  <p className="text-sm font-medium text-slate-700">Aerial UAV Survey Corridor</p>
                  <p className="text-xs text-slate-500 mt-1">Multimodal optical and SAR reconnaissance frame</p>
                </div>
              )}
            </div>
            <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
              <span>Tactical UAV Corridor Reconnaissance · Coastal Watershed &amp; Bridge Span</span>
              <span className="font-mono tabular-nums">120 m AGL · GNSS Sync</span>
            </div>
          </div>
        </div>

        {/* Full-width 4-column benchmark strip */}
        <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="border border-slate-200 rounded-md p-4 bg-slate-50/60">
            <p className="text-xs font-medium text-slate-500">Georeferencing Target</p>
            <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
              &le; 10.0 <span className="text-xs font-normal text-slate-500">m MPE</span>
            </p>
            <p className="mt-1 text-xs text-slate-600">Mean Positional Error threshold</p>
          </div>

          <div className="border border-slate-200 rounded-md p-4 bg-slate-50/60">
            <p className="text-xs font-medium text-slate-500">Edge Inference Pipeline</p>
            <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
              24.8 <span className="text-xs font-normal text-slate-500">FPS</span>
            </p>
            <p className="mt-1 text-xs text-slate-600">Embedded GPU TensorRT FP16 target</p>
          </div>

          <div className="border border-slate-200 rounded-md p-4 bg-slate-50/60">
            <p className="text-xs font-medium text-slate-500">Multisource Inputs</p>
            <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
              4 <span className="text-xs font-normal text-slate-500">modalities</span>
            </p>
            <p className="mt-1 text-xs text-slate-600">UAV RGB · EO · SAR · Hyperspectral</p>
          </div>

          <div className="border border-slate-200 rounded-md p-4 bg-slate-50/60">
            <p className="text-xs font-medium text-slate-500">Agentic Architecture</p>
            <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
              5 <span className="text-xs font-normal text-slate-500">agents</span>
            </p>
            <p className="mt-1 text-xs text-slate-600">Vision · Damage · Spatial · Priority · Plan</p>
          </div>
        </div>
      </div>
    </section>
  );
}
