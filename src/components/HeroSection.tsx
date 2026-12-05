import { useState } from 'react';
import { ArrowDown, ArrowRight, Droplets } from 'lucide-react';
import type { ProductConfig } from '../lib/oralCare';

interface HeroSectionProps {
  product: ProductConfig;
  onExploreProduct: () => void;
  onDiscoverBenefits: () => void;
}

export function HeroSection({
  product,
  onExploreProduct,
  onDiscoverBenefits,
}: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#F8FAFC] to-[#F1F5F9] border-b border-slate-200"
    >
      {/* Subtle atmospheric radial tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 w-[640px] h-[640px] rounded-full bg-cyan-500/8 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/4 w-[420px] h-[420px] rounded-full bg-teal-500/8 blur-3xl"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Copy Column */}
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-teal-800">
              {product.brandName} · Flagship Daily Oral Care
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-slate-900 leading-[1.08] text-balance">
              ONE RINSE. A MORE COMPLETE ORAL CARE ROUTINE.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              {product.purpose} Formulated to reach across teeth, gum margins, tongue, and soft
              oral surfaces as a daily complement to brushing and flossing.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onExploreProduct}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-teal-800 text-white text-xs sm:text-sm font-semibold tracking-[0.05em] hover:bg-teal-900 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                EXPLORE THE PRODUCT
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onDiscoverBenefits}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs sm:text-sm font-semibold tracking-[0.05em] hover:border-teal-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-700"
              >
                DISCOVER THE BENEFITS
              </button>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
              <span>Flagship 500 ml Oral Rinse</span>
              <span>Alcohol Status: {product.alcoholStatus}</span>
              <span>{product.availableSizes}</span>
            </div>
          </div>

          {/* Visual Focal Column */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-xl">
              {imgError ? (
                <div className="aspect-[16/9] flex flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-slate-100 to-white">
                  <Droplets className="w-10 h-10 text-teal-700 mb-3" aria-hidden="true" />
                  <p className="font-display text-xl text-slate-900">{product.brandName}</p>
                  <p className="text-xs text-slate-600 mt-1">{product.productName}</p>
                </div>
              ) : (
                <img
                  src="/src/assets/images/aquasaliva_hero_bottle_1796450133778.jpg"
                  alt="AquaSalivacare flagship all-rounder mouthwash bottle with fresh mint leaves and water splash"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full aspect-[16/9] object-cover animate-float-slow"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/15 via-transparent to-transparent"
              />
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={onExploreProduct}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-teal-800 transition-colors cursor-pointer"
          >
            <span>Scroll to explore the flagship formula</span>
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
