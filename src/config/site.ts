export type DivisionId = 'remote' | 'repair' | 'creator' | 'ai';

export interface SiteConfig {
  readonly businessName: string;
  readonly shortBrand: string;
  readonly serviceAreas: string;
  readonly supportEmail: string;
  readonly secretaryPhoneDisplay: string;
  readonly secretaryPhoneHref: string;
  readonly secretaryDeskLabel: string;
  readonly instantSupportRoomUrl: string;
  readonly bookingUrl: string;
  readonly formspreeEndpoint: string;
  readonly operationalHours: string;
}

export const SITE_CONFIG: SiteConfig = {
  businessName: 'Einsteinium Technical Configuration',
  shortBrand: 'E=TC²',
  serviceAreas: 'Tuscaloosa & Holt, Alabama • Nationwide Remote & Mail-In',
  supportEmail: 'john203995@gmail.com',
  secretaryPhoneDisplay: '(205) 394-6950',
  secretaryPhoneHref: 'tel:+12053946950',
  secretaryDeskLabel: 'Live Phone Walkthrough & Appointment Desk',
  instantSupportRoomUrl: 'https://meet.jit.si/ETC2-Live-Support-Desk',
  bookingUrl: '',
  formspreeEndpoint: '',
  operationalHours: 'Mon–Sat · 8:00 AM – 8:00 PM CT · Emergency Dispatch Available',
};

export interface DivisionMeta {
  readonly id: DivisionId;
  readonly code: string;
  readonly railCode: string;
  readonly number: string;
  readonly shortLabel: string;
  readonly tabLabel: string;
  readonly title: string;
  readonly subtitle: string;
  readonly scopeTag: string;
  readonly summary: string;
  readonly capabilities: readonly string[];
  readonly accentHex: string;
  readonly tagClass: string;
  readonly borderHoverClass: string;
  readonly textAccentClass: string;
  readonly activeTabClass: string;
  readonly buttonAccentClass: string;
  readonly indicatorDotClass: string;
}

export const DIVISIONS: readonly DivisionMeta[] = [
  {
    id: 'remote',
    code: 'DIV_01',
    railCode: 'RS',
    number: 'Division 01',
    shortLabel: 'Remote Support',
    tabLabel: 'Remote Support',
    title: 'Live Step-by-Step Remote Troubleshooting',
    subtitle: 'Real human technicians guiding you click-by-click in plain English.',
    scopeTag: 'Nationwide Remote Desk',
    summary:
      'Zero-install browser screen-sharing built for everyday users and busy offices. We walk with you live through slow Windows/Mac tune-ups, malware cleanup, account recovery, Wi-Fi and printer headaches, and 1-on-1 training.',
    capabilities: [
      'Slow PC & Mac performance tune-ups',
      'Malware, adware & browser hijack removal',
      'Email, Microsoft 365 & account recovery',
      'Home/office Wi-Fi, printer & 1-on-1 guidance',
    ],
    accentHex: '#388bfd',
    tagClass: 'border-[#388bfd] text-[#388bfd]',
    borderHoverClass: 'hover:border-[#388bfd]/70',
    textAccentClass: 'text-[#388bfd]',
    activeTabClass: 'border-[#388bfd] bg-[#388bfd]/15 text-[#e6edf3]',
    buttonAccentClass: 'bg-[#388bfd] text-[#0d1117] hover:bg-[#58a6ff]',
    indicatorDotClass: 'bg-[#388bfd]',
  },
  {
    id: 'repair',
    code: 'DIV_02',
    railCode: 'HW',
    number: 'Division 02',
    shortLabel: 'Hardware Bench',
    tabLabel: 'Device Repair',
    title: 'Phone & Laptop Hardware Repair',
    subtitle: 'Component-level restoration with transparent part pricing.',
    scopeTag: 'Tuscaloosa / Holt Local & Mail-In',
    summary:
      'Precision repair for smartphones, MacBooks, Windows laptops, and workstations. Drop off locally in Tuscaloosa & Holt, Alabama, or ship via tracked nationwide mail-in turnaround.',
    capabilities: [
      'OLED / LCD screen & digitizer replacements',
      'Battery swaps & USB-C / Lightning port micro-repair',
      'Thermal paste / liquid metal repasting & fan service',
      'NVMe SSD, RAM upgrades & liquid damage triage',
    ],
    accentHex: '#f78166',
    tagClass: 'border-[#f78166] text-[#f78166]',
    borderHoverClass: 'hover:border-[#f78166]/70',
    textAccentClass: 'text-[#f78166]',
    activeTabClass: 'border-[#f78166] bg-[#f78166]/15 text-[#e6edf3]',
    buttonAccentClass: 'bg-[#f78166] text-[#0d1117] hover:bg-[#ffa28b]',
    indicatorDotClass: 'bg-[#f78166]',
  },
  {
    id: 'creator',
    code: 'DIV_03',
    railCode: 'CS',
    number: 'Division 03',
    shortLabel: 'Creator Studio',
    tabLabel: 'Creator Shorts/Reels',
    title: 'YouTube Shorts, Reels & TikTok Production',
    subtitle: 'Turn raw footage or long-form streams into retention-engineered clips.',
    scopeTag: 'Creator Media Studio',
    summary:
      'Built for creators, podcasters, and brands who need consistent vertical growth without editing bottlenecks. We produce original short-form videos or slice your long-form streams and podcasts with kinetic captions and sound design.',
    capabilities: [
      'Long-form video, stream & podcast repurposing',
      'Original scripted vertical video production',
      'Kinetic captions, hook pacing & B-roll cutting',
      'Custom sound design & multi-platform mastering',
    ],
    accentHex: '#ab7df8',
    tagClass: 'border-[#ab7df8] text-[#ab7df8]',
    borderHoverClass: 'hover:border-[#ab7df8]/70',
    textAccentClass: 'text-[#ab7df8]',
    activeTabClass: 'border-[#ab7df8] bg-[#ab7df8]/15 text-[#e6edf3]',
    buttonAccentClass: 'bg-[#ab7df8] text-[#0d1117] hover:bg-[#c297ff]',
    indicatorDotClass: 'bg-[#ab7df8]',
  },
  {
    id: 'ai',
    code: 'DIV_04',
    railCode: 'AI',
    number: 'Division 04',
    shortLabel: 'AI Engineering',
    tabLabel: 'AI Ads & Enterprise',
    title: 'AI Commercials & Corporate AI Implementation',
    subtitle: 'High-converting AI video ads and automated workflows that cut overhead.',
    scopeTag: 'Commercial & B2B Systems',
    summary:
      'Deploy commercial-grade AI video ads alongside practical internal automation: 24/7 lead qualification agents, customer support routing, and SOP knowledge workflows engineered for measurable operational ROI.',
    capabilities: [
      'Broadcast-grade AI video commercials & ad creatives',
      '24/7 AI lead capture & customer support agents',
      'Internal SOP automation & CRM pipeline routing',
      'Executive team onboarding & governance guardrails',
    ],
    accentHex: '#238636',
    tagClass: 'border-[#238636] text-[#3fb950]',
    borderHoverClass: 'hover:border-[#238636]',
    textAccentClass: 'text-[#3fb950]',
    activeTabClass: 'border-[#238636] bg-[#238636]/20 text-[#e6edf3]',
    buttonAccentClass: 'bg-[#238636] text-white hover:bg-[#2ea043]',
    indicatorDotClass: 'bg-[#3fb950]',
  },
];

export interface PricingTier {
  readonly divisionId: DivisionId;
  readonly title: string;
  readonly price: string;
  readonly unit: string;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly ctaLabel: string;
}

export const PRICING_TIERS: readonly PricingTier[] = [
  {
    divisionId: 'remote',
    title: 'Remote Quick-Fix / Tune-Up',
    price: '$39–$69',
    unit: 'Flat rate per session',
    description: 'Live 1-on-1 remote diagnostic and fix with zero travel or drop-off delay.',
    highlights: [
      'Up to 60 minutes live screen-share',
      'Speed tune-up, malware or printer fix',
      'No fix, clear diagnostic path guarantee',
    ],
    ctaLabel: 'Book Remote Fix',
  },
  {
    divisionId: 'repair',
    title: 'Device Hardware Repair',
    price: '$49+',
    unit: 'Labor + exact part cost',
    description: 'Transparent bench labor with direct part sourcing—never inflated markups.',
    highlights: [
      'Written diagnostic quote before work',
      'Local Tuscaloosa / Holt drop-off or mail-in',
      'Thermal cleaning & post-repair stress test',
    ],
    ctaLabel: 'Request Repair Quote',
  },
  {
    divisionId: 'creator',
    title: 'Creator Shorts/Reels Starter Pack',
    price: '$149+',
    unit: '5-clip production batch',
    description: 'Hook-driven vertical cuts ready for YouTube Shorts, Reels, and TikTok.',
    highlights: [
      '5 vertical 9:16 exports (4K / 1080p)',
      'Kinetic captions & punch-in pacing',
      '48–72 hour turnaround from raw link',
    ],
    ctaLabel: 'Order 5-Clip Batch',
  },
  {
    divisionId: 'ai',
    title: 'AI Commercials & Corporate AI',
    price: 'Custom ROI',
    unit: 'Scoped project or retainer',
    description: 'Tailored AI ad production and workflow systems built around measurable savings.',
    highlights: [
      'AI video commercial sprints or retainers',
      'Custom lead/support agent integration',
      'SOP workflow audit & deployment plan',
    ],
    ctaLabel: 'Scope AI System',
  },
];

export interface MonthlySubscriptionPlan {
  readonly id: string;
  readonly kicker: string;
  readonly title: string;
  readonly price: string;
  readonly billingCycle: string;
  readonly summary: string;
  readonly divisionCoverage: readonly {
    readonly divisionId: DivisionId;
    readonly code: string;
    readonly label: string;
    readonly included: string;
  }[];
  readonly footnotes: readonly string[];
  readonly ctaLabel: string;
}

export const MONTHLY_SUBSCRIPTION_PLAN: MonthlySubscriptionPlan = {
  id: 'all-access-monthly',
  kicker: 'Monthly Subscription · All 4 Divisions Included',
  title: 'All-Access Monthly Membership',
  price: '$225',
  billingCycle: 'per month · cancel anytime',
  summary:
    'One predictable monthly subscription that unlocks ongoing access across all four E=TC² divisions—remote troubleshooting, bench hardware service, creator short-form edits, and AI workflow engineering.',
  divisionCoverage: [
    {
      divisionId: 'remote',
      code: 'DIV_01',
      label: 'Remote Support',
      included: 'Priority live screen-share sessions, tune-ups, malware cleanup & 1-on-1 guidance',
    },
    {
      divisionId: 'repair',
      code: 'DIV_02',
      label: 'Hardware Bench',
      included: 'Bench diagnostics, thermal maintenance & repair labor covered (parts billed at exact cost)',
    },
    {
      divisionId: 'creator',
      code: 'DIV_03',
      label: 'Creator Studio',
      included: 'Monthly Shorts, Reels & TikTok editing queue with kinetic captions & sound design',
    },
    {
      divisionId: 'ai',
      code: 'DIV_04',
      label: 'AI Engineering',
      included: 'Ongoing AI commercial creatives, prompt/SOP workflow builds & automation tuning',
    },
  ],
  footnotes: [
    'All four divisions included under one flat $225/mo rate',
    'Month-to-month billing with zero long-term contracts',
    'Hardware replacement parts billed separately at exact verified cost',
  ],
  ctaLabel: 'Start $225/mo Subscription',
};

export interface ProcessStep {
  readonly step: string;
  readonly title: string;
  readonly description: string;
}

export const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    step: '01. Scope & Diagnostic',
    title: 'Pinpoint the bottleneck in minutes',
    description:
      'Select your division track below or enter the live support room directly. We confirm exact scope, turnaround, and flat-rate or transparent part pricing upfront.',
  },
  {
    step: '02. Live Execution',
    title: 'Hands-on engineering or media production',
    description:
      'For remote help, watch and learn step-by-step on screen. For repairs, creator batches, or AI workflows, our team executes with checkpoint updates.',
  },
  {
    step: '03. Verified Delivery',
    title: 'Tested, documented & ready to scale',
    description:
      'Every device passes thermal and hardware checks, every clip is mastered for platform retention, and every AI system ships with clear team runbooks.',
  },
];

export interface CreatorVideoSample {
  readonly id: string;
  readonly tabLabel: string;
  readonly title: string;
  readonly category: string;
  readonly description: string;
  readonly src: string;
}

export const CREATOR_VIDEO_SAMPLES: readonly CreatorVideoSample[] = [
  {
    id: 'fortigate-commercial',
    tabLabel: 'Product Commercial',
    title: 'FortiGate 61E — Hardware Commercial Spot',
    category: 'Commercial Ad',
    description:
      'Clean studio product spot with motion-tracked spec callouts and punchy sound sync.',
    src: '/assets/aistudio/gemini_generated_video_e5754073_8e8f4272.mp4',
  },
  {
    id: 'tnt-short-cut',
    tabLabel: 'Short-Form Cut',
    title: 'Studio Lyric Hook — Short-Form Cut',
    category: 'Creator Short',
    description:
      'High-energy animated vocal performance cut engineered for Shorts, Reels, and TikTok retention.',
    src: '/assets/aistudio/Tntclipver1_f91d25e0.mp4',
  },
  {
    id: 'studio-extended-reel',
    tabLabel: 'Extended Reel',
    title: 'Full Animated Studio Session — Extended Reel',
    category: 'Full Production',
    description:
      'Multi-scene animated studio showcase with dynamic camera framing and custom lyric timing.',
    src: '/assets/aistudio/Untitled_video__1__f36e4cbb.mp4',
  },
];

export interface TestimonialItem {
  readonly id: string;
  readonly divisionId: DivisionId;
  readonly metric: string;
  readonly metricLabel: string;
  readonly quote: string;
  readonly clientName: string;
  readonly clientRole: string;
  readonly location: string;
}

export const TESTIMONIALS: readonly TestimonialItem[] = [
  {
    id: 'remote-support-proof',
    divisionId: 'remote',
    metric: '35 min',
    metricLabel: 'Live browser fix',
    quote:
      'My accounting laptop froze before payroll and three local shops quoted a four-day wait. We opened the browser link, cleared the corrupted startup services step-by-step on screen, and I was back online in thirty-five minutes.',
    clientName: 'Patricia Holloway',
    clientRole: 'Office Manager, Holloway Tax & Bookkeeping',
    location: 'Tuscaloosa, AL',
  },
  {
    id: 'device-repair-proof',
    divisionId: 'repair',
    metric: '$840 saved',
    metricLabel: 'vs. full laptop replacement',
    quote:
      'A coffee spill knocked out my MacBook Pro charging circuit and left the fans screaming. E=TC² ultrasonic-cleaned the board, replaced the USB-C controller, and repasted the thermals—delivering exact part receipts and cooler temps than factory.',
    clientName: 'Marcus Vance',
    clientRole: 'Independent Civil Engineer',
    location: 'Holt, AL',
  },
  {
    id: 'creator-shorts-proof',
    divisionId: 'creator',
    metric: '3.2x watch time',
    metricLabel: 'across 15 repurposed clips',
    quote:
      'Our weekly 90-minute podcast sat untouched because editing took ten hours a week. Dropping raw Drive links to E=TC² turned each episode into crisp vertical cuts with kinetic captions and sound hits that tripled average view duration.',
    clientName: 'Devon Albright',
    clientRole: 'Host, Southern Gridiron Weekly',
    location: 'Birmingham, AL (Remote)',
  },
  {
    id: 'ai-enterprise-proof',
    divisionId: 'ai',
    metric: '42% faster',
    metricLabel: 'after-hours lead capture',
    quote:
      'We needed a product commercial that looked broadcast-ready without a five-figure agency shoot, plus an intake assistant for after-hours service calls. Their AI commercial drove immediate clicks and our dispatch desk now qualifies leads overnight.',
    clientName: 'Grant Callahan',
    clientRole: 'Operations Director, Crimson Valley Mechanical',
    location: 'Nationwide B2B Client',
  },
];

export interface AiCertification {
  readonly id: string;
  readonly title: string;
  readonly issuer: string;
  readonly recipient: string;
  readonly completedDate: string;
  readonly verifyCode: string;
  readonly verifyUrl: string;
  readonly pdfPath: string;
  readonly focus: string;
  readonly isFlagship?: boolean;
}

export const AI_CERTIFICATIONS: readonly AiCertification[] = [
  {
    id: 'google-ai-professional',
    title: 'Google AI Professional Certificate (8-Course Program)',
    issuer: 'Google via Coursera',
    recipient: 'John Henry Williams',
    completedDate: 'Oct 19, 2026',
    verifyCode: 'ZRFTWL3MFHQL',
    verifyUrl: 'https://coursera.org/verify/professional-cert/ZRFTWL3MFHQL',
    pdfPath: '/assets/aistudio/Coursera_AI_Professional_b5e7c28a.pdf',
    focus:
      'Complete 8-course credential covering AI workflows, custom AI app building, data analysis, content creation, and responsible enterprise deployment.',
    isFlagship: true,
  },
  {
    id: 'ai-fundamentals',
    title: 'AI Fundamentals',
    issuer: 'Google via Coursera',
    recipient: 'John Henry Williams',
    completedDate: 'Oct 18, 2026',
    verifyCode: 'SXJI54VVP8S7',
    verifyUrl: 'https://coursera.org/verify/SXJI54VVP8S7',
    pdfPath: '/assets/aistudio/Coursera_ai_fundimentals_79796ecf.pdf',
    focus: 'Core generative AI mechanics, model evaluation, and workplace automation safety.',
  },
  {
    id: 'design-prompts',
    title: 'Design Prompts for Everyday Work Tasks',
    issuer: 'Google via Coursera',
    recipient: 'John Henry Williams',
    completedDate: 'Oct 1, 2026',
    verifyCode: '4Y1JZ3C93CII',
    verifyUrl: 'https://coursera.org/verify/4Y1JZ3C93CII',
    pdfPath: '/assets/aistudio/Coursera_4Y1JZ3C93CII_34c1abe1.pdf',
    focus: 'Structured prompt engineering for repeatable operational workflows and SOPs.',
  },
  {
    id: 'ai-writing-communicating',
    title: 'AI for Writing and Communicating',
    issuer: 'Google via Coursera',
    recipient: 'John Henry Williams',
    completedDate: 'Oct 19, 2026',
    verifyCode: 'V78488JK93OL',
    verifyUrl: 'https://coursera.org/verify/V78488JK93OL',
    pdfPath: '/assets/aistudio/Coursera_writing_communication_be71701e.pdf',
    focus: 'Executive-ready business communications, proposal drafting, and tone calibration.',
  },
  {
    id: 'ai-content-creation',
    title: 'AI for Content Creation',
    issuer: 'Google via Coursera',
    recipient: 'John Henry Williams',
    completedDate: 'Oct 18, 2026',
    verifyCode: '9BDJERXNSGZ0',
    verifyUrl: 'https://coursera.org/verify/9BDJERXNSGZ0',
    pdfPath: '/assets/aistudio/Coursera_content_creation_5e28642d.pdf',
    focus: 'Commercial video ideation, creative direction, and multi-channel brand assets.',
  },
  {
    id: 'ai-data-analysis',
    title: 'AI for Data Analysis',
    issuer: 'Google via Coursera',
    recipient: 'John Henry Williams',
    completedDate: 'Oct 19, 2026',
    verifyCode: 'TYCY9IWOU3V7',
    verifyUrl: 'https://coursera.org/verify/TYCY9IWOU3V7',
    pdfPath: '/assets/aistudio/Coursera_data_analyasis_87004d72.pdf',
    focus: 'Automated spreadsheet auditing, trend extraction, and KPI reporting.',
  },
  {
    id: 'ai-app-building',
    title: 'AI for App Building',
    issuer: 'Google via Coursera',
    recipient: 'John Henry Williams',
    completedDate: 'Oct 18, 2026',
    verifyCode: 'T048CZ708M04',
    verifyUrl: 'https://coursera.org/verify/T048CZ708M04',
    pdfPath: '/assets/aistudio/AI_for_App_Building_96f3ffcc.pdf',
    focus: 'Custom AI tool prototyping, workflow interfaces, and tailored business utilities.',
  },
  {
    id: 'ai-app-deployment',
    title: 'AI for App Deployment',
    issuer: 'Google via Coursera',
    recipient: 'John Henry Williams',
    completedDate: 'Oct 7, 2026',
    verifyCode: 'BEICPS5P85QO',
    verifyUrl: 'https://coursera.org/verify/BEICPS5P85QO',
    pdfPath: '/assets/aistudio/Certificate_AI_Development._6f437700.pdf',
    focus: 'Production rollout, reliability testing, and live deployment of AI solutions.',
  },
];


