import { useMemo, useState } from 'react';
import { Search, Satellite, Layers, AlertTriangle, Radio } from 'lucide-react';
import { GLOSSARY_TERMS } from '../data/disasterScenarios';
import type { GlossaryTerm } from '../types/disaster';

type CategoryFilter = 'All' | GlossaryTerm['category'];

export function ProblemAndGlossary() {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');

  const filteredTerms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((item) => {
      const matchesCat = category === 'All' || item.category === category;
      const matchesText =
        !q ||
        item.term.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q);
      return matchesCat && matchesText;
    });
  }, [searchQuery, category]);

  return (
    <section id="problem" className="bg-slate-50/70 border-b border-slate-200 py-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-2">
            01. Problem Statement &amp; Space Technology Context
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Closing the Post-Disaster Situational Awareness Gap
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            During floods, cyclones, and earthquakes, emergency coordinators face severe delays converting raw aerial
            footage and satellite passes into verified ground coordinates, road accessibility checks, and prioritized
            resource allocations.
          </p>
        </div>

        {/* 4 Core Challenge Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-14">
          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <Layers className="w-5 h-5 text-blue-700 mb-3" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-900 mb-1.5">Fragmented Multisource Data</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Orbital imagery, UAV video streams, road graphs, and hospital capacities sit in separate silos without
              unified temporal alignment.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <AlertTriangle className="w-5 h-5 text-blue-700 mb-3" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-900 mb-1.5">Un-Georeferenced Detections</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Bounding boxes inside raw drone frames lack real-world latitude/longitude unless projected using GNSS,
              gimbal attitude, and camera intrinsics.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <Radio className="w-5 h-5 text-blue-700 mb-3" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-900 mb-1.5">Cloud &amp; Access Blind Spots</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Cyclone cloud cover blocks optical satellites while washed-out bridges sever standard emergency access
              corridors without warning.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <Satellite className="w-5 h-5 text-blue-700 mb-3" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-900 mb-1.5">Opaque Dispatch Decisions</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Coordinators require explainable reasoning linking observed damage severity, population risk, and
              available teams to clear action plans.
            </p>
          </div>
        </div>

        {/* ISRO Space Technology Integration Block */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 lg:p-8 mb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Connection to ISRO &amp; Space Technology
              </p>
              <h3 className="text-xl font-bold text-slate-900 mb-3">
                Aligned with ISRO&rsquo;s Disaster Management Support Programme (DMSP)
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-4">
                AegisGeo is architected to ingest multi-temporal Earth Observation products alongside tactical UAV
                feeds. By fusing wide-area orbital passes with localized drone photogrammetry, planners maintain
                continuity across weather conditions and mission phases.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <p className="text-xs font-semibold text-slate-900">High-Resolution EO</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Sub-meter optical baseline &amp; structural collapse assessment (Cartosat class).
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">C-Band SAR Radar</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Day-night, cloud-penetrating flood boundary extraction (RISAT / EOS-04 class).
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">Hyperspectral Bands</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Narrow-band material, water turbidity, and surface contamination signatures.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-md overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/9]">
                <img
                  src="/src/assets/images/sar_satellite_pass_1796104937119.jpg"
                  alt="High-resolution nadir Earth observation satellite view of coastal river delta inundation"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Multi-temporal EO &amp; SAR flood boundary composite showing inundated basin pockets vs. dry arterials.
              </p>
            </div>
          </div>
        </div>

        {/* Technical Glossary */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 lg:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Technical Domain Glossary</h3>
              <p className="text-sm text-slate-600">
                Core terminology retained from the research brief and engineering architecture.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter terms..."
                  aria-label="Filter technical glossary terms"
                  className="pl-9 pr-3 py-1.5 text-sm border border-slate-200 rounded-md bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md" role="tablist" aria-label="Glossary Categories">
                {(['All', 'Sensing', 'Geospatial', 'AI & Edge', 'Operations'] as CategoryFilter[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={category === cat}
                    onClick={() => setCategory(cat)}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      category === cat
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredTerms.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No glossary terms match &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5 pt-6">
              {filteredTerms.map((item) => (
                <div key={item.term} className="pb-4 border-b border-slate-100 last:border-b-0">
                  <div className="flex items-baseline justify-between gap-3 mb-1">
                    <h4 className="text-sm font-semibold text-slate-900">{item.term}</h4>
                    <span className="text-xs text-slate-500 shrink-0">{item.category}</span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.definition}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
