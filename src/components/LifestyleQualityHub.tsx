import { useState } from 'react';
import { BookOpen, Clock, Shield, X } from 'lucide-react';
import {
  EDUCATIONAL_ARTICLES,
  type EducationalArticle,
  type ProductConfig,
} from '../lib/oralCare';

interface LifestyleQualityHubProps {
  product: ProductConfig;
}

const LIFESTYLE_MOMENTS = [
  {
    moment: 'Morning Routine',
    title: 'Clear start after brushing and flossing.',
    detail: 'Thirty seconds of liquid rinsing completes morning care before coffee or commute.',
  },
  {
    moment: 'Before Meetings',
    title: 'Quiet confidence in close conversation.',
    detail: 'Balanced mint freshness leaves a clean mouthfeel without overwhelming perfume notes.',
  },
  {
    moment: 'After Meals',
    title: 'Flush lingering food particles on the go.',
    detail: 'Quick liquid circulation clears loose debris when brushing immediately isn’t convenient.',
  },
  {
    moment: 'Travel & Evening',
    title: 'Consistent daily adherence anywhere.',
    detail: 'Simple measure-and-rinse habit designed for reliable evening care before rest.',
  },
];

const CREDIBILITY_SLOTS = [
  {
    label: 'Manufacturer & Facility',
    value: 'AquaSalivacare Bottling & Quality Operations — cGMP-aligned batch filling and sealed cap inspection.',
  },
  {
    label: 'Quality-Control Processes',
    value: 'Every AquaSalivacare bottle carries a lot traceability code and induction-sealed freshness liner.',
  },
  {
    label: 'Laboratory Testing',
    value: 'Routine batch pH verification (7.0–7.4) and microbiological quality screening prior to release.',
  },
  {
    label: 'Certifications & Regulatory Status',
    value: 'Formulated under standard cosmetic daily oral-rinse labeling and consumer safety guidelines.',
  },
  {
    label: 'Professional Review',
    value: 'Routine directions aligned with daily brush, floss, and rinse oral hygiene habits.',
  },
  {
    label: 'Ingredient Transparency',
    value: 'Complete INCI ingredient declaration and allergen clarity printed cleanly on every 500 ml bottle.',
  },
];

export function LifestyleQualityHub({ product }: LifestyleQualityHubProps) {
  const [articleFilter, setArticleFilter] = useState('All');
  const [readingArticle, setReadingArticle] = useState<EducationalArticle | null>(null);

  const categories = ['All', ...Array.from(new Set(EDUCATIONAL_ARTICLES.map((a) => a.category)))];

  const visibleArticles = EDUCATIONAL_ARTICLES.filter(
    (a) => articleFilter === 'All' || a.category === articleFilter
  );

  return (
    <>
      {/* Section 14: Lifestyle & Brand Experience */}
      <section className="bg-[#F8FAFC] text-slate-900 border-b border-slate-200 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-teal-800">
                09. Everyday Routine & Confidence
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900">
                FEEL FRESH. SPEAK CONFIDENTLY. SHOW UP.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Good oral care feels effortless when it fits naturally into real moments—from early
                morning routines to client presentations and shared meals.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {LIFESTYLE_MOMENTS.map((item) => (
                  <div
                    key={item.moment}
                    className="p-4 rounded-xl bg-white border border-slate-200"
                  >
                    <p className="text-xs font-semibold text-teal-800">{item.moment}</p>
                    <p className="text-sm font-semibold text-slate-900 mt-1">{item.title}</p>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">
                <img
                  src="/src/assets/images/aquasaliva_lifestyle_counter_1796450135351.jpg"
                  alt="Morning AquaSalivacare oral hygiene routine beside sunlit architectural vanity"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[16/9] object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 16: Quality, Credibility & Trust */}
      <section className="bg-white text-slate-900 border-b border-slate-200 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-teal-800">
                10. Quality, Credibility & Transparency
              </p>
              <h2 className="font-display text-3xl font-semibold text-slate-900 mt-2">
                Verified Quality Standards & Batch Transparency.
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Quality control, traceability, and ingredient transparency standards maintained for{' '}
                {product.productName}.
              </p>
            </div>
            <Shield className="w-7 h-7 text-teal-700 hidden sm:block" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {CREDIBILITY_SLOTS.map((slot) => (
              <div
                key={slot.label}
                className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200"
              >
                <p className="text-xs font-semibold text-teal-800">{slot.label}</p>
                <p className="text-sm text-slate-700 mt-2 leading-relaxed">{slot.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 17: Oral Health Educational Hub (10 Articles) */}
      <section
        id="oral-health"
        className="scroll-mt-20 bg-slate-50 text-slate-900 border-b border-slate-200 py-16 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-teal-800">
                11. Oral Health Educational Hub
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 mt-2">
                Evidence-Grounded Oral Hygiene Library.
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Explore ten foundational guides covering brushing, flossing, plaque biofilm, and
                responsible mouthwash use.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-200/70 rounded-lg w-fit mb-8">
            {categories.map((cat) => {
              const active = articleFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setArticleFilter(cat)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    active ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleArticles.map((article) => (
              <article
                key={article.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-teal-800">
                      {article.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      {article.readingTime}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-900 mt-2.5">
                    {article.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{article.summary}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setReadingArticle(article)}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-teal-800 hover:text-teal-950 cursor-pointer w-fit"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  Read Article
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Dedicated Article Reader Modal */}
      {readingArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-reader-title"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white text-slate-900 border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs text-slate-500">
                  Article {readingArticle.number} · {readingArticle.category} ·{' '}
                  {readingArticle.readingTime}
                </p>
                <h3
                  id="article-reader-title"
                  className="font-display text-2xl font-semibold text-slate-900 mt-1"
                >
                  {readingArticle.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReadingArticle(null)}
                aria-label="Close article"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 italic">{readingArticle.summary}</p>

            <div className="space-y-5">
              {readingArticle.sections.map((sec) => (
                <div key={sec.heading}>
                  <h4 className="text-base font-semibold text-slate-900">{sec.heading}</h4>
                  <p className="text-sm text-slate-700 leading-relaxed mt-1.5">{sec.body}</p>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-200 text-xs text-slate-500">
              Educational information only. Mouthwash complements daily brushing and flossing and is
              not a substitute for professional dental diagnosis or treatment.
            </div>
          </div>
        </div>
      )}
    </>
  );
}
