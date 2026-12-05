import { useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { INGREDIENT_SLOTS, type ProductConfig } from '../lib/oralCare';

interface FormulaAndShowcaseProps {
  product: ProductConfig;
}

const SHOWCASE_VIEWS = [
  {
    id: 'front',
    label: 'Front Bottle View',
    caption: 'AquaSalivacare sculpted front elevation with precision dosing cap',
    image: '/src/assets/images/aquasaliva_bottle_front_1796450134711.jpg',
    detail: 'Clean frosted aqua silhouette crafted for daily bathroom counter ergonomics.',
  },
  {
    id: 'macro',
    label: 'Cap & Liquid Detail',
    caption: 'Brushed metallic cap and translucent AquaSalivacare rinse',
    image: '/src/assets/images/aquasaliva_bottle_detail_1796450134374.jpg',
    detail: 'Precision threaded closure engineered to prevent leaks and drip.',
  },
  {
    id: 'splash',
    label: 'Dynamic Rinse View',
    caption: 'Cinematic splash highlighting crisp AquaSalivacare liquid clarity',
    image: '/src/assets/images/aquasaliva_hero_bottle_1796450133778.jpg',
    detail: 'Visual representation of whole-mouth fluid dispersion.',
  },
  {
    id: 'botanical',
    label: 'Botanical & Mineral Matrix',
    caption: 'Mint sensory profile and aqueous mineral clarity',
    image: '/src/assets/images/oravel_botanical_science_1795362925307.jpg',
    detail: 'Crisp mint botanical sensory notes and clean aqueous dispersion.',
  },
  {
    id: 'lifestyle',
    label: 'Morning Counter Ritual',
    caption: 'AquaSalivacare placed beside architectural vanity basin',
    image: '/src/assets/images/aquasaliva_lifestyle_counter_1796450135351.jpg',
    detail: 'Integrates cleanly into twice-daily brushing and flossing habits.',
  },
];

export function FormulaAndShowcase({ product }: FormulaAndShowcaseProps) {
  const [selectedIngId, setSelectedIngId] = useState<string>(INGREDIENT_SLOTS[0].id);
  const [showcaseIndex, setShowcaseIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const activeIngredient =
    INGREDIENT_SLOTS.find((ing) => ing.id === selectedIngId) ?? INGREDIENT_SLOTS[0];
  const currentView = SHOWCASE_VIEWS[showcaseIndex];

  const handleNextView = () =>
    setShowcaseIndex((prev) => (prev + 1) % SHOWCASE_VIEWS.length);
  const handlePrevView = () =>
    setShowcaseIndex((prev) => (prev - 1 + SHOWCASE_VIEWS.length) % SHOWCASE_VIEWS.length);

  return (
    <>
      {/* Section 8 & 9: Formula, Ingredient Science & How It Works */}
      <section
        id="science"
        className="scroll-mt-20 bg-[#F8FAFC] border-b border-slate-200 py-16 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-teal-800">
              04. Formula & Ingredient Transparency
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 mt-2">
              BEHIND EVERY RINSE. THE SCIENCE OF THE FORMULA.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
              Every ingredient slot below separates verified general oral-care science from
              product-specific label disclosures. Alcohol Status:{' '}
              <span className="text-teal-800 font-semibold">{product.alcoholStatus}</span>.
            </p>
          </div>

          {/* Interactive Ingredient Explorer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 space-y-2.5">
              {INGREDIENT_SLOTS.map((slot) => {
                const active = selectedIngId === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setSelectedIngId(slot.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-white border-teal-700 shadow-xs'
                        : 'bg-white/80 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="block text-xs font-semibold text-teal-800">{slot.category}</span>
                    <span className="block text-sm font-semibold text-slate-900 mt-1">{slot.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-xs">
              <div className="md:col-span-5 bg-[#F1F5F9]">
                <img
                  src="/src/assets/images/oravel_botanical_science_1795362925307.jpg"
                  alt="Botanical mint and mineral aqueous dispersion visual"
                  referrerPolicy="no-referrer"
                  className="w-full h-full min-h-[220px] object-cover"
                />
              </div>
              <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between space-y-4">
                <div>
                  <p className="text-xs font-semibold text-teal-800">{activeIngredient.category}</p>
                  <h3 className="font-display text-2xl font-semibold text-slate-900 mt-1">
                    {activeIngredient.name}
                  </h3>
                  <p className="text-sm text-slate-700 mt-3 leading-relaxed">
                    <span className="font-semibold text-slate-900">Intended Role: </span>
                    {activeIngredient.role}
                  </p>
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                    <span className="font-semibold text-slate-900">Scientific Context: </span>
                    {activeIngredient.scienceContext}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200 text-xs text-slate-600">
                  <span className="font-semibold text-slate-900">Safety & Usage Note: </span>
                  {activeIngredient.safetyNote}
                </div>
              </div>
            </div>
          </div>

          {/* Section 9: How the Product Works — General Science vs Verified Claims */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
            <div className="mb-6">
              <h3 className="font-display text-2xl font-semibold text-slate-900">
                How Liquid Rinsing Works Alongside Mechanical Care
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Distinguishing general oral-health fluid mechanics from product-specific label claims.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <p className="font-mono-tabular text-xs font-semibold text-teal-800 mb-2">01 · GENERAL SCIENCE</p>
                <h4 className="text-base font-semibold text-slate-900">Hydraulic Dispersion</h4>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Swishing generates fluid flow around tight molar fissures, tongue papillae, and
                  soft cheeks after brushing and flossing loosen film.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <p className="font-mono-tabular text-xs font-semibold text-teal-800 mb-2">02 · FORMULA DELIVERY</p>
                <h4 className="text-base font-semibold text-slate-900">Uniform Solution Contact</h4>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Solubilized ingredients and buffered carrier liquid contact upper and lower arches
                  evenly during the label-specified rinse window.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <p className="font-mono-tabular text-xs font-semibold text-emerald-800 mb-2">03 · VERIFIED BOUNDARY</p>
                <h4 className="text-base font-semibold text-slate-900">Label-Backed Claims Only</h4>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Specific enamel, cavity, or antimicrobial claims apply only where documented on
                  the finalized approved formulation label.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 10 & 15: Premium Product Showcase & Multi-Angle Gallery */}
      <section
        id="showcase"
        className="scroll-mt-20 bg-white border-b border-slate-200 py-16 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-teal-800">
                05. Flagship Product Showcase & Multi-Angle Gallery
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 mt-2">
                Crafted Bottle Architecture & Packaging Details.
              </h2>
            </div>
            <p className="text-xs text-slate-600">
              Interactive multi-angle studio gallery with tilt preview & lightbox zoom.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Interactive Tilt Showcase Frame */}
            <div className="lg:col-span-7">
              <div
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
                  const ny = ((e.clientY - rect.top) / rect.height - 0.5) * -8;
                  setTilt({ x: ny, y: nx });
                }}
                onMouseLeave={() => setTilt({ x: 0, y: 0 })}
                style={{
                  transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                }}
                className="relative rounded-2xl overflow-hidden border border-slate-200 bg-[#F8FAFC] shadow-md transition-transform duration-150"
              >
                <img
                  src={currentView.image}
                  alt={currentView.caption}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[4/3] object-cover"
                />

                <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono-tabular text-cyan-300">
                      VIEW 0{showcaseIndex + 1} / 0{SHOWCASE_VIEWS.length}
                    </p>
                    <p className="text-base font-semibold text-white">{currentView.label}</p>
                    <p className="text-xs text-slate-200">{currentView.caption}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handlePrevView}
                      aria-label="Previous bottle angle"
                      className="p-2 rounded-lg bg-white/90 border border-slate-200 text-slate-900 hover:bg-white cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextView}
                      aria-label="Next bottle angle"
                      className="p-2 rounded-lg bg-white/90 border border-slate-200 text-slate-900 hover:bg-white cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      aria-label="Zoom showcase image"
                      className="p-2 rounded-lg bg-teal-700 text-white hover:bg-teal-800 cursor-pointer"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Angle Selector & Packaging Specs */}
            <div className="lg:col-span-5 space-y-5">
              <div className="space-y-2">
                {SHOWCASE_VIEWS.map((view, idx) => {
                  const active = idx === showcaseIndex;
                  return (
                    <button
                      key={view.id}
                      type="button"
                      onClick={() => setShowcaseIndex(idx)}
                      className={`w-full text-left px-4 py-3 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                        active
                          ? 'bg-teal-50 border-teal-700 text-slate-900'
                          : 'bg-[#F8FAFC] border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <span className="block text-sm font-semibold">{view.label}</span>
                        <span className="block text-xs text-slate-600 mt-0.5">{view.detail}</span>
                      </div>
                      <span className="font-mono-tabular text-xs font-semibold text-teal-800 shrink-0">
                        0{idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Sizes</span>
                  <span className="text-slate-900 font-medium">{product.availableSizes}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Flavor</span>
                  <span className="text-slate-900 font-medium">{product.flavor}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Back Label & Batch Spec</span>
                  <span className="text-slate-900 font-medium">500 ml · Brushed Aluminum Dosing Cap</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Zoom Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product gallery image"
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="max-w-4xl w-full bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900">{currentView.label}</span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close zoomed image"
                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={currentView.image}
              alt={currentView.caption}
              referrerPolicy="no-referrer"
              className="w-full max-h-[75vh] object-contain bg-[#F8FAFC]"
            />
          </div>
        </div>
      )}
    </>
  );
}
