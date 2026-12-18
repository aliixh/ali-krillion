import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { checkAdmin } from '@/lib/admin-auth';

export async function POST(req: NextRequest) {
  const auth = await checkAdmin();
  if (!auth.ok) return auth.response;

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: 'Add ANTHROPIC_API_KEY to .env.local to use AI generation.' },
      { status: 500 }
    );
  }

  const { promptText, mode } = await req.json() as { promptText: string; mode: string };
  if (!promptText?.trim()) {
    return NextResponse.json({ error: 'promptText required' }, { status: 400 });
  }

  const modeContext = mode === 'bts'
    ? 'BTS (방탄소년단) songs, albums, and members only'
    : 'K-pop in general — all groups, soloists, and songs, not limited to BTS';

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const msg = await client.messages.create({
    model: 'claude-opus-4-7',
    max_tokens: 2048,
    messages: [{
      role: 'user',
      content: `You are building answer lists for Stanillion, a daily K-pop trivia game like Krillion. Players type the rarest correct answer they can think of — the rarer the answer, the more points.

Prompt (about ${modeContext}): "${promptText}"

Generate 25–40 real, verified answers. Return ONLY a JSON object in this exact shape — no markdown, no explanation:

{
  "prompt": "${promptText}",
  "answers": [
    { "text": "Exact Answer", "tier": 1, "aliases": ["alternate spelling", "한국어 이름"] }
  ]
}

Tier rules (use all 5 tiers, spread answers across them):
- Tier 1 (10 pts) — The most obvious, mainstream picks everyone knows. 4–7 answers max.
- Tier 2 (30 pts) — Popular but not the first thing that comes to mind. 8–12 answers.
- Tier 3 (60 pts) — B-sides and album cuts dedicated fans know. 7–10 answers.
- Tier 4 (85 pts) — Deep cuts only die-hard stans know. 4–6 answers.
- Tier 5 (100 pts) — Extremely obscure: unreleased tracks, pre-debut, mixtapes, features, unit songs most fans haven't heard. 2–4 answers.

Alias rules:
- Include the Hangul name as an alias for songs and groups (e.g. "방탄소년단" for BTS)
- Include common alternate spellings and romanizations
- For single-word or very short answers (member names like "V", "Jin"), keep aliases empty to avoid fuzzy-match collisions
- Verify every answer is a real, released work or real person — do not invent songs`
    }],
  });

  const raw = msg.content[0].type === 'text' ? msg.content[0].text.trim() : '';

  let parsed: unknown;
  try {
    const jsonStr = raw.startsWith('{') ? raw : (raw.match(/\{[\s\S]*\}/) ?? [''])[0];
    parsed = JSON.parse(jsonStr);
  } catch {
    return NextResponse.json({ error: 'AI returned malformed JSON.', raw }, { status: 500 });
  }

  return NextResponse.json(parsed);
}
