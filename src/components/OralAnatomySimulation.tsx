import { useState } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import {
  ANATOMY_MODES,
  ANATOMY_REGIONS,
  type AnatomyModeId,
  type AnatomyRegionId,
} from '../lib/oralCare';

export function OralAnatomySimulation() {
  const [selectedRegionId, setSelectedRegionId] = useState<AnatomyRegionId>('teeth');
  const [hoveredRegionId, setHoveredRegionId] = useState<AnatomyRegionId | null>(null);
  const [activeMode, setActiveMode] = useState<AnatomyModeId>('explore');
  const [zoomed, setZoomed] = useState(false);

  const activeRegion =
    ANATOMY_REGIONS.find((r) => r.id === (hoveredRegionId ?? selectedRegionId)) ??
    ANATOMY_REGIONS[0];

  const currentModeObj =
    ANATOMY_MODES.find((m) => m.id === activeMode) ?? ANATOMY_MODES[0];

  const getRegionCopy = () => {
    switch (activeMode) {
      case 'hygiene':
        return activeRegion.hygieneNote;
      case 'challenges':
        return activeRegion.challengeNote;
      case 'routine':
        return activeRegion.routineNote;
      case 'explore':
      default:
        return activeRegion.roleSummary;
    }
  };

  const isHighlighted = (id: AnatomyRegionId) =>
    hoveredRegionId === id || selectedRegionId === id;

  return (
    <section
      id="oral-anatomy"
      className="scroll-mt-20 bg-white border-b border-slate-200 py-16 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-teal-800">
              03. Educational Oral Anatomy Simulation
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 mt-2">
              Explore the Oral Cavity Step by Step.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Select an anatomical region or switch educational modes below. This simulation is
              strictly educational and does not imply unverified clinical product outcomes.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-[#F8FAFC] text-xs font-medium text-slate-800 hover:border-teal-700 cursor-pointer w-fit"
          >
            {zoomed ? (
              <>
                <ZoomOut className="w-4 h-4 text-teal-700" aria-hidden="true" />
                Reset View (1.0x)
              </>
            ) : (
              <>
                <ZoomIn className="w-4 h-4 text-teal-700" aria-hidden="true" />
                Focus Zoom (1.25x)
              </>
            )}
          </button>
        </div>

        {/* 4 Educational Mode Tabs */}
        <div
          role="tablist"
          aria-label="Oral anatomy educational modes"
          className="flex flex-wrap gap-2 p-1.5 bg-[#F1F5F9] border border-slate-200 rounded-xl mb-8 w-fit"
        >
          {ANATOMY_MODES.map((mode) => {
            const active = activeMode === mode.id;
            return (
              <button
                key={mode.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveMode(mode.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-teal-800 text-white font-semibold'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-white/70'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Layered SVG Oral Cavity Stage */}
          <div className="lg:col-span-7 bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 flex flex-col justify-between overflow-hidden">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
              <span>Interactive Anatomical Diagram</span>
              <span className="font-mono-tabular font-semibold text-teal-800">
                Active Focus: {activeRegion.name}
              </span>
            </div>

            <div className="relative flex items-center justify-center py-8 overflow-hidden">
              <svg
                viewBox="0 0 480 340"
                className={`w-full max-w-[460px] transition-transform duration-300 ${
                  zoomed ? 'scale-[1.18]' : 'scale-100'
                }`}
                role="img"
                aria-label="Interactive human mouth anatomy diagram"
              >
                {/* Outer Oral Cavity / Mucosa & Palate */}
                <ellipse
                  cx="240"
                  cy="170"
                  rx="200"
                  ry="142"
                  fill={isHighlighted('palate') ? '#CCFBF1' : '#F1F5F9'}
                  stroke={isHighlighted('palate') ? '#0D9488' : '#CBD5E1'}
                  strokeWidth={isHighlighted('palate') ? '3' : '1.5'}
                  className="cursor-pointer transition-colors"
                  onClick={() => setSelectedRegionId('palate')}
                  onMouseEnter={() => setHoveredRegionId('palate')}
                  onMouseLeave={() => setHoveredRegionId(null)}
                />

                {/* Soft Palate Vault */}
                <path
                  d="M95 145 C140 65, 340 65, 385 145"
                  fill="none"
                  stroke={isHighlighted('palate') ? '#0F766E' : '#94A3B8'}
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />

                {/* Upper & Lower Gingival Margin (Gums) */}
                <path
                  d="M84 148 C84 72, 396 72, 396 148 L368 158 C368 106, 112 106, 112 158 Z"
                  fill={isHighlighted('gums') ? '#FECDD3' : '#FFE4E6'}
                  stroke={isHighlighted('gums') ? '#0D9488' : '#FDA4AF'}
                  strokeWidth={isHighlighted('gums') ? '2.5' : '1.2'}
                  className="cursor-pointer transition-colors"
                  onClick={() => setSelectedRegionId('gums')}
                  onMouseEnter={() => setHoveredRegionId('gums')}
                  onMouseLeave={() => setHoveredRegionId(null)}
                />
                <path
                  d="M84 196 C84 274, 396 274, 396 196 L368 186 C368 238, 112 238, 112 186 Z"
                  fill={isHighlighted('gums') ? '#FECDD3' : '#FFE4E6'}
                  stroke={isHighlighted('gums') ? '#0D9488' : '#FDA4AF'}
                  strokeWidth={isHighlighted('gums') ? '2.5' : '1.2'}
                  className="cursor-pointer transition-colors"
                  onClick={() => setSelectedRegionId('gums')}
                  onMouseEnter={() => setHoveredRegionId('gums')}
                  onMouseLeave={() => setHoveredRegionId(null)}
                />

                {/* Tongue Dorsum */}
                <path
                  d="M148 212 C148 164, 332 164, 332 212 C332 252, 290 278, 240 278 C190 278, 148 252, 148 212 Z"
                  fill={isHighlighted('tongue') ? '#FDA4AF' : '#FECDD3'}
                  stroke={isHighlighted('tongue') ? '#0F766E' : '#FB7185'}
                  strokeWidth={isHighlighted('tongue') ? '3' : '1.5'}
                  className="cursor-pointer transition-colors"
                  onClick={() => setSelectedRegionId('tongue')}
                  onMouseEnter={() => setHoveredRegionId('tongue')}
                  onMouseLeave={() => setHoveredRegionId(null)}
                />
                <line
                  x1="240"
                  y1="184"
                  x2="240"
                  y2="255"
                  stroke={isHighlighted('tongue') ? '#0F766E' : '#F43F5E'}
                  strokeWidth="1.5"
                />

                {/* Upper Teeth Arch */}
                {[
                  { x: 118, y: 128, w: 22, h: 28 },
                  { x: 144, y: 112, w: 22, h: 30 },
                  { x: 170, y: 102, w: 22, h: 32 },
                  { x: 196, y: 96, w: 24, h: 34 },
                  { x: 224, y: 94, w: 32, h: 35 },
                  { x: 260, y: 96, w: 24, h: 34 },
                  { x: 288, y: 102, w: 22, h: 32 },
                  { x: 314, y: 112, w: 22, h: 30 },
                  { x: 340, y: 128, w: 22, h: 28 },
                ].map((tooth, idx) => (
                  <rect
                    key={`upper-${idx}`}
                    x={tooth.x}
                    y={tooth.y}
                    width={tooth.w}
                    height={tooth.h}
                    rx="7"
                    fill={isHighlighted('teeth') ? '#FFFFFF' : '#F8FAFC'}
                    stroke={isHighlighted('teeth') ? '#0891B2' : '#64748B'}
                    strokeWidth={isHighlighted('teeth') ? '2.2' : '1.2'}
                    className="cursor-pointer transition-colors"
                    onClick={() => setSelectedRegionId('teeth')}
                    onMouseEnter={() => setHoveredRegionId('teeth')}
                    onMouseLeave={() => setHoveredRegionId(null)}
                  />
                ))}

                {/* Interdental Space Nodes */}
                {[142, 168, 194, 222, 258, 286, 312, 338].map((cx, idx) => (
                  <circle
                    key={`inter-${idx}`}
                    cx={cx}
                    cy={idx === 3 || idx === 4 ? 112 : idx === 2 || idx === 5 ? 118 : 130}
                    r={isHighlighted('interdental') ? '5.5' : '3.8'}
                    fill={isHighlighted('interdental') ? '#0891B2' : '#0284C7'}
                    fillOpacity={isHighlighted('interdental') ? '1' : '0.7'}
                    className="cursor-pointer transition-all"
                    onClick={() => setSelectedRegionId('interdental')}
                    onMouseEnter={() => setHoveredRegionId('interdental')}
                    onMouseLeave={() => setHoveredRegionId(null)}
                  />
                ))}

                {/* Lower Teeth Arch */}
                {[
                  { x: 122, y: 198, w: 20, h: 24 },
                  { x: 146, y: 214, w: 20, h: 24 },
                  { x: 172, y: 224, w: 20, h: 25 },
                  { x: 198, y: 230, w: 22, h: 25 },
                  { x: 226, y: 232, w: 28, h: 25 },
                  { x: 260, y: 230, w: 22, h: 25 },
                  { x: 288, y: 224, w: 20, h: 25 },
                  { x: 314, y: 214, w: 20, h: 24 },
                  { x: 338, y: 198, w: 20, h: 24 },
                ].map((tooth, idx) => (
                  <rect
                    key={`lower-${idx}`}
                    x={tooth.x}
                    y={tooth.y}
                    width={tooth.w}
                    height={tooth.h}
                    rx="6"
                    fill={isHighlighted('teeth') ? '#FFFFFF' : '#F1F5F9'}
                    stroke={isHighlighted('teeth') ? '#0891B2' : '#64748B'}
                    strokeWidth={isHighlighted('teeth') ? '2' : '1.2'}
                    className="cursor-pointer transition-colors"
                    onClick={() => setSelectedRegionId('teeth')}
                    onMouseEnter={() => setHoveredRegionId('teeth')}
                    onMouseLeave={() => setHoveredRegionId(null)}
                  />
                ))}
              </svg>
            </div>

            {/* Region quick buttons for keyboard & mobile accessibility */}
            <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200">
              {ANATOMY_REGIONS.map((region) => {
                const active = selectedRegionId === region.id;
                const buttonLabels: Record<AnatomyRegionId, string> = {
                  teeth: 'Teeth',
                  gums: 'Gums',
                  tongue: 'Tongue',
                  palate: 'Mucosa & Palate',
                  interdental: 'Interdental',
                };
                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => setSelectedRegionId(region.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-teal-50 text-teal-900 border border-teal-700'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {buttonLabels[region.id]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Contextual Educational Panel */}
          <div className="lg:col-span-5 bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold text-teal-800">{currentModeObj.label}</p>
                <p className="text-xs text-slate-600 mt-1">{currentModeObj.description}</p>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <h3 className="font-display text-2xl font-semibold text-slate-900">
                  {activeRegion.name}
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed mt-3">{getRegionCopy()}</p>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-2.5 text-xs text-slate-600">
                <p>
                  <span className="font-semibold text-slate-900">Anatomical Context: </span>
                  {activeRegion.roleSummary}
                </p>
                <p>
                  <span className="font-semibold text-slate-900">Routine Fit: </span>
                  {activeRegion.routineNote}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 text-xs text-slate-500">
              Educational reference only. Does not simulate clinical trial efficacy or substitute for
              professional dental care.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
