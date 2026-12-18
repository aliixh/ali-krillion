import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { checkAdmin } from '@/lib/admin-auth';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ dayId: string }> }
) {
  const auth = await checkAdmin();
  if (!auth.ok) return auth.response;

  const { dayId } = await params;
  const body = await req.json() as { position: number; text: string };
  if (!body.position || !body.text) {
    return NextResponse.json({ error: 'position and text required' }, { status: 400 });
  }

  const supabase = createServerClient();

  const { data, error } = await supabase
    .from('prompts')
    .upsert(
      { day_id: dayId, position: body.position, text: body.text },
      { onConflict: 'day_id,position' }
    )
    .select('id, position, text')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
