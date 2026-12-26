import {
  AI_CERTIFICATIONS,
  CREATOR_VIDEO_SAMPLES,
  DIVISIONS,
  MONTHLY_SUBSCRIPTION_PLAN,
  PRICING_TIERS,
  PROCESS_STEPS,
  SITE_CONFIG,
  TESTIMONIALS,
  type DivisionId,
} from '../config/site';

export type SearchCategory =
  | 'contact'
  | 'division'
  | 'service'
  | 'pricing'
  | 'certification'
  | 'showcase'
  | 'process';

export type SearchAction =
  | { type: 'division'; divisionId: DivisionId; scrollId: string }
  | { type: 'section'; sectionId: string; divisionId?: DivisionId }
  | { type: 'certification'; certId?: string }
  | { type: 'status-modal' }
  | { type: 'connect-modal' }
  | { type: 'console'; mode: 'dispatch' | 'chat' | 'tickets'; chatSubMode?: 'text' | 'voice'; divisionId?: DivisionId }
  | { type: 'href'; href: string; external?: boolean };

export interface SiteSearchItem {
  readonly id: string;
  readonly category: SearchCategory;
  readonly categoryLabel: string;
  readonly title: string;
  readonly subtitle: string;
  readonly keywords: string;
  readonly action: SearchAction;
  readonly featured?: boolean;
}

const CATEGORY_PRIORITY: Record<SearchCategory, number> = {
  contact: 6,
  division: 5,
  service: 4,
  pricing: 4,
  certification: 3,
  showcase: 2,
  process: 1,
};

export function buildSiteSearchIndex(): readonly SiteSearchItem[] {
  const items: SiteSearchItem[] = [
    // Direct Contact & Desk Channels
    {
      id: 'contact-secretary-phone',
      category: 'contact',
      categoryLabel: 'Contact · Phone',
      title: `Secretary Desk · ${SITE_CONFIG.secretaryPhoneDisplay}`,
      subtitle: 'Live over-the-phone walkthroughs & appointment scheduling',
      keywords: `phone call secretary appointment walkthrough live desk 205 394 6950 2053946950 ${SITE_CONFIG.secretaryPhoneDisplay} ${SITE_CONFIG.operationalHours}`,
      action: { type: 'status-modal' },
      featured: true,
    },
    {
      id: 'contact-callback',
      category: 'contact',
      categoryLabel: 'Contact · Callback',
      title: 'Schedule a Secretary Callback',
      subtitle: 'Book a priority phone callback when the desk is offline or for later',
      keywords: 'callback schedule offline away secretary hours central time return call phone appointment',
      action: { type: 'status-modal' },
    },
    {
      id: 'contact-live-room',
      category: 'contact',
      categoryLabel: 'Contact · Live Room',
      title: 'Instant Browser Support Room (Jitsi)',
      subtitle: 'Zero-install encrypted screen-share room for live remote fixes',
      keywords: `jitsi screen share remote link live support room connect now browser ${SITE_CONFIG.instantSupportRoomUrl}`,
      action: { type: 'connect-modal' },
    },
    {
      id: 'contact-email-location',
      category: 'contact',
      categoryLabel: 'Contact · Email & Area',
      title: `Dispatch Email · ${SITE_CONFIG.supportEmail}`,
      subtitle: SITE_CONFIG.serviceAreas,
      keywords: `email contact support tuscaloosa holt alabama nationwide local drop off mail in location address hours ${SITE_CONFIG.supportEmail} ${SITE_CONFIG.operationalHours}`,
      action: { type: 'console', mode: 'dispatch' },
    },
    {
      id: 'contact-ai-chat',
      category: 'contact',
      categoryLabel: 'Assistant · AI Chat',
      title: 'E=TC² Gemini AI Technical Chat',
      subtitle: 'Multi-turn instant triage, pricing & division guidance',
      keywords: 'gemini ai chatbot assistant help triage ask question chat support',
      action: { type: 'console', mode: 'chat', chatSubMode: 'text' },
    },
    {
      id: 'contact-live-voice',
      category: 'contact',
      categoryLabel: 'Assistant · Live Voice',
      title: 'Gemini 3.8 Live Voice Conversation',
      subtitle: 'Real-time two-way voice triage directly in your browser',
      keywords: 'voice live audio microphone speak talk gemini 3.8 real time call ai',
      action: { type: 'console', mode: 'chat', chatSubMode: 'voice' },
      featured: true,
    },
  ];

  // Divisions & Their Individual Capabilities
  for (const division of DIVISIONS) {
    items.push({
      id: `division-${division.id}`,
      category: 'division',
      categoryLabel: `${division.code} · Division`,
      title: `${division.shortLabel} — ${division.title}`,
      subtitle: `${division.scopeTag} · ${division.subtitle}`,
      keywords: `${division.id} ${division.code} ${division.number} ${division.shortLabel} ${division.tabLabel} ${division.title} ${division.summary} ${division.capabilities.join(' ')}`,
      action: {
        type: 'division',
        divisionId: division.id,
        scrollId: `division-${division.id}`,
      },
      featured: true,
    });

    for (let i = 0; i < division.capabilities.length; i += 1) {
      const cap = division.capabilities[i];
      items.push({
        id: `service-${division.id}-${i}`,
        category: 'service',
        categoryLabel: `${division.code} · Service`,
        title: cap,
        subtitle: `${division.shortLabel} (${division.scopeTag})`,
        keywords: `${cap} ${division.shortLabel} ${division.tabLabel} ${division.code} ${division.summary}`,
        action: {
          type: 'division',
          divisionId: division.id,
          scrollId: `division-${division.id}`,
        },
      });
    }
  }

  // Featured All-Access Monthly Subscription ($225/mo — All 4 Divisions)
  items.push({
    id: `pricing-${MONTHLY_SUBSCRIPTION_PLAN.id}`,
    category: 'pricing',
    categoryLabel: `Subscription · ${MONTHLY_SUBSCRIPTION_PLAN.price}/mo`,
    title: `${MONTHLY_SUBSCRIPTION_PLAN.title} (${MONTHLY_SUBSCRIPTION_PLAN.price}/mo)`,
    subtitle: 'All 4 divisions included — Remote Support, Hardware Bench, Creator Studio & AI Engineering',
    keywords: `subscription monthly membership plan bundle all four 4 divisions 225 $225 per month unlimited retainer remote hardware creator ai ${MONTHLY_SUBSCRIPTION_PLAN.summary}`,
    action: {
      type: 'section',
      sectionId: 'pricing-subscription',
    },
    featured: true,
  });

  // Pricing Tiers
  for (const tier of PRICING_TIERS) {
    items.push({
      id: `pricing-${tier.divisionId}`,
      category: 'pricing',
      categoryLabel: `Rates · ${tier.price}`,
      title: `${tier.title} (${tier.price})`,
      subtitle: `${tier.unit} — ${tier.description}`,
      keywords: `pricing rates cost quote price ${tier.price} ${tier.title} ${tier.unit} ${tier.description} ${tier.highlights.join(' ')}`,
      action: {
        type: 'section',
        sectionId: 'pricing',
        divisionId: tier.divisionId,
      },
    });
  }

  // Creator Video Samples (Division 03)
  for (const sample of CREATOR_VIDEO_SAMPLES) {
    items.push({
      id: `showcase-${sample.id}`,
      category: 'showcase',
      categoryLabel: `DIV_03 · ${sample.category}`,
      title: sample.title,
      subtitle: sample.description,
      keywords: `video sample commercial demo reel preview portfolio ${sample.title} ${sample.tabLabel} ${sample.category} ${sample.description}`,
      action: {
        type: 'division',
        divisionId: 'creator',
        scrollId: 'division-creator',
      },
    });
  }

  // Verified AI Certifications (Division 04)
  for (const cert of AI_CERTIFICATIONS) {
    items.push({
      id: `cert-${cert.id}`,
      category: 'certification',
      categoryLabel: 'DIV_04 · Credential',
      title: cert.title,
      subtitle: `${cert.issuer} · Verified ${cert.verifyCode}`,
      keywords: `certificate certification credential verified google coursera ai john henry williams ${cert.title} ${cert.verifyCode} ${cert.focus}`,
      action: {
        type: 'certification',
        certId: cert.id,
      },
      featured: Boolean(cert.isFlagship),
    });
  }

  // Process & Client Testimonials
  for (const step of PROCESS_STEPS) {
    items.push({
      id: `process-${step.step}`,
      category: 'process',
      categoryLabel: 'Process',
      title: `${step.step} — ${step.title}`,
      subtitle: step.description,
      keywords: `how it works process workflow steps ${step.step} ${step.title} ${step.description}`,
      action: { type: 'section', sectionId: 'how-it-works' },
    });
  }

  for (const t of TESTIMONIALS) {
    items.push({
      id: `outcome-${t.id}`,
      category: 'process',
      categoryLabel: 'Client Outcome',
      title: `${t.metric} ${t.metricLabel} — ${t.clientName}`,
      subtitle: `${t.clientRole} · ${t.location}`,
      keywords: `testimonial review outcome case study proof ${t.metric} ${t.metricLabel} ${t.clientName} ${t.clientRole} ${t.location} ${t.quote}`,
      action: { type: 'section', sectionId: 'testimonials', divisionId: t.divisionId },
    });
  }

  return items;
}

const SITE_SEARCH_INDEX: readonly SiteSearchItem[] = buildSiteSearchIndex();

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9@.$]+/g, ' ').trim();
}

export function searchSiteIndex(query: string, limit = 8): readonly SiteSearchItem[] {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) {
    return SITE_SEARCH_INDEX.filter((item) => item.featured).slice(0, limit);
  }

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  const digitsOnlyQuery = query.replace(/\D/g, '');

  const scored: { item: SiteSearchItem; score: number }[] = [];

  for (const item of SITE_SEARCH_INDEX) {
    const titleNorm = normalize(item.title);
    const subtitleNorm = normalize(item.subtitle);
    const categoryNorm = normalize(item.categoryLabel);
    const keywordsNorm = normalize(item.keywords);
    const combined = `${titleNorm} ${subtitleNorm} ${categoryNorm} ${keywordsNorm}`;

    let allTokensMatch = true;
    let score = CATEGORY_PRIORITY[item.category];

    for (const token of tokens) {
      if (!combined.includes(token)) {
        // Also check stripped phone digits for queries like "205-394-6950" or "2053946950"
        const combinedDigits = combined.replace(/\D/g, '');
        if (!(digitsOnlyQuery.length >= 3 && combinedDigits.includes(digitsOnlyQuery))) {
          allTokensMatch = false;
          break;
        }
      }

      if (titleNorm.startsWith(token)) {
        score += 24;
      } else if (titleNorm.includes(token)) {
        score += 15;
      } else if (categoryNorm.includes(token)) {
        score += 10;
      } else if (subtitleNorm.includes(token)) {
        score += 7;
      } else {
        score += 4;
      }
    }

    if (allTokensMatch) {
      if (titleNorm.includes(normalizedQuery)) {
        score += 20;
      }
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((entry) => entry.item);
}
