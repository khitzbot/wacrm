import { describe, expect, it } from 'vitest';
import { countPlan, planStarter, REAL_ESTATE_STARTER } from './starter';

const empty = {
  tagNames: [],
  customFieldNames: [],
  pipelineNames: [],
  quickReplyTitles: [],
};

describe('planStarter', () => {
  it('adds the whole kit to an empty account', () => {
    expect(planStarter(empty)).toEqual(REAL_ESTATE_STARTER);
  });

  it('skips items that already exist, ignoring case and spaces', () => {
    const plan = planStarter({
      tagNames: ['  buyer ', 'VIP'],
      customFieldNames: ['BUDGET'],
      pipelineNames: ['buyers'],
      quickReplyTitles: ['Book a showing'],
    });
    expect(plan.tags.map((t) => t.name)).not.toContain('Buyer');
    expect(plan.tags).toHaveLength(REAL_ESTATE_STARTER.tags.length - 1);
    expect(plan.customFields).not.toContain('Budget');
    expect(plan.pipelines.map((p) => p.name)).toEqual(['Listings']);
    expect(plan.quickReplies.map((q) => q.title)).not.toContain(
      'Book a showing'
    );
  });

  it('adds nothing the second time', () => {
    const all = {
      tagNames: REAL_ESTATE_STARTER.tags.map((t) => t.name),
      customFieldNames: REAL_ESTATE_STARTER.customFields,
      pipelineNames: REAL_ESTATE_STARTER.pipelines.map((p) => p.name),
      quickReplyTitles: REAL_ESTATE_STARTER.quickReplies.map((q) => q.title),
    };
    expect(countPlan(planStarter(all))).toEqual({
      tags: 0,
      customFields: 0,
      pipelines: 0,
      quickReplies: 0,
    });
  });

  it('has no duplicate names inside the kit itself', () => {
    const uniq = (xs: string[]) =>
      new Set(xs.map((x) => x.toLowerCase())).size === xs.length;
    expect(uniq(REAL_ESTATE_STARTER.tags.map((t) => t.name))).toBe(true);
    expect(uniq(REAL_ESTATE_STARTER.customFields)).toBe(true);
    expect(uniq(REAL_ESTATE_STARTER.pipelines.map((p) => p.name))).toBe(true);
    expect(uniq(REAL_ESTATE_STARTER.quickReplies.map((q) => q.title))).toBe(
      true
    );
    for (const p of REAL_ESTATE_STARTER.pipelines) {
      expect(uniq(p.stages.map((s) => s.name))).toBe(true);
    }
  });
});
