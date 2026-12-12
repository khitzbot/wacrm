// Real-estate starter kit — the tags, custom contact fields, pipelines
// and quick replies a real-estate agent needs on day one.
//
// Applied by POST /api/account/real-estate-starter. Applying is
// idempotent: anything whose name already exists in the account
// (compared case-insensitively, trimmed) is left alone, so running it
// twice, or after renaming a few items, never creates duplicates and
// never overwrites what the account already has.
//
// The kit is deliberately jurisdiction-neutral (no province- or
// state-specific stage names such as "conditional" or "escrow"), so
// the same code can later serve any brokerage.

export interface StarterTag {
  name: string;
  color: string;
}

export interface StarterStage {
  name: string;
  color: string;
}

export interface StarterPipeline {
  name: string;
  stages: StarterStage[];
}

export interface StarterQuickReply {
  title: string;
  content_text: string;
}

export interface RealEstateStarter {
  tags: StarterTag[];
  customFields: string[];
  pipelines: StarterPipeline[];
  quickReplies: StarterQuickReply[];
}

const BLUE = '#3b82f6';
const YELLOW = '#eab308';
const ORANGE = '#f97316';
const PURPLE = '#8b5cf6';
const TEAL = '#14b8a6';
const GREEN = '#22c55e';
const RED = '#ef4444';
const GREY = '#64748b';

export const REAL_ESTATE_STARTER: RealEstateStarter = {
  tags: [
    { name: 'Buyer', color: BLUE },
    { name: 'Seller', color: ORANGE },
    { name: 'Tenant', color: TEAL },
    { name: 'Landlord', color: PURPLE },
    { name: 'Investor', color: YELLOW },
    { name: 'Hot lead', color: RED },
    { name: 'Past client', color: GREEN },
    { name: 'Referral', color: GREY },
  ],
  customFields: [
    'Lead source',
    'Budget',
    'Preferred areas',
    'Property type',
    'Bedrooms',
    'Mortgage pre-approved',
    'Move timeline',
    'Property address',
    'Asking price',
  ],
  pipelines: [
    {
      name: 'Buyers',
      stages: [
        { name: 'New inquiry', color: BLUE },
        { name: 'Contacted', color: YELLOW },
        { name: 'Showings', color: ORANGE },
        { name: 'Offer submitted', color: PURPLE },
        { name: 'Offer accepted', color: TEAL },
        { name: 'Closed', color: GREEN },
      ],
    },
    {
      name: 'Listings',
      stages: [
        { name: 'Valuation request', color: BLUE },
        { name: 'Listing appointment', color: YELLOW },
        { name: 'Listed', color: ORANGE },
        { name: 'Offer received', color: PURPLE },
        { name: 'Offer accepted', color: TEAL },
        { name: 'Sold', color: GREEN },
      ],
    },
  ],
  quickReplies: [
    {
      title: 'Thanks for reaching out',
      content_text:
        "Hi! Thanks for reaching out. I'd be happy to help. Are you looking to buy, sell or rent, and in which area?",
    },
    {
      title: 'Book a showing',
      content_text:
        'Happy to set up a showing. Which days and times work best for you this week?',
    },
    {
      title: 'Mortgage pre-approval',
      content_text:
        'Before we start viewing homes, have you been pre-approved for a mortgage? If not, I can connect you with a lender I trust.',
    },
    {
      title: 'Home valuation',
      content_text:
        "I'd be glad to prepare a free market evaluation of your home. What's the address, and when would be a good time to stop by?",
    },
  ],
};

/** Normalises a name for duplicate checks. */
export function nameKey(name: string): string {
  return name.trim().toLocaleLowerCase();
}

export interface ExistingCatalog {
  tagNames: string[];
  customFieldNames: string[];
  pipelineNames: string[];
  quickReplyTitles: string[];
}

/**
 * What applying the kit would add to an account that already has
 * `existing`. Pure, so the idempotency rule is unit-tested without a
 * database.
 */
export function planStarter(
  existing: ExistingCatalog,
  kit: RealEstateStarter = REAL_ESTATE_STARTER
): RealEstateStarter {
  const has = (list: string[]) => {
    const set = new Set(list.map(nameKey));
    return (name: string) => set.has(nameKey(name));
  };
  const hasTag = has(existing.tagNames);
  const hasField = has(existing.customFieldNames);
  const hasPipeline = has(existing.pipelineNames);
  const hasReply = has(existing.quickReplyTitles);

  return {
    tags: kit.tags.filter((t) => !hasTag(t.name)),
    customFields: kit.customFields.filter((f) => !hasField(f)),
    pipelines: kit.pipelines.filter((p) => !hasPipeline(p.name)),
    quickReplies: kit.quickReplies.filter((q) => !hasReply(q.title)),
  };
}

export interface StarterResult {
  tags: number;
  customFields: number;
  pipelines: number;
  quickReplies: number;
}

export function countPlan(plan: RealEstateStarter): StarterResult {
  return {
    tags: plan.tags.length,
    customFields: plan.customFields.length,
    pipelines: plan.pipelines.length,
    quickReplies: plan.quickReplies.length,
  };
}
