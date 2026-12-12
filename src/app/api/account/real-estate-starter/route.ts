import { NextResponse } from 'next/server';
import { requireRole, toErrorResponse } from '@/lib/auth/account';
import { supabaseAdmin } from '@/lib/automations/admin-client';
import { countPlan, planStarter } from '@/lib/real-estate/starter';

// POST /api/account/real-estate-starter — adds the real-estate starter
// kit (tags, custom contact fields, Buyers + Listings pipelines, quick
// replies) to the caller's account. Admin-only, like the settings it
// writes. Idempotent: items whose name already exists are skipped (see
// src/lib/real-estate/starter.ts). Responds with how many of each kind
// were added; all zeros means the kit was already in place.

export async function POST() {
  let ctx;
  try {
    ctx = await requireRole('admin');
  } catch (err) {
    return toErrorResponse(err);
  }

  const admin = supabaseAdmin();
  const { accountId, userId } = ctx;

  const [tags, fields, pipelines, replies] = await Promise.all([
    admin.from('tags').select('name').eq('account_id', accountId),
    admin
      .from('custom_fields')
      .select('field_name')
      .eq('account_id', accountId),
    admin.from('pipelines').select('name').eq('account_id', accountId),
    admin.from('quick_replies').select('title').eq('account_id', accountId),
  ]);
  const readError =
    tags.error ?? fields.error ?? pipelines.error ?? replies.error;
  if (readError) {
    return NextResponse.json({ error: readError.message }, { status: 500 });
  }

  const plan = planStarter({
    tagNames: (tags.data ?? []).map((r) => r.name as string),
    customFieldNames: (fields.data ?? []).map((r) => r.field_name as string),
    pipelineNames: (pipelines.data ?? []).map((r) => r.name as string),
    quickReplyTitles: (replies.data ?? []).map((r) => r.title as string),
  });

  if (plan.tags.length > 0) {
    const { error } = await admin.from('tags').insert(
      plan.tags.map((t) => ({
        account_id: accountId,
        user_id: userId,
        name: t.name,
        color: t.color,
      }))
    );
    if (error)
      return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (plan.customFields.length > 0) {
    const { error } = await admin.from('custom_fields').insert(
      plan.customFields.map((name) => ({
        account_id: accountId,
        user_id: userId,
        field_name: name,
        field_type: 'text',
      }))
    );
    if (error)
      return NextResponse.json({ error: error.message }, { status: 500 });
  }

  for (const p of plan.pipelines) {
    const { data: pipeline, error } = await admin
      .from('pipelines')
      .insert({ account_id: accountId, user_id: userId, name: p.name })
      .select('id')
      .single();
    if (error || !pipeline) {
      return NextResponse.json(
        { error: error?.message ?? 'pipeline insert failed' },
        { status: 500 }
      );
    }
    const { error: stageError } = await admin.from('pipeline_stages').insert(
      p.stages.map((s, position) => ({
        pipeline_id: pipeline.id,
        name: s.name,
        color: s.color,
        position,
      }))
    );
    if (stageError) {
      return NextResponse.json({ error: stageError.message }, { status: 500 });
    }
  }

  if (plan.quickReplies.length > 0) {
    const { error } = await admin.from('quick_replies').insert(
      plan.quickReplies.map((q) => ({
        account_id: accountId,
        user_id: userId,
        title: q.title,
        kind: 'text',
        content_text: q.content_text,
      }))
    );
    if (error)
      return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ added: countPlan(plan) });
}
