'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Home, Loader2, Shield } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { SettingsChip } from './settings-chip';

interface Added {
  tags: number;
  customFields: number;
  pipelines: number;
  quickReplies: number;
}

/**
 * Settings → Fields & tags → "Real-estate starter". One click adds the
 * tags, contact fields, Buyers/Listings pipelines and quick replies a
 * real-estate agent needs (src/lib/real-estate/starter.ts). Safe to
 * click again: existing items are skipped server-side.
 */
export function RealEstateStarterCard() {
  const t = useTranslations('Settings.realEstateStarter');
  const [busy, setBusy] = useState(false);

  async function apply() {
    setBusy(true);
    try {
      const res = await fetch('/api/account/real-estate-starter', {
        method: 'POST',
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(body?.error ?? t('failed'));
        return;
      }
      const added = body?.added as Added | undefined;
      const total = added
        ? added.tags + added.customFields + added.pipelines + added.quickReplies
        : 0;
      if (!added || total === 0) {
        toast.success(t('alreadyApplied'));
        return;
      }
      toast.success(t('applied', added as unknown as Record<string, number>));
      // The tag and field lists on this page load once; reload so the
      // new items show straight away.
      window.setTimeout(() => window.location.reload(), 800);
    } catch {
      toast.error(t('failed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-foreground flex items-center gap-2">
          <Home className="text-primary size-4" />
          {t('title')}
          <SettingsChip variant="admin" className="font-medium">
            <Shield />
            {t('adminRole')}
          </SettingsChip>
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          {t('description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={apply} disabled={busy}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : null}
          {t('button')}
        </Button>
      </CardContent>
    </Card>
  );
}
