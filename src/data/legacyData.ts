export type AccentColor = 'teal' | 'gold' | 'sage' | 'sky' | 'rose' | 'navy';

export interface CharityPartner {
  name: string;
  rating: string;
  shortRating: string;
  mission: string;
}

export interface CauseCategory {
  id: string;
  name: string;
  shortName: string;
  accent: AccentColor;
  tagline: string;
  cardMotto: string;
  image: string;
  callingLine: string;
  charities: CharityPartner[];
}

export interface LegacyFormState {
  husband: string;
  wife: string;
  lastname: string;
  children: string;
  grandchildren: string;
  pets: string;
  storyHusband: string;
  storyWife: string;
  mission: string;
  beliefs: string;
  values: string;
  grandmessage: string;
  causes: string[];
  customCoverPhoto?: string; // Optional local data URL (100% private in browser)
}

export const EXTERNAL_LINKS = {
  theDream: 'https://renewalsforlifestyle.com',
  dbrFastStart: 'https://dreamsfaststart.com',
  liveTo100: 'https://renewalsforlifestyle.com',
  williamsStudy: 'https://100oldest.pro/williams-group-study',
  samplePdf: './Bobby_Family_Legacy_Illustrated_Edition.pdf',
  sampleDocx: './Bobby_Family_Legacy_Sample.docx',
  aiGenieDatabase: 'https://aigeniedatabase.com/',
  dbrConnectCards: 'https://dbrconnectcards.site/',
};

export const REPORT_IMAGES = {
  coverSunset: './assets/report/cover-family-sunset.jpg',
  foundersCouplePets: './assets/report/founders-couple.jpg',
  foundersCoupleGeneral: './assets/report/founders-couple-general.jpg',
  estateOakTree: './assets/report/estate-oak-tree.jpg',
  familyStewardsBoard: './assets/report/family-stewards-board.jpg',
};

export const HERO_PILLARS = [
  {
    id: 'freedom',
    symbol: '◎',
    pillar: 'Create Freedom',
    subtitle: 'Design the legacy first — before the money arrives.',
    image: './assets/photos/legacy-banner.webp',
    caption: 'What Will Your Family Remember You Built? — Dreams Business Resources Legacy Program',
  },
  {
    id: 'generations',
    symbol: '◈',
    pillar: 'Build Generations',
    subtitle: 'Address the 95% governance gap across 3+ generations.',
    image: './assets/photos/multigenerational.webp',
    caption: 'Multigenerational stewardship guided by shared values and annual family boards',
  },
  {
    id: 'legacy',
    symbol: '◉',
    pillar: 'Leave a Legacy',
    subtitle: 'Your own words, illustrated & signed for your children & grandchildren.',
    image: './assets/photos/family-beach-sunset.webp',
    caption: 'Warm, permanent family declaration funding the causes closest to your heart',
  },
  {
    id: 'purpose',
    symbol: '∞',
    pillar: 'Live Purposefully',
    subtitle: 'Residual income funds your mission long after you stop working.',
    image: './assets/photos/family-silhouette.webp',
    caption: 'Real wealth is mission, family, and time — sustained perpetually',
  },
];

export const WILLIAMS_STATS: { value: string; label: string; accent: AccentColor }[] = [
  { value: '70%', label: 'Lose Wealth by Gen 2', accent: 'rose' },
  { value: '90%', label: 'Lose It by Gen 3', accent: 'gold' },
  { value: '5%', label: 'Fail from Bad Investments', accent: 'sky' },
  { value: '95%', label: 'Our Structure Addresses', accent: 'teal' },
];

export const PUBLIC_BENCHMARKS = [
  {
    id: 'cerulli',
    stat: '$124T',
    label: 'U.S. Wealth Transfer Through 2048',
    detail:
      'Cerulli Associates projects $105T flowing to heirs and $18T directly to charity through 2048 — and 89% of wealth firms cite structured family meetings as the #1 retention practice.',
    sourceLabel: 'Cerulli Associates Report',
    sourceUrl:
      'https://www.cerulli.com/press-releases/cerulli-anticipates-124-trillion-in-wealth-will-transfer-through-2048',
  },
  {
    id: 'giving-usa',
    stat: '$617.2B',
    label: 'Record U.S. Charitable Giving (2025)',
    detail:
      'Surpassed $600B for the first time (+5.7% YoY). Individual donors gave $394.2B (64%), foundations $117.15B, and charitable bequests jumped +19.7% to $62.19B.',
    sourceLabel: 'Giving USA 2026 · IU Lilly School',
    sourceUrl:
      'https://philanthropy.indianapolis.iu.edu/news-events/news/_news/2026/giving-usa-report-2026.html',
  },
  {
    id: 'pew-wills',
    stat: '32%',
    label: 'U.S. Adults With a Written Will',
    detail:
      'Pew Research Center (8,750 U.S. adults) found most families wait until their 70s (66%) to formalize legacy documents — while 43% without a plan say they simply never got started.',
    sourceLabel: 'Pew Research Center (Nov. 2025)',
    sourceUrl:
      'https://www.pewresearch.org/social-trends/2025/11/06/experiences-with-estate-planning-and-discussing-end-of-life-preferences/',
  },
];

export const CARING_BENCHMARK = {
  summary:
    'Caring.com’s 2025 Wills & Estate Planning Study confirms 43% of adults without written legacy plans simply "haven’t gotten around to it" — and parents with children at home are among the largest unaddressed groups. Starting with a complimentary 8-minute Illustrated Family Legacy Package breaks procrastination immediately.',
  sourceLabel: 'Caring.com 2025 Wills Study',
  sourceUrl: 'https://www.caring.com/resources/wills-survey',
};

export const THREE_DOCUMENTS: {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  image: string;
  accent: AccentColor;
  points: string[];
}[] = [
  {
    id: 'founders-letter',
    num: 'Document 1 of 3',
    title: "The Founder's Letter",
    subtitle:
      'A permanent, illustrated declaration of why your family built wealth — written to your children and grandchildren in your own voice.',
    image: './assets/photos/family-silhouette.webp',
    accent: 'teal',
    points: [
      'Your personal origin story & portraits',
      'Your calling to the causes you protect',
      'Custodian vs. Steward generational charter',
      'Your spiritual & philosophical foundation',
      'Gold-ruled keepsake signature block',
    ],
  },
  {
    id: 'charitable-partners',
    num: 'Document 2 of 3',
    title: 'Charitable Partners Addendum',
    subtitle:
      'Your color-coded roadmap for generational giving — all 15 top-rated organizations in each of your two chosen cause categories.',
    image: './assets/photos/family-beach-sunset.webp',
    accent: 'gold',
    points: [
      '8 cause categories with golden-hour art',
      'All 15 top-rated charities per category',
      'Charity Navigator & CharityWatch ratings',
      'Mission summaries for future stewards',
      'Updatable by board vote annually',
    ],
  },
  {
    id: 'master-blueprint',
    num: 'Document 3 of 3',
    title: 'Master Blueprint',
    subtitle:
      'The complete 5-layer visual wealth-to-philanthropy architecture ensuring your fortune outlasts your lifetime.',
    image: './assets/photos/luxury-villa.webp',
    accent: 'sky',
    points: [
      'Visual 5-layer legacy engine diagram',
      '3-phase family office build sequence',
      'Four operating responsibilities grid',
      '5 historical cautionary family tales',
      'Williams Group wealth-retention blueprint',
    ],
  },
];

export const FIVE_LAYERS: {
  layer: string;
  name: string;
  role: string;
  accent: AccentColor;
  summary: string;
  highlights: string[];
}[] = [
  {
    layer: 'LAYER 1',
    name: 'The Engine — DBR Residual Income',
    role: 'Primary Wealth-Building Business',
    accent: 'teal',
    summary:
      'Dreams Business Resources / Dreams Insurance Solutions generates recurring, compounding commissions that continue whether you are working or not.',
    highlights: [
      'B2B health benefits & Section 125 / Quantum Plan',
      'FICA Tip Tax Credits & R&D Payroll Tax Credits',
      'AI & Technology business leverage solutions',
    ],
  },
  {
    layer: 'LAYER 2',
    name: 'Wealth Accumulation & Tax Strategy',
    role: 'Personal Portfolio + Donor Advised Fund',
    accent: 'gold',
    summary:
      'Coordinates long-term growth and tax efficiency across personal holdings while feeding a Fidelity or Schwab Donor Advised Fund ($5K minimum).',
    highlights: [
      'Real estate, Flexplan, IUL, Whole Life & Indexed Annuities',
      'High-income-year tax-deductible DAF contributions',
      'Tax-free charitable compounding feeding your foundation',
    ],
  },
  {
    layer: 'LAYER 3',
    name: 'The Philanthropic Dynasty',
    role: 'Private Family Foundation',
    accent: 'sage',
    summary:
      'Your permanent philanthropic vehicle designed so endowment principal is never depleted — only returns fund annual impact forever.',
    highlights: [
      '7–8% target endowment return with 5% annual payout rule',
      'Board governed by your children & inducted grandchildren',
      'Mission locked to your family’s chosen causes in perpetuity',
    ],
  },
  {
    layer: 'LAYER 4',
    name: 'Annual Grant Deployment',
    role: 'Cause #1 & Cause #2 Partners',
    accent: 'sky',
    summary:
      'Directs annual foundation distributions to your vetted list of top-rated charities in your two chosen causes, reviewed by board vote each year.',
    highlights: [
      'Top 15 independently rated charities per cause category',
      'Charity Navigator & CharityWatch due diligence criteria',
      'Clear stewardship mandate for every future generation',
    ],
  },
  {
    layer: 'LAYER 5',
    name: 'Family Office Operating System',
    role: 'Enduring Governance & Administration',
    accent: 'rose',
    summary:
      'Unifies investment management, tax & legal compliance, family meetings, and grant administration under one clear operating cadence.',
    highlights: [
      'Investment management & 5% payout rule execution',
      'Estate planning, trust structures & Form 990-PF compliance',
      'Annual family board meetings & next-gen stewardship education',
    ],
  },
];

export const BUILD_PHASES: {
  phase: string;
  phaseShort: string;
  threshold: string;
  title: string;
  accent: AccentColor;
  detail: string;
  reportDetail: string;
}[] = [
  {
    phase: 'PHASE 1 · NOW',
    phaseShort: 'PHASE 1',
    threshold: 'NOW',
    title: 'Virtual Family Office',
    accent: 'teal',
    detail:
      'Assemble your CPA, estate attorney, and fee-only investment advisor. Open a Donor Advised Fund at Fidelity or Schwab ($5K min) and finalize your 3 Legacy Documents.',
    reportDetail:
      'Assemble a CPA, estate attorney and fee-only investment advisor. Explore a donor-advised fund (draft example: Fidelity or Schwab, $5K contribution; confirm sponsor minimums).',
  },
  {
    phase: 'PHASE 2 · $2M–$5M',
    phaseShort: 'PHASE 2',
    threshold: '$2M - $5M',
    title: 'Multi-Family Office',
    accent: 'gold',
    detail:
      'Engage a Multi-Family Office for full cross-entity coordination. Formally establish your Family Foundation, fund the endowment, and launch annual family board meetings.',
    reportDetail:
      'Explore a multi-family office for coordination. Formalize the family foundation if appropriate, fund the endowment and start annual board meetings.',
  },
  {
    phase: 'PHASE 3 · $10M+',
    phaseShort: 'PHASE 3',
    threshold: '$10M+',
    title: 'Single Family Office',
    accent: 'sky',
    detail:
      'Dedicated team and infrastructure unifying investment, legal, philanthropy, and lifestyle management under one roof — dynasty fully operational.',
    reportDetail:
      "Evaluate dedicated infrastructure and staff for investment, legal, philanthropy and lifestyle management as the family's complexity grows.",
  },
];

export const CAUTIONARY_TALES = [
  {
    family: 'The Vanderbilts',
    era: 'Railroad Empire · 1800s · Equiv. $200B+ Today',
    shortEra: 'Railroad fortune',
    lesson:
      'No shared governance, no written mission. Heirs built 13 mansions and spent lavishly. At a 1973 reunion of 120 descendants, not a single one remained a millionaire — gone in four generations.',
    reportLesson:
      'Lavish spending and lack of shared governance illustrate the risk of a legacy without a common purpose.',
  },
  {
    family: 'The Astors',
    era: 'Manhattan Real Estate Empire · 1800s',
    shortEra: 'Real estate empire',
    lesson:
      'Once the wealthiest family in America, yet inheritance disputes and legal battles fragmented the estate because no shared family governance or written stewardship charter bound the generations.',
    reportLesson:
      'Inheritance disputes and legal battles are a reminder to establish clear decision-making and governance.',
  },
  {
    family: 'The Hartfords',
    era: 'A&P Grocery Chain · 1900s',
    shortEra: 'A&P grocery fortune',
    lesson:
      'Largest U.S. retailer until 1965. Unprepared heirs spent generously on failed vanity ventures and the historic family enterprise eventually closed after 156 years.',
    reportLesson:
      'Succession and preparation matter when heirs inherit a business or substantial wealth.',
  },
  {
    family: 'The Gucci family',
    era: 'Luxury Fashion House · 1900s',
    shortEra: 'Luxury fashion',
    lesson:
      'Bitter sibling lawsuits and family conflict tore ownership apart until the family sold all shares and retained zero ownership of the brand bearing their name.',
    reportLesson:
      'Family conflict and ownership changes illustrate the importance of aligned expectations and succession.',
  },
  {
    family: 'The Stroh family',
    era: 'Brewing Empire · 1900s',
    shortEra: 'Brewing empire',
    lesson:
      'A $700M fortune built over 150 years eroded within a single generation after aggressive debt-fueled expansion and concentrated business risk.',
    reportLesson:
      'Poor strategic decisions and concentrated business risk can erode a multigenerational fortune.',
  },
];

export const HOW_IT_WORKS_STEPS: {
  step: string;
  title: string;
  text: string;
  accent: AccentColor;
}[] = [
  {
    step: '01',
    title: 'Answer the Questions',
    text: 'Our guided 5-step wizard walks you through thoughtful, warm prompts about your family, stories, beliefs, and chosen causes.',
    accent: 'teal',
  },
  {
    step: '02',
    title: 'Preview Your Illustrated Book',
    text: 'Instantly flip through your full-color 12-page Illustrated Legacy Edition right in your browser — complete with photography, badges, and diagrams.',
    accent: 'gold',
  },
  {
    step: '03',
    title: 'Personalize Every Detail',
    text: 'Refine your family names, heartfelt stories, causes, or even upload your own family cover photo. Optionally expand in Claude AI with one click.',
    accent: 'sage',
  },
  {
    step: '04',
    title: 'Download, Print & Keep Forever',
    text: 'Export a crisp full-color Illustrated PDF, print directly in full color, or download an illustrated Word (.DOCX) copy — 100% complimentary.',
    accent: 'sky',
  },
];

export const LIFESTYLE_GALLERY = [
  {
    src: './assets/photos/family-silhouette.webp',
    alt: 'Family holding hands walking toward golden sunset',
  },
  {
    src: './assets/photos/multigenerational.webp',
    alt: 'Grandparents smiling with children and grandchildren',
  },
  {
    src: './assets/photos/infinity-pool.webp',
    alt: 'Peaceful oceanfront family retreat at twilight',
  },
  {
    src: './assets/photos/luxury-mansion.webp',
    alt: 'Generational family estate illuminated at dusk',
  },
  {
    src: './assets/photos/pool-sunset.webp',
    alt: 'Golden sunset reflection over family gathering terrace',
  },
];

export const CAUSE_CATEGORIES: CauseCategory[] = [
  {
    id: 'animal-welfare',
    name: 'Animal Welfare',
    shortName: 'Animal Welfare',
    accent: 'teal',
    tagline: 'Protecting companion animals, endangered wildlife, and marine ecosystems.',
    cardMotto: 'A voice for creatures that depend on us.',
    image: './assets/report/cause-animal-welfare.jpg',
    callingLine: 'creatures who give unconditional love and cannot speak for themselves',
    charities: [
      {
        name: 'Wildlife Conservation Network',
        rating: '4-Star · 100/100',
        shortRating: '4-star 100/100',
        mission:
          '100% of designated donations go directly to field conservation. Operating costs covered separately. Perfect 100/100 Charity Navigator score.',
      },
      {
        name: 'Animal Welfare Institute (AWI)',
        rating: '4-Star · A+ CharityWatch',
        shortRating: '4-star A+',
        mission:
          'A+ CharityWatch. Program expense ratio over 90%. Legislative focus — helped pass the Animal Welfare Act. Fights factory farms, lab cruelty & wildlife trade.',
      },
      {
        name: 'World Wildlife Fund (WWF)',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Conserves endangered species globally, combats wildlife markets, protects critical habitat across nearly 100 countries. Platinum GuideStar seal.',
      },
      {
        name: 'Best Friends Animal Society',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          '57% of all US shelters are now no-kill due to their efforts. Partners with 4,200+ rescue organizations nationwide.',
      },
      {
        name: 'Sea Shepherd Conservation Society',
        rating: '4-Star · Direct Impact',
        shortRating: '4-star',
        mission:
          'Direct intervention at sea — physically stops poaching, not just raises awareness. One of the most impactful marine protection organizations operating today.',
      },
      {
        name: 'Oceana',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Protected nearly 4.5 million square miles of ocean. Won 300+ laws protecting marine life. Fights overfishing, plastic pollution, and habitat destruction.',
      },
      {
        name: 'PetSmart Charities',
        rating: '4-Star · High Ratio',
        shortRating: '4-star',
        mission:
          'Largest funder of animal welfare in North America. Facilitated 10 million+ pet adoptions. Near 100% program ratio.',
      },
      {
        name: 'Farm Sanctuary',
        rating: '4-Star · Advocacy',
        shortRating: '4-star',
        mission:
          'First US organization dedicated to combating factory farm abuses. Rescue operations plus systemic legislative advocacy.',
      },
      {
        name: 'Big Dog Ranch Rescue',
        rating: '4-Star · No-Kill',
        shortRating: '4-star',
        mission:
          "One of the largest no-kill dog rescues in the US. Directly aligned with any family's love of rescued dogs.",
      },
      {
        name: 'Mercy for Animals',
        rating: '4-Star · Effective',
        shortRating: '4-star',
        mission:
          'Corporate campaign powerhouse — pushes major food companies to adopt better animal welfare standards. Highly effective per dollar.',
      },
      {
        name: 'ASPCA',
        rating: '4-Star · National',
        shortRating: '4-star',
        mission:
          "America's oldest animal protection organization. Rescue operations, anti-cruelty enforcement, and national legislative advocacy.",
      },
      {
        name: 'Humane Society of the United States',
        rating: '4-Star · Legislative',
        shortRating: '4-star',
        mission:
          'Fights puppy mills, factory farms, and animal testing at the legislative level.',
      },
      {
        name: 'Alley Cat Allies',
        rating: '4-Star · Community',
        shortRating: '4-star',
        mission:
          'National leader in feral and stray cat advocacy. Trap-Neuter-Return programs across America.',
      },
      {
        name: 'Center for Great Apes',
        rating: '4-Star · 99/100',
        shortRating: '4-star 99/100',
        mission:
          'Only accredited orangutan sanctuary in the US. Protects endangered orangutans and chimpanzees. 99/100 Charity Navigator.',
      },
      {
        name: 'Vital Ground Foundation',
        rating: '4-Star · 100/100',
        shortRating: '4-star 100/100',
        mission:
          '620,000+ acres of grizzly bear habitat preserved since 1990. Perfect 100/100 Charity Navigator score.',
      },
    ],
  },
  {
    id: 'child-protection',
    name: 'Child Protection',
    shortName: 'Child Protection',
    accent: 'gold',
    tagline: 'Defending vulnerable children with safe homes, advocacy, and trauma healing.',
    cardMotto: 'A shield for children who need someone in their corner.',
    image: './assets/report/cause-child-protection.jpg',
    callingLine: 'vulnerable children who deserve safety, healing, and champions in their corner',
    charities: [
      {
        name: 'Operation Underground Railroad (O.U.R.)',
        rating: '4-Star · 100/100',
        shortRating: '4-star 100/100',
        mission:
          '100% Charity Navigator. 1,000+ operations in 40 countries. 6,000+ victims rescued, 4,000+ traffickers arrested.',
      },
      {
        name: 'International Justice Mission (IJM)',
        rating: '4-Star · High Impact',
        shortRating: '4-star',
        mission:
          'Rescues victims of trafficking and modern slavery. Protects survivors and prosecutes traffickers globally.',
      },
      {
        name: 'PACT — Protect All Children from Trafficking',
        rating: '4-Star · 99/100',
        shortRating: '4-star 99/100',
        mission:
          "World's largest network ending child sexual exploitation. 99% Charity Navigator finance score.",
      },
      {
        name: 'Save the Children',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          '4-star Charity Navigator, Platinum GuideStar. Holistic approach tackling root causes of child trafficking in 100+ countries.',
      },
      {
        name: 'GoodWeave',
        rating: '4-Star · 100/100',
        shortRating: '4-star 100/100',
        mission:
          '100% Charity Navigator. Founded by Nobel Peace Prize winner. Ends child and forced labor in global supply chains.',
      },
      {
        name: 'Our Rescue',
        rating: '4-Star · Field Ops',
        shortRating: '4-star',
        mission:
          'Active field operations. Real-time boots-on-the-ground rescue work for trafficking victims worldwide.',
      },
      {
        name: 'Love146',
        rating: '4-Star · Survivor Care',
        shortRating: '4-star',
        mission:
          'Named for a child victim. Focused on long-term survivor restoration — rescue and deep healing.',
      },
      {
        name: 'The Exodus Road',
        rating: '4-Star · Field Rescue',
        shortRating: '4-star',
        mission:
          'Uses trained investigators and technology to find and free trafficking victims globally.',
      },
      {
        name: 'Free the Slaves',
        rating: '4-Star · Systemic',
        shortRating: '4-star',
        mission:
          'Science-based, community-driven model. Brings entire communities from slavery to freedom systemically.',
      },
      {
        name: 'Sentinel Foundation',
        rating: '4-Star · Rescue Ops',
        shortRating: '4-star',
        mission:
          'Former CIA and military operators targeting traffickers, protecting children, and training law enforcement globally.',
      },
      {
        name: "Children's Defense Fund",
        rating: '4-Star · Advocacy',
        shortRating: '4-star',
        mission:
          "America's largest child advocacy organization. Works on poverty, health, education, and safety for children in need.",
      },
      {
        name: 'UNICEF USA',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          "Works in 190+ countries to protect children's rights, health, and education. Among the most efficient international aid organizations.",
      },
      {
        name: 'Child Welfare League of America',
        rating: '4-Star · National',
        shortRating: '4-star',
        mission:
          "Nation's oldest child welfare organization. Policy advocacy and direct service to protect children from abuse and neglect.",
      },
      {
        name: 'Darkness to Light',
        rating: '4-Star · Prevention',
        shortRating: '4-star',
        mission:
          'Focuses on preventing child sexual abuse through education, training, and advocacy. 4-star Charity Navigator.',
      },
      {
        name: 'National Center for Missing & Exploited Children',
        rating: '4-Star · Platinum',
        shortRating: '4-star',
        mission:
          'US clearinghouse for missing children. Works with law enforcement on recovery and prevention nationwide.',
      },
    ],
  },
  {
    id: 'veterans',
    name: 'Veterans',
    shortName: 'Veterans & Military',
    accent: 'sky',
    tagline: 'Honoring military families with housing, transition care, and medical support.',
    cardMotto: 'Standing behind those who stood on the line for us.',
    image: './assets/report/cause-veterans.jpg',
    callingLine: 'service members, veterans, and military families who sacrificed for our freedom',
    charities: [
      {
        name: 'Fisher House Foundation',
        rating: '4-Star · A+ CharityWatch',
        shortRating: '4-star A+',
        mission:
          'Provides free comfort homes where military and veteran families stay close while loved ones receive treatment at VA and military hospitals.',
      },
      {
        name: 'Homes For Our Troops',
        rating: '4-Star · A CharityWatch',
        shortRating: '4-star A',
        mission:
          'Builds and donates specially adapted, mortgage-free custom homes nationwide for severely injured post-9/11 veterans.',
      },
      {
        name: 'Gary Sinise Foundation',
        rating: '4-Star · A CharityWatch',
        shortRating: '4-star A',
        mission:
          'Supports veterans, first responders, and Gold Star families with adapted smart homes, mobility gear, and community outreach.',
      },
      {
        name: "Semper Fi & America's Fund",
        rating: '4-Star · A+ CharityWatch',
        shortRating: '4-star A+',
        mission:
          'Delivers personalized bedside, financial, housing-modification, and lifetime recovery assistance across all U.S. Armed Forces branches.',
      },
      {
        name: 'Intrepid Fallen Heroes Fund',
        rating: '4-Star · A+ CharityWatch',
        shortRating: '4-star A+',
        mission:
          'Funds Intrepid Spirit Centers treating traumatic brain injury (TBI) and post-traumatic stress for military personnel.',
      },
      {
        name: 'Operation Homefront',
        rating: '4-Star · High Impact',
        shortRating: '4-star',
        mission:
          'Provides critical financial relief, transitional housing, and permanent homes to build strong, stable military families.',
      },
      {
        name: 'Bob Woodruff Foundation',
        rating: '4-Star · A- CharityWatch',
        shortRating: '4-star A-',
        mission:
          'Invests in vetted local programs supporting veteran mental health, housing stability, food security, and civilian transition.',
      },
      {
        name: 'Hope For The Warriors',
        rating: '4-Star · A CharityWatch',
        shortRating: '4-star A',
        mission:
          'Provides clinical wellness, career transition, individualized case management, and family resilience programs for veterans.',
      },
      {
        name: 'National Military Family Association',
        rating: '4-Star · A- CharityWatch',
        shortRating: '4-star A-',
        mission:
          'Delivers military spouse scholarships, Operation Purple youth camps, and advocacy protecting military family benefits.',
      },
      {
        name: 'Student Veterans of America',
        rating: '4-Star · A- CharityWatch',
        shortRating: '4-star A-',
        mission:
          'Empowers veterans pursuing higher education through campus chapters, scholarships, leadership development, and career placement.',
      },
      {
        name: 'Veterans Community Project',
        rating: '4-Star · A CharityWatch',
        shortRating: '4-star A',
        mission:
          'Eliminates veteran homelessness with tiny-home villages paired with wraparound healthcare, job placement, and permanent housing support.',
      },
      {
        name: 'Wounded Warriors Family Support',
        rating: '4-Star · A CharityWatch',
        shortRating: '4-star A',
        mission:
          'Provides mobility-adapted vehicles, family respite retreats, and caregiver support for families of combat-wounded veterans.',
      },
      {
        name: 'The Mission Continues',
        rating: '4-Star · B+ CharityWatch',
        shortRating: '4-star B+',
        mission:
          'Mobilizes veterans into community service platoons revitalizing underserved neighborhoods while renewing purpose after service.',
      },
      {
        name: 'Folds of Honor',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Awards educational scholarships to spouses and children of fallen or disabled U.S. service members and first responders.',
      },
      {
        name: 'Team Rubicon',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Pairs the leadership and skills of military veterans with disaster response teams to serve communities struck by crisis.',
      },
    ],
  },
  {
    id: 'environment',
    name: 'Environment',
    shortName: 'Environment',
    accent: 'sage',
    tagline: 'Preserving clean water, forests, coastlines, and natural heritage for future generations.',
    cardMotto: 'Guarding the forests, rivers, and wild places we inherit.',
    image: './assets/report/cause-environment.jpg',
    callingLine: 'the forests, rivers, oceans, and living ecosystems our descendants will inherit',
    charities: [
      {
        name: 'The Nature Conservancy',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Protects millions of acres of land and thousands of miles of rivers across all 50 U.S. states and 70+ nations using science-led conservation.',
      },
      {
        name: 'Natural Resources Defense Council (NRDC)',
        rating: '4-Star · A- CharityWatch',
        shortRating: '4-star A-',
        mission:
          'Combines scientific research and legal advocacy to safeguard clean air, safe drinking water, and endangered wildlife corridors.',
      },
      {
        name: 'Rainforest Trust',
        rating: '4-Star · 100/100',
        shortRating: '4-star 100/100',
        mission:
          'Purchases and permanently protects threatened tropical rainforests and endangered species habitats with local conservation partners.',
      },
      {
        name: 'The Conservation Fund',
        rating: '4-Star · A+ CharityWatch',
        shortRating: '4-star A+',
        mission:
          'Protects over 9 million acres of working forests, historic lands, and parks while balancing conservation with community vitality.',
      },
      {
        name: 'Surfrider Foundation',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Defends clean ocean water, healthy coastlines, plastic reduction, and public beach access through grassroots coastal chapters.',
      },
      {
        name: 'Clean Air Task Force',
        rating: '4-Star · High Efficiency',
        shortRating: '4-star',
        mission:
          'Drives high-leverage policy and clean-technology innovation reducing global air pollution and methane emissions with ~90% program ratio.',
      },
      {
        name: 'Rainforest Alliance',
        rating: '4-Star · Global',
        shortRating: '4-star',
        mission:
          'Trains over 1 million farms across 70+ countries in sustainable agriculture that protects tropical forests and rural livelihoods.',
      },
      {
        name: 'Trust for Public Land',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Creates parks, preserves working lands, and protects public green spaces so every family has safe access to nature.',
      },
      {
        name: 'Environmental Defense Fund (EDF)',
        rating: '4-Star · Science-Led',
        shortRating: '4-star',
        mission:
          'Pairs environmental economics with science to deliver practical clean-energy, ocean-fishery, and air-quality breakthroughs.',
      },
      {
        name: 'National Park Foundation',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Official philanthropic partner preserving trails, wildlife habitats, and historic treasures across America’s 400+ national park sites.',
      },
      {
        name: 'American Forests',
        rating: '4-Star · Heritage',
        shortRating: '4-star',
        mission:
          "America's oldest national forest conservation nonprofit restoring wildfire-damaged watersheds and planting resilient urban tree canopies.",
      },
      {
        name: 'Earthjustice',
        rating: '4-Star · A CharityWatch',
        shortRating: '4-star A',
        mission:
          'Premier nonprofit environmental law organization defending clean water, public lands, and endangered species in court at no cost to communities.',
      },
      {
        name: 'Conservation International',
        rating: '4-Star · Global',
        shortRating: '4-star',
        mission:
          'Protects irreplaceable biodiversity hotspots, coral reefs, and carbon-storing ecosystems in partnership with indigenous stewards.',
      },
      {
        name: 'Ocean Conservancy',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Leads global coastal cleanups, sustainable fishery policy, and science-based protection of marine wildlife and ocean health.',
      },
      {
        name: 'Arbor Day Foundation',
        rating: '4-Star · Reforestation',
        shortRating: '4-star',
        mission:
          'Has planted and distributed more than 500 million trees worldwide to restore degraded forests and cool urban neighborhoods.',
      },
    ],
  },
  {
    id: 'medical-research',
    name: 'Medical Research',
    shortName: 'Medical Research',
    accent: 'rose',
    tagline: 'Accelerating life-saving treatments, cures, and compassionate clinical breakthroughs.',
    cardMotto: 'Funding cures that give families more years together.',
    image: './assets/report/cause-medical-research.jpg',
    callingLine: 'patients and families waiting for life-saving cures and medical breakthroughs',
    charities: [
      {
        name: 'Cancer Research Institute',
        rating: '4-Star · A CharityWatch',
        shortRating: '4-star A',
        mission:
          'Funds pioneering immunotherapy research harnessing the human immune system to detect, target, and defeat all types of cancer.',
      },
      {
        name: 'Michael J. Fox Foundation',
        rating: '4-Star · High Efficiency',
        shortRating: '4-star',
        mission:
          "Directs high-velocity research funding into Parkinson's disease clinical trials, biomarker discovery, and improved therapies.",
      },
      {
        name: "Alzheimer's Drug Discovery Foundation",
        rating: '4-Star · 100% Research',
        shortRating: '4-star 100%',
        mission:
          "100% of every public donation funds clinical trials aimed at preventing, slowing, and treating Alzheimer's and related dementias.",
      },
      {
        name: 'American Heart Association',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Largest nonprofit funder of cardiovascular and stroke science improving longevity and emergency cardiac care for families.',
      },
      {
        name: 'Breast Cancer Research Foundation',
        rating: '4-Star · A+ CharityWatch',
        shortRating: '4-star A+',
        mission:
          'Sustains hundreds of leading scientific investigators worldwide dedicated to preventing and curing breast cancer.',
      },
      {
        name: "St. Jude Children's Research Hospital",
        rating: '4-Star · Top Rated',
        shortRating: '4-star Platinum',
        mission:
          'Advances pediatric cancer and catastrophic-disease cures freely shared worldwide while ensuring families never receive a bill.',
      },
      {
        name: 'Against Malaria Foundation',
        rating: '4-Star · 100% Program',
        shortRating: '4-star 100%',
        mission:
          'GiveWell Top Charity funding insecticide-treated bednets with near-zero overhead to prevent malaria deaths in high-burden regions.',
      },
      {
        name: 'Partners In Health',
        rating: '4-Star · 90% Program',
        shortRating: '4-star',
        mission:
          'Builds permanent, community-based clinical health systems and trains local doctors delivering modern care to impoverished regions.',
      },
      {
        name: 'Doctors Without Borders (MSF)',
        rating: '4-Star · BBB Accredited',
        shortRating: '4-star',
        mission:
          'Delivers independent emergency surgical, epidemic, and maternal medical care across 70+ crisis-affected countries.',
      },
      {
        name: 'Damon Runyon Cancer Research Foundation',
        rating: '4-Star · 100% Research',
        shortRating: '4-star 100%',
        mission:
          '100% of donations directly fund bold, early-career cancer scientists — supporting 13 Nobel Laureates since founding.',
      },
      {
        name: 'Breakthrough T1D (formerly JDRF)',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Leads global Type 1 diabetes research advancing beta-cell therapies, automated insulin systems, and curative treatments.',
      },
      {
        name: 'Cystic Fibrosis Foundation',
        rating: '4-Star · High Impact',
        shortRating: '4-star',
        mission:
          'Pioneered venture philanthropy that produced transformative cystic fibrosis therapies more than doubling patient life expectancy.',
      },
      {
        name: 'Leukemia & Lymphoma Society',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Invests heavily in blood-cancer clinical trials, precision therapies, and direct financial assistance for patients and caregivers.',
      },
      {
        name: 'BrightFocus Foundation',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          "Funds innovative early-stage research into Alzheimer's disease, macular degeneration, and glaucoma to protect mind and sight.",
      },
      {
        name: 'Helen Keller International',
        rating: '4-Star · GiveWell Top',
        shortRating: '4-star Top',
        mission:
          'Delivers evidence-backed Vitamin A supplementation, vision care, and child nutrition programs reducing childhood mortality.',
      },
    ],
  },
  {
    id: 'education',
    name: 'Education',
    shortName: 'Education',
    accent: 'sky',
    tagline: 'Expanding scholarships, literacy, mentorship, and opportunity for young learners.',
    cardMotto: 'Opening doors of wisdom and opportunity for young minds.',
    image: './assets/report/cause-education.jpg',
    callingLine: 'young learners whose potential deserves books, mentors, and open doors',
    charities: [
      {
        name: 'DonorsChoose',
        rating: '4-Star · 100/100',
        shortRating: '4-star 100/100',
        mission:
          'Connects family foundations directly with verified public school teacher classroom projects — shipping supplies straight to schools.',
      },
      {
        name: 'Khan Academy',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Provides free, world-class math, science, and financial literacy education to over 150 million monthly learners in 50+ languages.',
      },
      {
        name: 'Room to Read',
        rating: '4-Star · 100/100',
        shortRating: '4-star 100/100',
        mission:
          'Builds foundational literacy libraries and supports girls’ secondary education and life-skills mentoring across underserved communities.',
      },
      {
        name: 'UNCF (United Negro College Fund)',
        rating: '4-Star · High Impact',
        shortRating: '4-star',
        mission:
          'Awards more than 10,000 college scholarships annually while strengthening 37 historic member colleges and universities.',
      },
      {
        name: 'Scholarship America',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Partners with families and communities to build enduring scholarship programs removing financial barriers to higher education.',
      },
      {
        name: 'First Book',
        rating: '4-Star · 96% Program',
        shortRating: '4-star 96%',
        mission:
          'Distributes brand-new books and essential classroom learning resources to educators serving children in low-income neighborhoods.',
      },
      {
        name: 'Pratham USA',
        rating: '4-Star · 89% Program',
        shortRating: '4-star',
        mission:
          'Scales the rigorously tested "Teaching at the Right Level" literacy and numeracy method reaching millions of children.',
      },
      {
        name: 'Big Brothers Big Sisters of America',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Creates professionally supported one-to-one youth mentoring relationships that boost graduation rates and lifelong confidence.',
      },
      {
        name: 'Junior Achievement USA',
        rating: '4-Star · Financial Lit',
        shortRating: '4-star',
        mission:
          'Equips K-12 students with practical financial literacy, entrepreneurship, and work-readiness skills through community mentors.',
      },
      {
        name: 'Boys & Girls Clubs of America',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Provides safe after-school tutoring, STEM programs, and character leadership across thousands of neighborhood clubs.',
      },
      {
        name: 'Reach Out and Read',
        rating: '4-Star · Early Lit',
        shortRating: '4-star',
        mission:
          'Integrates pediatric book-giving and parent reading guidance into routine well-child visits to build early brain development.',
      },
      {
        name: 'Pencils of Promise',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Builds safe school classrooms, trains teachers, and provides clean-water sanitation for rural students in developing regions.',
      },
      {
        name: 'Hispanic Scholarship Fund',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Empowers first-generation students and families with college readiness coaching, mentoring, and merit-based scholarships.',
      },
      {
        name: 'City Year',
        rating: '4-Star · High Impact',
        shortRating: '4-star',
        mission:
          'Places full-time AmeriCorps student-success coaches inside high-need public schools to tutor attendance, math, and reading.',
      },
      {
        name: 'Reading Is Fundamental (RIF)',
        rating: '4-Star · Literacy',
        shortRating: '4-star',
        mission:
          "America's largest children's literacy nonprofit putting free books and joyful reading engagement into the hands of young learners.",
      },
    ],
  },
  {
    id: 'hunger-relief',
    name: 'Hunger Relief',
    shortName: 'Hunger Relief',
    accent: 'gold',
    tagline: 'Nourishing families locally and worldwide with dignity and high-efficiency distribution.',
    cardMotto: 'Ensuring no child or neighbor goes to sleep hungry.',
    image: './assets/report/cause-hunger-relief.jpg',
    callingLine: 'hungry families, children, and seniors who deserve daily nourishment with dignity',
    charities: [
      {
        name: 'Feeding America',
        rating: '4-Star · 98% Program',
        shortRating: '4-star 98%',
        mission:
          'Nationwide network of 200 food banks and 60,000 community pantries rescuing food and delivering billions of meals to U.S. families.',
      },
      {
        name: 'World Central Kitchen',
        rating: '4-Star · Rapid Relief',
        shortRating: '4-star',
        mission:
          'First to the frontlines serving fresh, chef-prepared hot meals to families and responders recovering from disasters and crises.',
      },
      {
        name: 'Meals on Wheels America',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Combats senior hunger and isolation with daily nutritious home-delivered meals and warm wellness visits across America.',
      },
      {
        name: 'No Kid Hungry (Share Our Strength)',
        rating: '4-Star · High Impact',
        shortRating: '4-star',
        mission:
          'Expands school breakfast, summer meal sites, and community grocery support to end childhood hunger nationwide.',
      },
      {
        name: 'Action Against Hunger USA',
        rating: '4-Star · 89% Program',
        shortRating: '4-star',
        mission:
          'Treats and prevents life-threatening child malnutrition while strengthening clean water and agriculture in nearly 60 countries.',
      },
      {
        name: 'Heifer International',
        rating: '4-Star · Sustainable',
        shortRating: '4-star',
        mission:
          'Equips farming families with livestock, seeds, and training to achieve self-reliant food security and "pass on the gift" to neighbors.',
      },
      {
        name: 'Rise Against Hunger',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Engages community volunteers to package nutrient-dense meals powering school feeding programs and crisis relief globally.',
      },
      {
        name: 'Convoy of Hope',
        rating: '4-Star · 90% Program',
        shortRating: '4-star 90%',
        mission:
          'Provides children’s feeding initiatives, disaster food logistics, and sustainable agriculture reaching millions each year.',
      },
      {
        name: 'Food For The Poor',
        rating: '4-Star · High Ratio',
        shortRating: '4-star',
        mission:
          'Delivers emergency food aid, clean water wells, and self-sustaining agricultural projects across Latin America and the Caribbean.',
      },
      {
        name: 'World Food Program USA',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Supports the Nobel Peace Prize-winning World Food Programme delivering life-saving emergency rations in severe famine zones.',
      },
      {
        name: 'Midwest Food Bank',
        rating: '4-Star · 99% Program',
        shortRating: '4-star 99%',
        mission:
          'Rescues and distributes nutritious surplus food at zero cost to local nonprofit pantries and disaster relief sites with minimal overhead.',
      },
      {
        name: 'Blessings in a Backpack',
        rating: '4-Star · Youth Focus',
        shortRating: '4-star',
        mission:
          'Mobilizes communities to send weekend backpacks of kid-friendly food home every Friday for elementary students facing food insecurity.',
      },
      {
        name: 'City Harvest',
        rating: '4-Star · Food Rescue',
        shortRating: '4-star',
        mission:
          'Pioneered urban food rescue, recovering tens of millions of pounds of fresh produce and groceries for community soup kitchens.',
      },
      {
        name: 'Bread for the World Institute',
        rating: '4-Star · Policy',
        shortRating: '4-star',
        mission:
          'Conducts nonpartisan research and education equipping citizens and leaders to end domestic and global hunger permanently.',
      },
      {
        name: 'CARE USA',
        rating: '4-Star · Global Aid',
        shortRating: '4-star',
        mission:
          'Pairs emergency food security with climate-smart farming and village savings groups empowering rural families out of poverty.',
      },
    ],
  },
  {
    id: 'faith-community',
    name: 'Faith & Community',
    shortName: 'Faith & Community',
    accent: 'sage',
    tagline: 'Strengthening neighborhoods, family housing, disaster recovery, and compassionate service.',
    cardMotto: 'Building resilient neighborhoods anchored in love and service.',
    image: './assets/report/cause-faith-community.jpg',
    callingLine: 'neighbors, families, and communities strengthened through compassion and practical service',
    charities: [
      {
        name: 'Habitat for Humanity International',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Partners with hardworking families and volunteers to build safe, affordable homes that anchor multi-generational stability.',
      },
      {
        name: "Samaritan's Purse",
        rating: '4-Star · High Efficiency',
        shortRating: '4-star',
        mission:
          'Provides rapid disaster rebuilding, emergency field hospitals, clean water, and practical family relief worldwide.',
      },
      {
        name: 'Catholic Charities USA',
        rating: '4-Star · High Program',
        shortRating: '4-star',
        mission:
          'Serves millions of neighbors of all backgrounds with affordable housing, family counseling, disaster care, and food assistance.',
      },
      {
        name: 'Compassion International',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Partners with local community churches to deliver holistic child nutrition, healthcare, tutoring, and mentorship.',
      },
      {
        name: 'The Salvation Army',
        rating: '4-Star · Community Anchor',
        shortRating: '4-star',
        mission:
          'Operates neighborhood shelters, youth summer camps, family recovery centers, and emergency utility assistance nationwide.',
      },
      {
        name: 'World Vision',
        rating: '4-Star · Clean Water',
        shortRating: '4-star',
        mission:
          'Leading nongovernmental provider of clean drinking water in the developing world alongside child sponsorship and disaster relief.',
      },
      {
        name: 'ShelterBox USA',
        rating: '4-Star · 100/100',
        shortRating: '4-star 100/100',
        mission:
          'Delivers emergency family shelter tents, solar lights, water filters, and rebuilding tools to families displaced by disaster.',
      },
      {
        name: 'Ronald McDonald House Charities',
        rating: '4-Star · Platinum',
        shortRating: '4-star Platinum',
        mission:
          'Keeps families with seriously ill children together in warm, welcoming neighborhood houses steps from pediatric hospitals.',
      },
      {
        name: 'Mercy Ships',
        rating: '4-Star · Medical Mission',
        shortRating: '4-star',
        mission:
          'Operates charitable hospital ships staffed by volunteer surgeons bringing free life-transforming surgeries and local medical training.',
      },
      {
        name: 'Direct Relief',
        rating: '4-Star · 100/100',
        shortRating: '4-star 100/100',
        mission:
          'Equips community health centers and frontline clinics across all 50 U.S. states and 80+ countries with essential medicines at zero cost.',
      },
      {
        name: 'Goodwill Industries International',
        rating: '4-Star · Job Training',
        shortRating: '4-star',
        mission:
          'Transforms community donations into job training, career coaching, and dignified employment placement for local families.',
      },
      {
        name: 'All Hands and Hearts',
        rating: '4-Star · 100/100',
        shortRating: '4-star 100/100',
        mission:
          'Rebuilds disaster-resilient schools and family homes alongside local residents long after initial emergency headlines fade.',
      },
      {
        name: 'charity: water',
        rating: '4-Star · 100% Water',
        shortRating: '4-star 100%',
        mission:
          '100% of public donations fund clean, safe community drinking water wells tracked transparently with GPS and sensors.',
      },
      {
        name: 'Family Promise',
        rating: '4-Star · Housing',
        shortRating: '4-star',
        mission:
          'Mobilizes local congregations and community partners to prevent family homelessness and transition parents into permanent housing.',
      },
      {
        name: 'United Way Worldwide',
        rating: '4-Star · Local Impact',
        shortRating: '4-star',
        mission:
          'Unites local neighbors, businesses, and community nonprofits to advance youth opportunity, financial security, and crisis helplines.',
      },
    ],
  },
];

export const TESTIMONIALS: {
  quote: string;
  role: string;
  location: string;
  accent: AccentColor;
}[] = [
  {
    quote:
      "I've been meaning to do this for 15 years. I finished in 8 minutes and cried reading it back to my wife. This is the most important document I've ever created.",
    role: 'Family Foundation Founder',
    location: 'San Diego, CA',
    accent: 'teal',
  },
  {
    quote:
      "As a DBR agent I share this with every prospect. It changes the conversation from 'selling insurance' to 'building a legacy.' Three families have already completed theirs.",
    role: 'Business Owner & DBR Agent',
    location: 'Phoenix, AZ',
    accent: 'gold',
  },
  {
    quote:
      "I didn't think I had anything worth writing down. The questions made me realize I had everything. My kids are going to treasure this document.",
    role: 'New DBR Agent',
    location: 'Nashville, TN',
    accent: 'sage',
  },
];

export const DBR_ECOSYSTEM = [
  { name: 'The Dream', tagline: 'Renewals For Lifestyle', url: EXTERNAL_LINKS.theDream },
  { name: 'DBR Fast Start', tagline: 'Agent Launch System', url: EXTERNAL_LINKS.dbrFastStart },
  { name: 'Live to 100', tagline: 'Longevity & Residual Income', url: EXTERNAL_LINKS.liveTo100 },
  {
    name: 'Williams Group Study',
    tagline: '3,200 Wealthy Families Research',
    url: EXTERNAL_LINKS.williamsStudy,
  },
  {
    name: 'DBR Connect Cards',
    tagline: '5×7 Matte Cards & QR Studio',
    url: EXTERNAL_LINKS.dbrConnectCards,
  },
  {
    name: 'AI Genie Database',
    tagline: 'B2B AI Agent Directory',
    url: EXTERNAL_LINKS.aiGenieDatabase,
  },
];

export const EMPTY_FORM: LegacyFormState = {
  husband: '',
  wife: '',
  lastname: '',
  children: '',
  grandchildren: '',
  pets: '',
  storyHusband: '',
  storyWife: '',
  mission: '',
  beliefs: '',
  values: '',
  grandmessage: '',
  causes: [],
  customCoverPhoto: undefined,
};

export const BOBBY_SAMPLE_FORM: LegacyFormState = {
  husband: 'Ricky',
  wife: 'Sue',
  lastname: 'Bobby',
  children: 'Louis, Samantha',
  grandchildren: 'Joey, Suzy',
  pets: 'Cooper, Bella',
  storyHusband:
    'For Ricky, it started with Duke, a golden retriever mix he rescued from a shelter at 22 years old. Then came Biscuit, Ranger, Daisy, and finally Cooper and Bella. Every one of them a relationship, not a pet. Every one of them a daily reminder that unconditional love is real and it comes with four legs and a wagging tail.',
  storyWife:
    'Sue grew up on a farm outside of town where animals were simply part of daily life. But it was more than that for her. She had a way of seeing each one — the runt of the litter, the injured barn cat, the old horse no one else paid attention to. She brought them back. Not because anyone asked. Because she could not look away. That instinct never left her.',
  mission:
    'Build perpetual wealth that funds the protection of those who cannot protect themselves — sustained across generations by the Bobby family.',
  beliefs:
    'We do not pretend to have all the answers about what this life means, or what waits on the other side of it. But here is what we do know. We are here now. We are connected to something larger than ourselves — to each other, to Cooper, Bella, to this planet, to whatever intelligence set all of this in motion. That connection is not something you can measure in a laboratory, but you can feel it. We felt it every time we helped a creature that had no one else. We hope you feel it too.',
  values: 'Integrity, compassion, stewardship, generosity, courage, family unity',
  grandmessage:
    'The endowment is designed to support distributions over the long term while seeking to preserve its principal. If you steward it well, we hope the Bobby Family Foundation will be making grants a hundred years from now. Joey, Suzy — your grandchildren may sit on this board one day. What you model for them now determines everything.',
  causes: ['Animal Welfare', 'Child Protection'],
  customCoverPhoto: undefined,
};
