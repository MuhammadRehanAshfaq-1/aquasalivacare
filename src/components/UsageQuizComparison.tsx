import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import {
  evaluateQuizAlignment,
  QUIZ_QUESTIONS,
  USAGE_STEPS,
  type ProductConfig,
} from '../lib/oralCare';

interface UsageQuizComparisonProps {
  product: ProductConfig;
  onScrollToWhereToBuy: () => void;
}

export function UsageQuizComparison({
  product,
  onScrollToWhereToBuy,
}: UsageQuizComparisonProps) {
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  // Quiz State
  const [quizIndex, setQuizIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [quizCompleted, setQuizCompleted] = useState(false);

  const currentQuestion = QUIZ_QUESTIONS[quizIndex];
  const currentAnswer = answers[currentQuestion.id];
  const quizResult = evaluateQuizAlignment(answers, product);

  const handleSelectOption = (optionId: string) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionId }));
  };

  const handleQuizNext = () => {
    if (quizIndex < QUIZ_QUESTIONS.length - 1) {
      setQuizIndex((i) => i + 1);
    } else {
      setQuizCompleted(true);
    }
  };

  const handleQuizReset = () => {
    setAnswers({});
    setQuizIndex(0);
    setQuizCompleted(false);
  };

  return (
    <>
      {/* Section 11: How to Use the Mouthwash */}
      <section
        id="how-to-use"
        className="scroll-mt-20 bg-slate-50 text-slate-900 border-b border-slate-200 py-16 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-teal-800">
              06. Step-by-Step Routine & Safety Guidance
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 mt-2">
              How to Use Your Daily Oral Rinse.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Clear daily directions calibrated for AquaSalivacare—follow your bottle label timing
              and measurement.
            </p>
          </div>

          {/* 4-Step Interactive Progress Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {USAGE_STEPS.map((step, idx) => {
              const active = idx === activeStepIdx;
              return (
                <button
                  key={step.stepNumber}
                  type="button"
                  onClick={() => setActiveStepIdx(idx)}
                  className={`text-left p-6 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between ${
                    active
                      ? 'bg-teal-800 text-white border-teal-800'
                      : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <span
                      className={`font-mono-tabular text-xs font-semibold ${
                        active ? 'text-teal-100' : 'text-teal-800'
                      }`}
                    >
                      STEP {step.stepNumber} — {step.title}
                    </span>
                    <p className={`text-sm mt-3 leading-relaxed ${active ? 'text-teal-50' : 'text-slate-700'}`}>
                      {step.summary}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-current/15 text-xs">
                    <p className={active ? 'text-white font-medium' : 'text-slate-900 font-medium'}>
                      {step.displayValue}
                    </p>
                    <p className={`mt-1 ${active ? 'text-teal-100' : 'text-slate-500'}`}>
                      {step.guidance}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Label Safety & Storage Grid */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
            <div>
              <p className="font-semibold text-slate-900">Recommended Quantity & Duration</p>
              <p className="text-slate-600 mt-1">
                {product.recommendedQuantity} · {product.recommendedDuration}
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-900">Frequency & Age Guidance</p>
              <p className="text-slate-600 mt-1">
                {product.frequency} · {product.ageGuidance}
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-900">Mandatory Warnings</p>
              <p className="text-slate-600 mt-1">
                Do not swallow. Keep out of reach of children. Discontinue use if oral irritation occurs.
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-900">Storage & Professional Advice</p>
              <p className="text-slate-600 mt-1">
                Store sealed at room temperature. Consult a dentist for persistent bleeding, pain, or
                sensitivity.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 12: Product Discovery Quiz */}
      <section
        id="quiz"
        className="scroll-mt-20 bg-[#F8FAFC] text-slate-900 border-b border-slate-200 py-16 lg:py-24"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-teal-800">
              07. Interactive Routine Discovery
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 mt-2">
              FIND WHAT MATTERS TO YOUR ORAL CARE ROUTINE.
            </h2>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-xs">
            {!quizCompleted ? (
              <div className="space-y-6">
                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span className="font-mono-tabular">
                      Question {quizIndex + 1} of {QUIZ_QUESTIONS.length}
                    </span>
                    <span>
                      {Math.round(((quizIndex + 1) / QUIZ_QUESTIONS.length) * 100)}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-700 transition-all duration-200"
                      style={{
                        width: `${((quizIndex + 1) / QUIZ_QUESTIONS.length) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-900">
                  {currentQuestion.prompt}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentQuestion.options.map((opt) => {
                    const selected = currentAnswer === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectOption(opt.id)}
                        className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-teal-50 border-teal-700 text-slate-900'
                            : 'bg-[#F8FAFC] border-slate-200 text-slate-800 hover:border-slate-400'
                        }`}
                      >
                        <span className="block text-sm font-semibold">{opt.label}</span>
                        <span className="block text-xs text-slate-600 mt-1">{opt.detail}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                  <button
                    type="button"
                    disabled={quizIndex === 0}
                    onClick={() => setQuizIndex((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    Back
                  </button>

                  <button
                    type="button"
                    disabled={!currentAnswer}
                    onClick={handleQuizNext}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-teal-800 text-white text-xs font-semibold hover:bg-teal-900 disabled:opacity-40 cursor-pointer"
                  >
                    {quizIndex === QUIZ_QUESTIONS.length - 1 ? 'View Routine Alignment' : 'Next'}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-slate-900">
                      {quizResult.headline}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">{quizResult.routineSuggestion}</p>
                  </div>
                </div>

                <ul className="space-y-2.5 border-t border-b border-slate-200 py-5">
                  {quizResult.alignmentPoints.map((pt, i) => (
                    <li key={i} className="text-sm text-slate-800 flex items-start gap-2.5">
                      <span className="font-mono-tabular font-semibold text-teal-800 text-xs mt-1">0{i + 1}.</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <p className="text-xs text-slate-500">{quizResult.disclaimer}</p>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleQuizReset}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:border-teal-700 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Restart Quiz
                  </button>
                  <button
                    type="button"
                    onClick={onScrollToWhereToBuy}
                    className="px-5 py-2.5 rounded-lg bg-teal-800 text-white text-xs font-semibold hover:bg-teal-900 cursor-pointer"
                  >
                    Proceed to Where to Buy
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 13: Transparent Product Comparison Framework */}
      <section className="bg-white text-slate-900 border-b border-slate-200 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-teal-800">
              08. Transparent Routine & Product Matrix
            </p>
            <h2 className="font-display text-3xl font-semibold text-slate-900 mt-2">
              Honest Product Characteristics — No Fabricated Competitor Scores.
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Evaluates our flagship rinse transparently by its own label attributes and how it pairs
              with brushing and flossing.
            </p>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5">Evaluation Criterion</th>
                  <th className="py-3.5 px-5">AquaSalivacare Spec</th>
                  <th className="py-3.5 px-5">Routine Role Context</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                <tr>
                  <td className="py-3.5 px-5 font-medium text-slate-900">Intended Benefits</td>
                  <td className="py-3.5 px-5 text-slate-700">{product.purpose}</td>
                  <td className="py-3.5 px-5 text-slate-500">Complements mechanical brushing & flossing</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-medium text-slate-900">Ingredient Profile</td>
                  <td className="py-3.5 px-5 text-slate-700">{product.formulationOverview}</td>
                  <td className="py-3.5 px-5 text-slate-500">Full verified INCI list published on packaging</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-medium text-slate-900">Flavor & Alcohol Status</td>
                  <td className="py-3.5 px-5 text-slate-700">
                    {product.flavor} · {product.alcoholStatus}
                  </td>
                  <td className="py-3.5 px-5 text-slate-500">Verified AquaSalivacare daily rinse specification</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-medium text-slate-900">Usage Instructions</td>
                  <td className="py-3.5 px-5 text-slate-700">
                    {product.recommendedQuantity} · {product.recommendedDuration}
                  </td>
                  <td className="py-3.5 px-5 text-slate-500">Spit out completely; never swallow</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-medium text-slate-900">Available Sizes</td>
                  <td className="py-3.5 px-5 text-slate-700">{product.availableSizes}</td>
                  <td className="py-3.5 px-5 text-slate-500">Recyclable bottle & dosing cap</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
