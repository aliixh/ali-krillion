import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';

function tomorrowPT(): string {
  const pt = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles' }));
  pt.setDate(pt.getDate() + 1);
  return pt.toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
}

export async function GET(req: NextRequest) {
  const secret = req.headers.get('x-cron-secret') ?? req.nextUrl.searchParams.get('secret');
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createServerClient();
  const tomorrow = tomorrowPT();

  const { data: days } = await supabase
    .from('days')
    .select('mode, status')
    .eq('date', tomorrow);

  const btsReady = days?.some(d => d.mode === 'bts' && d.status === 'ready');
  const kpopReady = days?.some(d => d.mode === 'kpop' && d.status === 'ready');

  const missing: string[] = [];
  if (!btsReady) missing.push('BTS');
  if (!kpopReady) missing.push('K-pop');

  if (missing.length === 0) {
    return NextResponse.json({ ok: true, message: `Tomorrow (${tomorrow}) is fully scheduled.` });
  }

  const message = `⚠️ Tomorrow (${tomorrow}) is missing: ${missing.join(', ')}`;
  console.warn(message);

  if (process.env.RESEND_API_KEY && process.env.ADMIN_EMAILS) {
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Stanillion <noreply@stanillion.com>',
          to: process.env.ADMIN_EMAILS.split(',').map(e => e.trim()),
          subject: `⚠️ Stanillion: tomorrow is missing ${missing.join(' & ')}`,
          text: message,
        }),
      });
    } catch (err) {
      console.error('Failed to send reminder email', err);
    }
  }

  return NextResponse.json({ ok: false, missing, message });
}
