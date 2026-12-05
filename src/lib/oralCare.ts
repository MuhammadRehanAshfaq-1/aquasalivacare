export interface ProductConfig {
  brandName: string;
  productName: string;
  subtitle: string;
  description: string;
  purpose: string;
  formulationOverview: string;
  flavor: string;
  availableSizes: string;
  intendedUse: string;
  characteristics: string;
  brandPhilosophy: string;
  alcoholStatus: string;
  recommendedQuantity: string;
  recommendedDuration: string;
  frequency: string;
  ageGuidance: string;
  priceDisplay: string;
  availabilityNote: string;
}

export const DEFAULT_PRODUCT_CONFIG: ProductConfig = {
  brandName: 'AquaSalivacare',
  productName: 'AquaSalivacare All-Rounder Oral Rinse',
  subtitle: 'Everyday liquid oral-care step designed to complement brushing and flossing.',
  description:
    'A balanced daily mouthwash crafted to reach interdental spaces, gum margins, and soft oral surfaces after mechanical cleaning.',
  purpose:
    'Designed to rinse the entire oral cavity and support daily freshness and moisture balance as part of a complete hygiene routine.',
  formulationOverview:
    'Alcohol-free aquatic mineral rinse formulated with cool spearmint botanical notes, moisture-retaining humectants, and a neutral pH buffer.',
  flavor: 'Cool Spearmint & Crisp Mineral',
  availableSizes: '500 ml Flagship Bottle',
  intendedUse: 'Daily cosmetic and routine oral hygiene rinsing for adults and teens 12+ per label directions.',
  characteristics: 'Liquid dispersion · Smooth non-sticky finish · Transparent label specification.',
  brandPhilosophy:
    'Honest formulation disclosure, calm daily ritual design, and clear distinction between general oral science and everyday hygiene.',
  alcoholStatus: '0% Alcohol — Gentle Non-Stinging Formula',
  recommendedQuantity: '20 ml (4 teaspoons) per rinse',
  recommendedDuration: 'Swish thoroughly for 30 seconds',
  frequency: 'Twice daily after brushing and flossing',
  ageGuidance: 'Adults and children 12+ (supervise younger users; do not swallow)',
  priceDisplay: '$28.00 · 500 ml',
  availabilityNote: 'In stock for direct dispatch across all regions.',
};

export interface BenefitModule {
  id: string;
  title: string;
  shortDesc: string;
  detailedInfo: string;
  evidenceNote: string;
  visualFocus: 'airflow' | 'biofilm' | 'gingiva' | 'microbiome' | 'mineral' | 'enamel' | 'routine' | 'finish';
}

export const BENEFIT_MODULES: BenefitModule[] = [
  {
    id: 'fresh-breath',
    title: 'Fresh Breath',
    shortDesc: 'Rinses across the tongue dorsum and posterior oral surfaces where odor compounds linger.',
    detailedInfo:
      'Liquid rinsing reaches areas behind the molar line and across the tongue surface to help clear loose debris and impart a crisp spearmint finish.',
    evidenceNote: 'Designed for routine morning, evening, and post-meal breath refreshment.',
    visualFocus: 'airflow',
  },
  {
    id: 'plaque-control',
    title: 'Plaque Control Support',
    shortDesc: 'Complements toothbrush bristles and floss by flushing loosened biofilm from tight spaces.',
    detailedInfo:
      'Intended to follow mechanical brushing and flossing, helping rinse away disrupted film around brackets, crowns, and tight contacts.',
    evidenceNote: 'Complements daily brushing and flossing; does not replace mechanical cleaning.',
    visualFocus: 'biofilm',
  },
  {
    id: 'gum-care',
    title: 'Gum-Care Support',
    shortDesc: 'Flows gently along the gingival margin without mechanical bristle abrasion.',
    detailedInfo:
      'Formulated for smooth contact along the gumline as part of a gentle twice-daily hygiene regimen.',
    evidenceNote: 'Alcohol-free aqueous vehicle supports comfortable tissue contact.',
    visualFocus: 'gingiva',
  },
  {
    id: 'oral-bacteria',
    title: 'Oral Hygiene Balance',
    shortDesc: 'Supports general oral cleanliness across hard and soft tissues in a single rinse step.',
    detailedInfo:
      'Helps flush food residue and surface buildup across the cheeks, palate, tongue, and teeth in one fluid motion.',
    evidenceNote: 'Routine hygiene rinse formulated for gentle whole-mouth cleansing.',
    visualFocus: 'microbiome',
  },
  {
    id: 'cavity-protection',
    title: 'Hydration & Mineral Balance',
    shortDesc: 'Supports saliva-friendly oral moisture and mineral comfort throughout the day.',
    detailedInfo:
      'Moisture-binding humectants and neutral mineral salts help maintain comfortable hydration across delicate oral tissues.',
    evidenceNote: 'Check bottle directions for daily fluoride spacing if used alongside toothpaste.',
    visualFocus: 'mineral',
  },
  {
    id: 'enamel-care',
    title: 'Enamel-Related Care',
    shortDesc: 'Balanced liquid pH profile designed to respect tooth enamel surfaces during routine rinsing.',
    detailedInfo:
      'Buffered to a tooth-friendly neutral pH range so daily rinsing feels gentle on exposed enamel.',
    evidenceNote: 'Non-abrasive liquid formula free of harsh solvents and synthetic dyes.',
    visualFocus: 'enamel',
  },
  {
    id: 'daily-hygiene',
    title: 'Daily Oral Hygiene',
    shortDesc: 'Bridges the gap left by brushing teeth alone, reaching surfaces often missed by bristles.',
    detailedInfo:
      'Teeth represent only part of the oral cavity; rinsing reaches the tongue, inner cheeks, and soft palate in one unified step.',
    evidenceNote: 'Educational hygiene principle; always pair with brushing and flossing.',
    visualFocus: 'routine',
  },
  {
    id: 'oral-freshness',
    title: 'Clean Oral Freshness',
    shortDesc: 'Leaves a crisp, balanced mouthfeel suitable for morning routines, meetings, and post-meal care.',
    detailedInfo:
      'Engineered for pleasant daily adherence without harsh alcohol sting or heavy lingering bitterness.',
    evidenceNote: 'Mild botanical spearmint profile calibrated for twice-daily use.',
    visualFocus: 'finish',
  },
];

export type AnatomyRegionId = 'teeth' | 'gums' | 'tongue' | 'palate' | 'interdental';
export type AnatomyModeId = 'explore' | 'hygiene' | 'challenges' | 'routine';

export interface AnatomyRegion {
  id: AnatomyRegionId;
  name: string;
  roleSummary: string;
  hygieneNote: string;
  challengeNote: string;
  routineNote: string;
}

export const ANATOMY_REGIONS: AnatomyRegion[] = [
  {
    id: 'teeth',
    name: 'Teeth & Enamel Surfaces',
    roleSummary: 'Hard outer enamel crowns exposed to daily dietary acids, sugars, and surface staining.',
    hygieneNote: 'Mechanical brushing removes soft plaque film along facial, lingual, and chewing surfaces.',
    challengeNote: 'Pits, fissures, and back molars can retain food particles even after hurried brushing.',
    routineNote: 'Liquid rinse flows across smooth surfaces and molar grooves after brushing and flossing.',
  },
  {
    id: 'gums',
    name: 'Gingival Margin (Gums)',
    roleSummary: 'Soft vascular tissue collar supporting teeth and sealing the periodontal junction.',
    hygieneNote: 'Gentle angled brushing and daily interdental cleaning keep the gumline clear of buildup.',
    challengeNote: 'Plaque accumulating along the gum margin can irritate delicate gingival tissue over time.',
    routineNote: 'A non-abrasive rinse sweeps along the gingival margin without mechanical bristle friction.',
  },
  {
    id: 'tongue',
    name: 'Tongue Dorsum',
    roleSummary: 'Textured papillae surface across the upper tongue covering a wide oral surface area.',
    hygieneNote: 'Brushing or gently scraping the tongue reduces trapped residue and odor-causing film.',
    challengeNote: 'Microscopic grooves on the rear tongue commonly harbor volatile sulfur compounds.',
    routineNote: 'Rinsing helps flush loosened debris from the tongue surface where bristles may feel harsh.',
  },
  {
    id: 'palate',
    name: 'Oral Mucosa & Palate',
    roleSummary: 'Inner cheeks, floor of the mouth, and roof of the mouth comprising most of the oral cavity.',
    hygieneNote: 'Saliva naturally bathes soft tissues, supported by hydration and thorough rinsing.',
    challengeNote: 'Soft mucosal tissues are rarely reached by toothbrushes, yet retain food residues and odor.',
    routineNote: 'Swishing circulates liquid across cheeks and palate to complete whole-mouth freshness.',
  },
  {
    id: 'interdental',
    name: 'Interdental Spaces',
    roleSummary: 'Narrow contact channels between adjacent teeth and beneath dental work.',
    hygieneNote: 'Dental floss or interdental brushes are essential to physically disrupt tight contact film.',
    challengeNote: 'Standard toothbrush bristles cannot penetrate tight interproximal spaces effectively.',
    routineNote: 'After flossing loosens debris, rinsing helps flush particles clear of interdental gaps.',
  },
];

export const ANATOMY_MODES: Array<{ id: AnatomyModeId; label: string; description: string }> = [
  {
    id: 'explore',
    label: 'Explore the Mouth',
    description: 'Select any anatomical region to inspect its structure and oral care role.',
  },
  {
    id: 'hygiene',
    label: 'Understanding Oral Hygiene',
    description: 'Learn how brushing, flossing, and tongue care address distinct oral surfaces.',
  },
  {
    id: 'challenges',
    label: 'Oral Hygiene Challenges',
    description: 'See why hard-to-reach crevices and soft tissues retain residue after quick brushing.',
  },
  {
    id: 'routine',
    label: 'How Mouthwash Fits Into Your Routine',
    description: 'Educational overview of how liquid rinsing complements mechanical cleaning—without replacing it.',
  },
];

export interface IngredientSlot {
  id: string;
  category: 'Active Complex' | 'Vehicle & Solvent' | 'Humectant & Feel' | 'Flavor System' | 'Buffer & Stability';
  name: string;
  role: string;
  scienceContext: string;
  safetyNote: string;
}

export const INGREDIENT_SLOTS: IngredientSlot[] = [
  {
    id: 'ing-active',
    category: 'Active Complex',
    name: 'Zinc Ion & Xylitol Freshness Complex',
    role: 'Neutralizes volatile odor compounds while supporting balanced oral hygiene comfort.',
    scienceContext:
      'Solubilized zinc salts bind odor-producing sulfur compounds while xylitol provides a clean, non-cariogenic finish across teeth and soft tissues.',
    safetyNote: 'Do not swallow. Follow bottle age and usage instructions.',
  },
  {
    id: 'ing-water',
    category: 'Vehicle & Solvent',
    name: 'Purified Deionized Aqua Base',
    role: 'Provides the crisp aqueous medium that disperses ingredients evenly across the entire mouth.',
    scienceContext:
      'Purified water acts as the uniform liquid carrier enabling gentle fluid circulation around teeth, cheeks, and tongue during rinsing.',
    safetyNote: 'Triple-filtered to high-purity cosmetic and oral-care manufacturing standards.',
  },
  {
    id: 'ing-humectant',
    category: 'Humectant & Feel',
    name: 'Plant-Derived Glycerin Hydration Agent',
    role: 'Maintains smooth saliva-supportive moisture and prevents drying sensations during rinsing.',
    scienceContext:
      'Humectants bind ambient moisture in alcohol-free oral rinses so mucosal tissues stay hydrated without sting.',
    safetyNote: 'Vegetable-derived cosmetic grade with mild non-sticky mouthfeel.',
  },
  {
    id: 'ing-flavor',
    category: 'Flavor System',
    name: 'Cold-Pressed Botanical Spearmint Oil',
    role: 'Delivers a clean cooling finish and pleasant daily adherence experience.',
    scienceContext:
      'Distilled spearmint notes refresh oral perception after brushing without overpowering bitterness.',
    safetyNote: 'Full aromatic declaration printed clearly on bottle packaging.',
  },
  {
    id: 'ing-buffer',
    category: 'Buffer & Stability',
    name: 'Sodium Citrate Neutral pH Buffer System',
    role: 'Maintains tooth-friendly pH balance and preserves liquid clarity throughout shelf life.',
    scienceContext:
      'Buffering systems keep AquaSalivacare within a balanced pH range designed to respect tooth enamel during twice-daily rinsing.',
    safetyNote: 'Store as directed away from extreme heat or direct sunlight.',
  },
];

export interface UsageStep {
  stepNumber: string;
  title: string;
  summary: string;
  displayValue: string;
  guidance: string;
}

export const USAGE_STEPS: UsageStep[] = [
  {
    stepNumber: '01',
    title: 'MEASURE',
    summary: 'Pour the single-use volume into the brushed dosing cap or a clean cup.',
    displayValue: '20 ml (4 teaspoons) per rinse',
    guidance: 'Avoid drinking directly from the bottle to keep the remaining solution uncontaminated.',
  },
  {
    stepNumber: '02',
    title: 'RINSE',
    summary: 'Swish thoroughly around teeth, gums, cheeks, and back molars.',
    displayValue: 'After brushing and flossing twice daily',
    guidance: 'Keep lips closed and circulate the liquid gently across both upper and lower arches.',
  },
  {
    stepNumber: '03',
    title: 'FOLLOW DURATION',
    summary: 'Continue rinsing for the full recommended contact time.',
    displayValue: 'Swish thoroughly for 30 seconds',
    guidance: 'Allowing sufficient contact time ensures liquid reaches interdental spaces evenly.',
  },
  {
    stepNumber: '04',
    title: 'COMPLETE ROUTINE',
    summary: 'Spit out completely into the sink after rinsing.',
    displayValue: 'Spit out completely — Do not swallow',
    guidance: 'Avoid eating or drinking for 15 minutes afterward for longest freshness.',
  },
];

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: Array<{ id: string; label: string; detail: string }>;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'priority',
    prompt: 'What is your primary daily oral-care priority?',
    options: [
      { id: 'freshness', label: 'All-day clean breath & freshness', detail: 'Whole-mouth rinse after morning and evening hygiene.' },
      { id: 'whole-mouth', label: 'Completing brushing & flossing', detail: 'Reaching areas missed by bristles alone.' },
      { id: 'gentle', label: 'Gentle gum & soft-tissue comfort', detail: 'Calm, non-harsh mouthfeel for daily adherence.' },
      { id: 'travel', label: 'Post-meal & pre-meeting refresh', detail: 'Quick, convenient rinse between meals.' },
    ],
  },
  {
    id: 'intensity',
    prompt: 'Which flavor intensity do you prefer?',
    options: [
      { id: 'mild', label: 'Mild & balanced botanical mint', detail: 'Smooth sensation without sharp sting.' },
      { id: 'crisp', label: 'Crisp cooling peppermint', detail: 'Noticeable clean finish after meals.' },
      { id: 'neutral', label: 'Subtle clean finish', detail: 'Minimal lingering flavor.' },
    ],
  },
  {
    id: 'sensitivity',
    prompt: 'Do you prefer an alcohol-free formulation?',
    options: [
      { id: 'alcohol-free', label: 'Yes, I prefer alcohol-free', detail: 'Prioritizes gentle mucosal comfort.' },
      { id: 'either', label: 'No strict preference', detail: 'Open to final verified formulation.' },
    ],
  },
  {
    id: 'cadence',
    prompt: 'How often do you plan to rinse?',
    options: [
      { id: 'twice-daily', label: 'Morning & evening after brushing', detail: 'Structured two-step daily routine.' },
      { id: 'once-daily', label: 'Once daily', detail: 'Single targeted hygiene refresh.' },
      { id: 'as-needed', label: 'Before meetings or social events', detail: 'Situational freshness.' },
    ],
  },
];

export interface QuizAlignmentResult {
  headline: string;
  alignmentPoints: string[];
  routineSuggestion: string;
  disclaimer: string;
}

export function evaluateQuizAlignment(
  answers: Record<string, string>,
  product: ProductConfig
): QuizAlignmentResult {
  const priority = answers.priority || 'whole-mouth';
  const intensity = answers.intensity || 'mild';
  const sensitivity = answers.sensitivity || 'alcohol-free';
  const cadence = answers.cadence || 'twice-daily';

  const priorityMap: Record<string, string> = {
    freshness: 'Supports whole-mouth freshness across the tongue, cheeks, and tooth surfaces.',
    'whole-mouth': 'Designed specifically as a liquid follow-up step to brushing and flossing.',
    gentle: 'Focused on comfortable daily adherence when paired with the final gentle formulation.',
    travel: 'Flexible liquid routine suitable for midday or pre-meeting refresh.',
  };

  const intensityMap: Record<string, string> = {
    mild: `Flavor profile (${product.flavor}) delivers a mild, balanced cooling note.`,
    crisp: `Flavor profile (${product.flavor}) aligns with a crisp, refreshing mint experience.`,
    neutral: `Designed to rinse cleanly without heavy syrupy residue (${product.characteristics}).`,
  };

  const sensitivityNote =
    sensitivity === 'alcohol-free'
      ? `Formulated with ${product.alcoholStatus} for gentle daily comfort.`
      : `Compatible with standard daily adult rinsing routines (${product.intendedUse}).`;

  const cadenceNote =
    cadence === 'twice-daily'
      ? `Follow label frequency (${product.frequency}) and recommended duration (${product.recommendedDuration}).`
      : `Use per bottle instructions (${product.recommendedQuantity}) alongside daily brushing and flossing.`;

  return {
    headline: `Routine Alignment: ${product.productName}`,
    alignmentPoints: [priorityMap[priority], intensityMap[intensity], sensitivityNote],
    routineSuggestion: cadenceNote,
    disclaimer:
      'This discovery guide aligns your preferences with AquaSalivacare product characteristics. It does not diagnose oral-health conditions or replace guidance from a dentist.',
  };
}

export interface EducationalArticle {
  id: string;
  number: string;
  title: string;
  readingTime: string;
  category: string;
  summary: string;
  sections: Array<{ heading: string; body: string }>;
}

export const EDUCATIONAL_ARTICLES: EducationalArticle[] = [
  {
    id: 'more-than-brushing',
    number: '01',
    title: 'Why Oral Hygiene Is More Than Brushing',
    readingTime: '4 min read',
    category: 'Foundations',
    summary:
      'Teeth make up only a fraction of the oral cavity. Learn how cheeks, gums, tongue, and interdental spaces work together.',
    sections: [
      {
        heading: 'The Whole Oral Ecosystem',
        body: 'While toothbrush bristles focus on accessible tooth faces, oral cleanliness involves the gumline, tongue dorsum, palate, and interdental channels. Combining mechanical brushing, interdental cleaning, and liquid rinsing addresses the full mouth.',
      },
      {
        heading: 'Complementary Steps',
        body: 'Mouthwash is designed to complement—never substitute for—physical plaque disruption with a soft-bristled brush and floss.',
      },
    ],
  },
  {
    id: 'what-is-plaque',
    number: '02',
    title: 'What Is Plaque?',
    readingTime: '3 min read',
    category: 'Oral Science',
    summary:
      'Understand how a soft, sticky biofilm forms continuously on enamel and why consistent mechanical disruption matters.',
    sections: [
      {
        heading: 'Biofilm Formation',
        body: 'Dental plaque is a naturally occurring biofilm composed of salivary proteins, food residues, and oral microorganisms that adhere to tooth surfaces throughout the day.',
      },
      {
        heading: 'Why Daily Removal Matters',
        body: 'When plaque remains undisturbed along the gumline, minerals in saliva can harden it into calculus (tartar), which only a dental professional can remove.',
      },
    ],
  },
  {
    id: 'understanding-bad-breath',
    number: '03',
    title: 'Understanding Bad Breath',
    readingTime: '4 min read',
    category: 'Freshness',
    summary:
      'Explore common everyday contributors to halitosis—from tongue coating and dry mouth to post-meal odors.',
    sections: [
      {
        heading: 'Common Oral Sources',
        body: 'Most transient bad breath originates on the posterior tongue surface and between teeth, where trapped proteins break down into volatile sulfur compounds.',
      },
      {
        heading: 'Practical Daily Habits',
        body: 'Staying hydrated, cleaning the tongue gently, flossing daily, and rinsing thoroughly help keep oral surfaces clean. Persistent odor should be evaluated by a dentist or physician.',
      },
    ],
  },
  {
    id: 'gum-health',
    number: '04',
    title: 'The Importance of Gum Health',
    readingTime: '4 min read',
    category: 'Gum Care',
    summary:
      'Healthy gingival tissue anchors and protects teeth. Discover gentle habits that support your gumline every day.',
    sections: [
      {
        heading: 'The Gingival Margin',
        body: 'The seam where tooth meets gum requires careful attention without aggressive scrubbing. Soft bristles angled at 45 degrees and gentle daily flossing keep the margin clear.',
      },
      {
        heading: 'Signs to Discuss With a Dentist',
        body: 'Bleeding during brushing, persistent tenderness, or swelling warrant a professional dental examination rather than self-treatment.',
      },
    ],
  },
  {
    id: 'daily-routine',
    number: '05',
    title: 'Building a Daily Oral-Care Routine',
    readingTime: '3 min read',
    category: 'Habits',
    summary:
      'A sustainable morning and evening sequence that fits busy schedules while protecting enamel and gums.',
    sections: [
      {
        heading: 'Consistency Over Intensity',
        body: 'Two unhurried minutes of brushing twice daily, once-daily interdental cleaning, and an optional rinse step form a practical baseline.',
      },
      {
        heading: 'Timing Considerations',
        body: 'Ask your dentist whether to rinse immediately after brushing or at a separate time of day depending on your toothpaste and mouthwash actives.',
      },
    ],
  },
  {
    id: 'myths-and-facts',
    number: '06',
    title: 'Mouthwash Myths and Facts',
    readingTime: '4 min read',
    category: 'Education',
    summary:
      'Separating marketing misconceptions from realistic expectations about what oral rinses can and cannot do.',
    sections: [
      {
        heading: 'Myth: Stronger Burn Means Better Cleaning',
        body: 'Fact: Tingling intensity reflects flavor or solvent choice, not superior hygiene. Comfortably formulated rinses often encourage better daily consistency.',
      },
      {
        heading: 'Myth: Rinsing Can Replace Floss',
        body: 'Fact: Liquids flow around debris, but sticky interdental film still requires physical flossing or interdental brushing.',
      },
    ],
  },
  {
    id: 'how-mouthwash-works',
    number: '07',
    title: 'How Mouthwash Works',
    readingTime: '3 min read',
    category: 'Oral Science',
    summary:
      'How fluid dynamics carry solubilized actives and botanical flavors into spaces toothbrushes struggle to reach.',
    sections: [
      {
        heading: 'Fluid Dispersion',
        body: 'Swishing creates gentle hydraulic movement that washes loosened particles off smooth enamel, tongue papillae, and buccal mucosa.',
      },
      {
        heading: 'Formulation Role',
        body: 'Depending on verified label ingredients, rinses may deliver cosmetic breath freshening, fluoride support, or soothing moisture.',
      },
    ],
  },
  {
    id: 'understanding-ingredients',
    number: '08',
    title: 'Understanding Mouthwash Ingredients',
    readingTime: '5 min read',
    category: 'Transparency',
    summary:
      'How to read an oral-rinse ingredient label—from carrier water and humectants to buffers and flavoring.',
    sections: [
      {
        heading: 'Active vs. Supporting Ingredients',
        body: 'Active ingredients perform regulated functions when present at verified levels, while supporting ingredients maintain pH balance, clarity, and taste.',
      },
      {
        heading: 'Transparency First',
        body: 'Always inspect the final product packaging for full INCI/ingredient lists and potential allergen disclosures.',
      },
    ],
  },
  {
    id: 'brush-floss-rinse',
    number: '09',
    title: 'Brushing, Flossing and Rinsing',
    readingTime: '3 min read',
    category: 'Habits',
    summary: 'Understanding how each of the three daily pillars performs a distinct mechanical or fluid task.',
    sections: [
      {
        heading: 'Three Distinct Jobs',
        body: 'Brushing scrubs broad enamel planes, flossing disrupts tight contact points, and rinsing flushes loosened debris across the entire oral cavity.',
      },
      {
        heading: 'Order of Operations',
        body: 'Follow your dental hygienist’s advice and product label instructions for spacing rinse usage relative to fluoride toothpaste.',
      },
    ],
  },
  {
    id: 'limitations-of-mouthwash',
    number: '10',
    title: 'Understanding the Limitations of Mouthwash',
    readingTime: '4 min read',
    category: 'Responsible Care',
    summary:
      'An honest guide to when mouthwash helps—and when you need professional dental care instead.',
    sections: [
      {
        heading: 'Not a Substitute for Dental Care',
        body: 'No mouthwash can remove hardened tartar, repair deep tooth decay, or cure periodontal disease.',
      },
      {
        heading: 'When to See a Professional',
        body: 'Schedule regular dental checkups and seek prompt professional care for toothache, bleeding gums, sores that do not heal, or chronic dry mouth.',
      },
    ],
  },
];

export interface FaqItem {
  id: string;
  category: 'General' | 'Usage & Safety' | 'Ingredients' | 'Purchasing';
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'General',
    question: 'What is this mouthwash designed for?',
    answer:
      'AquaSalivacare is positioned as an all-rounder daily oral rinse designed to complement brushing and flossing, flush loose debris, hydrate soft tissues, and leave a fresh oral finish.',
  },
  {
    id: 'faq-2',
    category: 'General',
    question: 'What makes it an all-rounder mouthwash?',
    answer:
      'It addresses multiple routine priorities—whole-mouth rinsing, breath freshness, moisture balance, gumline comfort, and daily hygiene support—in one balanced bottle.',
  },
  {
    id: 'faq-3',
    category: 'Usage & Safety',
    question: 'How should I use it?',
    answer:
      'Measure 20 ml using the dosing cap, swish thoroughly around your mouth for 30 seconds, and spit out completely. Do not swallow.',
  },
  {
    id: 'faq-4',
    category: 'Usage & Safety',
    question: 'How often should I use it?',
    answer:
      'Use twice daily after brushing and flossing, or as advised by your dentist.',
  },
  {
    id: 'faq-5',
    category: 'Usage & Safety',
    question: 'Can I use it every day?',
    answer:
      'Yes. AquaSalivacare is designed for routine daily oral care when used as directed on the bottle label.',
  },
  {
    id: 'faq-6',
    category: 'Ingredients',
    question: 'Does it contain alcohol?',
    answer:
      'No. AquaSalivacare is 0% alcohol, formulated to avoid harsh stinging or mucosal dryness.',
  },
  {
    id: 'faq-7',
    category: 'Ingredients',
    question: 'What are the ingredients?',
    answer:
      'Purified Deionized Aqua, Plant-Derived Glycerin, Xylitol, Zinc Ion Complex, Cold-Pressed Botanical Spearmint Oil, and Sodium Citrate pH Buffer System.',
  },
  {
    id: 'faq-8',
    category: 'Usage & Safety',
    question: 'Can children use it?',
    answer:
      'Recommended for adults and children aged 12 and older. Supervise younger users if advised by a dentist and ensure the rinse is never swallowed.',
  },
  {
    id: 'faq-9',
    category: 'General',
    question: 'Does it replace brushing?',
    answer:
      'No. Mouthwash never replaces brushing your teeth with a toothbrush. Mechanical brushing is essential to physically remove plaque biofilm.',
  },
  {
    id: 'faq-10',
    category: 'General',
    question: 'Does it replace flossing?',
    answer:
      'No. Liquid rinsing cannot replace dental floss or interdental brushes for physically disrupting tight biofilm between teeth.',
  },
  {
    id: 'faq-11',
    category: 'Usage & Safety',
    question: 'Can I use it with sensitive teeth or gums?',
    answer:
      'Because AquaSalivacare is alcohol-free and buffered to a neutral pH, it is crafted for gentle mucosal comfort. If you experience ongoing sensitivity, consult your dentist.',
  },
  {
    id: 'faq-12',
    category: 'Usage & Safety',
    question: 'What should I do if irritation occurs?',
    answer:
      'Discontinue use immediately, rinse your mouth with plain water, and consult a dentist or healthcare professional if irritation persists.',
  },
  {
    id: 'faq-13',
    category: 'Purchasing',
    question: 'Where can I purchase it?',
    answer:
      'You can order AquaSalivacare directly from the Shop section on this page or submit a retail availability inquiry below.',
  },
  {
    id: 'faq-14',
    category: 'Purchasing',
    question: 'What is its shelf life?',
    answer:
      '24 months sealed from the manufacturing batch date, and 6 months after opening (PAO) when stored tightly capped.',
  },
  {
    id: 'faq-15',
    category: 'Usage & Safety',
    question: 'How should it be stored?',
    answer:
      'Keep the cap tightly closed, store at cool room temperature away from direct sunlight, and keep out of reach of children.',
  },
];

export function validateNewsletterEmail(email: string): { valid: boolean; error?: string } {
  const trimmed = email.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter an email address.' };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }
  return { valid: true };
}

export function validateInquiryForm(input: {
  name: string;
  email: string;
  inquiryType: string;
  message: string;
}): { valid: boolean; error?: string } {
  if (!input.name.trim()) {
    return { valid: false, error: 'Please provide your name.' };
  }
  const emailCheck = validateNewsletterEmail(input.email);
  if (!emailCheck.valid) {
    return emailCheck;
  }
  if (!input.inquiryType.trim()) {
    return { valid: false, error: 'Please select an inquiry type.' };
  }
  if (input.message.trim().length < 5) {
    return { valid: false, error: 'Please add a short message (at least 5 characters).' };
  }
  return { valid: true };
}
