import { useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Droplets,
  ShieldCheck,
  Sparkles,
  Wind,
} from 'lucide-react';
import {
  BENEFIT_MODULES,
  type BenefitModule,
  type ProductConfig,
} from '../lib/oralCare';

interface ProductIntroAndBenefitsProps {
  product: ProductConfig;
}

function BenefitVisualStage({ benefit }: { benefit: BenefitModule }) {
  const visualCopy: Record<
    BenefitModule['visualFocus'],
    { caption: string; diagramNote: string; ringColor: string }
  > = {
    airflow: {
      caption: 'Whole-Mouth Airflow & Tongue Surface Reach',
      diagramNote: 'Liquid circulates across posterior tongue papillae and inner cheeks.',
      ringColor: '#0E7490',
    },
    biofilm: {
      caption: 'Post-Brush Interdental Fluid Flushing',
      diagramNote: 'Supports physical brushing by sweeping loosened debris out of tight contacts.',
      ringColor: '#0F766E',
    },
    gingiva: {
      caption: 'Non-Abrasive Gingival Margin Contact',
      diagramNote: 'Liquid sweeps smoothly along the soft tissue collar without bristle scrub.',
      ringColor: '#0284C7',
    },
    microbiome: {
      caption: 'Balanced Oral Surface Cleanliness',
      diagramNote: 'Distributes evenly across teeth, palate, cheeks, and floor of the mouth.',
      ringColor: '#0D9488',
    },
    mineral: {
      caption: 'Balanced Hydration & Mineral Comfort',
      diagramNote: 'Supports comfortable daily enamel care and fresh oral balance alongside brushing.',
      ringColor: '#2563EB',
    },
    enamel: {
      caption: 'Enamel-Respecting Balanced pH Profile',
      diagramNote: 'Buffered near-neutral pH (7.0–7.4) calibrated for twice-daily routine comfort.',
      ringColor: '#0369A1',
    },
    routine: {
      caption: 'Complete Daily Three-Step Routine Fit',
      diagramNote: 'Brush · Floss · Rinse — each step addresses distinct oral anatomy.',
      ringColor: '#059669',
    },
    finish: {
      caption: 'Clean Sensory Finish After Every Rinse',
      diagramNote: 'Balanced flavor profile crafted for consistent morning and evening use.',
      ringColor: '#0891B2',
    },
  };

  const info = visualCopy[benefit.visualFocus];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between h-full shadow-xs">
      <div>
        <p className="text-xs font-semibold tracking-wide uppercase text-teal-800">
          Selected Benefit Focus
        </p>
        <h3 className="font-display text-2xl font-semibold text-slate-900 mt-2">
          {benefit.title}
        </h3>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">{benefit.detailedInfo}</p>
      </div>

      {/* Animated Scientific SVG Visualization */}
      <div className="my-6 py-6 px-4 rounded-xl bg-[#F8FAFC] border border-slate-200 flex flex-col items-center justify-center text-center">
        <svg
          viewBox="0 0 240 120"
          className="w-full max-w-[260px] h-28"
          aria-hidden="true"
        >
          <circle
            cx="120"
            cy="60"
            r="46"
            fill="none"
            stroke={info.ringColor}
            strokeOpacity="0.25"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <circle
            cx="120"
            cy="60"
            r="32"
            fill={info.ringColor}
            fillOpacity="0.1"
            stroke={info.ringColor}
            strokeWidth="1.75"
          />
          <path
            d="M84 60 C100 38, 140 82, 156 60"
            fill="none"
            stroke="#0F766E"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="120" cy="60" r="5" fill={info.ringColor} />
        </svg>
        <p className="text-xs font-semibold text-slate-900 mt-2">{info.caption}</p>
        <p className="text-xs text-slate-600 mt-1 max-w-xs">{info.diagramNote}</p>
      </div>

      <div className="pt-4 border-t border-slate-200 text-xs text-slate-600">
        <span className="font-semibold text-slate-900">Evidence Disclosure: </span>
        {benefit.evidenceNote}
      </div>
    </div>
  );
}

export function ProductIntroAndBenefits({ product }: ProductIntroAndBenefitsProps) {
  const [selectedBenefitId, setSelectedBenefitId] = useState<string>(BENEFIT_MODULES[0].id);
  const [expandedBenefitId, setExpandedBenefitId] = useState<string | null>(BENEFIT_MODULES[0].id);

  const selectedBenefit =
    BENEFIT_MODULES.find((b) => b.id === selectedBenefitId) ?? BENEFIT_MODULES[0];

  const specRows: Array<{ label: string; value: string }> = [
    { label: 'Product Name', value: product.productName },
    { label: 'Product Purpose', value: product.purpose },
    { label: 'Formulation Overview', value: product.formulationOverview },
    { label: 'Flavor Profile', value: product.flavor },
    { label: 'Available Sizes', value: product.availableSizes },
    { label: 'Intended Use', value: product.intendedUse },
    { label: 'Characteristics', value: product.characteristics },
    { label: 'Brand Philosophy', value: product.brandPhilosophy },
  ];

  const benefitIcons = [Wind, ShieldCheck, Droplets, Activity, Sparkles, ShieldCheck, Droplets, Wind];

  return (
    <>
      {/* Section 5: Product Introduction */}
      <section id="product" className="scroll-mt-20 bg-white border-b border-slate-200 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-[#F8FAFC] shadow-sm">
                <img
                  src="/src/assets/images/aquasaliva_bottle_front_1796450134711.jpg"
                  alt="Front elevation of the flagship AquaSalivacare all-rounder mouthwash bottle"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[3/4] object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-teal-800">
                  01. Flagship Product Introduction
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 mt-2">
                  One Flagship Formula. Clear Specifications.
                </h2>
              </div>

              <p className="text-base text-slate-600 leading-relaxed">{product.description}</p>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 pt-2 border-t border-slate-200">
                {specRows.map((row) => (
                  <div key={row.label} className="pb-3 border-b border-slate-200">
                    <dt className="text-xs font-semibold text-teal-800">{row.label}</dt>
                    <dd className="text-sm text-slate-800 mt-1">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Interactive All-Rounder Benefits Explorer */}
      <section id="benefits" className="scroll-mt-20 bg-[#F8FAFC] border-b border-slate-200 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-teal-800">
              02. Interactive All-Rounder Benefit Explorer
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 mt-2">
              Eight Routine Support Dimensions, Clearly Framed.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-3">
              Select any benefit module to inspect its intended role and evidence boundary within
              your daily {product.brandName} oral hygiene routine.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Interactive List */}
            <div className="lg:col-span-7 space-y-2.5">
              {BENEFIT_MODULES.map((benefit, index) => {
                const Icon = benefitIcons[index % benefitIcons.length];
                const isSelected = selectedBenefitId === benefit.id;
                const isExpanded = expandedBenefitId === benefit.id;

                return (
                  <div
                    key={benefit.id}
                    className={`rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-white border-teal-700 shadow-xs'
                        : 'bg-white/80 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBenefitId(benefit.id);
                        setExpandedBenefitId(isExpanded ? null : benefit.id);
                      }}
                      aria-expanded={isExpanded}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <div className="flex items-start gap-3.5">
                        <Icon
                          className={`w-5 h-5 mt-0.5 shrink-0 ${
                            isSelected ? 'text-teal-700' : 'text-slate-500'
                          }`}
                          aria-hidden="true"
                        />
                        <div>
                          <span className="block text-sm font-semibold text-slate-900">
                            {benefit.title}
                          </span>
                          <span className="block text-xs text-slate-600 mt-0.5">
                            {benefit.shortDesc}
                          </span>
                        </div>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="px-5 pb-4 pt-2 border-t border-slate-200 text-xs text-slate-700 space-y-1.5">
                        <p>{benefit.detailedInfo}</p>
                        <p className="text-teal-800 font-medium">{benefit.evidenceNote}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right Synchronized Visual Stage */}
            <div className="lg:col-span-5">
              <BenefitVisualStage benefit={selectedBenefit} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
