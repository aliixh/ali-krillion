# Stanillion — K-pop & BTS daily trivia game

Owner: Ali (beginner, learning web dev). Explain steps in plain words before doing them.

## What it is

A free daily trivia web game modelled on Krillion. Every day at 12:00 a.m. Pacific, every player gets the same 5 open-ended prompts (count set in `src/lib/game-config.ts`). The rarer your correct answer, the more points you score. Two daily modes:

- **BTS**: 5 prompts about BTS only.
- **K-pop**: 5 prompts about K-pop in general.

Two parts in one Next.js app: the **player site** and a private **admin dashboard** at `/admin`.

**Not in v1 (on purpose):** player accounts, friends, leaderboards, sharing. No copying of Krillion's art, logo, text or code (only the game-loop idea). No official BTS/HYBE art, logos or album covers; song and group names as text answers are fine.

## Tiers and scoring

| Tier | Name | Points | Meaning |
| --- | --- | --- | --- |
| 1 | Gangnam Style | 10 | Most common guess |
| 2 | Kpoppie | 30 | Common |
| 3 | Niche B-side | 60 | Fan-level |
| 4 | Nugu??? | 85 | Deep cut |
| 5 | 1 Monthly Listener | 100 | Rarest (exactly one per prompt) |
| – | Not accepted / time out | 0 | |

- A day is out of 500. Streams = score × 1,000 (perfect day = 500,000 streams). Days made before 2026-12-19 have 7 prompts; the server counts each day's real prompts.
- No speed bonus. The 25-second timer only adds pressure.
- Percentile ("you beat 72%") = share of today's finished plays with a lower score, computed on the server.

## Answer key rules (for Claude writing or editing answers)

**Always preserve Ali's manual admin edits.** Ali drags answers between tiers and adds/removes answers in the admin UI. The admin stamps every drag/edit/add in `answers.admin_edited_at` and logs every delete in `admin_answer_removals`.

- Never UPDATE or DELETE an answer where `admin_edited_at` is not null (unless Ali names that answer).
- Never re-add an answer whose text is in `admin_answer_removals` for that prompt.
- Re-read the live answers right before every write; Ali may have changed them minutes ago. Only add new answers and re-tier untouched ones.

1. **Read first.** SELECT the prompt's current answers before changing anything.
2. **Targeted changes only.** UPDATE/INSERT/DELETE the specific answers. Never delete all answers for a prompt and re-insert unless Ali says "reset this prompt".
3. **Flag, don't silently fix.** If a manual tier looks clearly wrong, say so. When Ali asks for a full fix, apply it and list every admin-sourced (`source = 'admin'`) answer you changed.
4. **Tiering:** high streams, recent releases, current/recent tours, title tracks = common (tier 1–2). Low streams, old, b-sides, one-off/obscure = rare (tier 4–5). Exactly **one** tier 5 per prompt, and every tier 1–5 has at least one answer.
5. **Titles = Spotify's exact titles** (kworb.net artist pages mirror them, e.g. "2! 3!", "Burning Up (FIRE)", "Interlude : Shadow"). Use kworb stream counts to set tiers. Prefer songs that are on Spotify; skip physical-only tracks.
6. **Be complete and verify:** for list prompts, enumerate the whole category from a source (every tour stop from Wikipedia tour pages, every feat./with song from each member's kworb page, every solo deal from news). Never invent songs, cities, credits or brand deals; if unsure, leave it out and say so.
7. **Aliases:** add common spellings and the Hangul title. Don't put one answer's name in another answer's aliases (it breaks matching). Countries are not aliases for cities.
8. **Size:** at least 20 answers (admin warns under 10); go bigger when the category is bigger. Flag doubts in `notes`.
9. Claude-written days are always `status = 'draft'`. Never edit a day dated today or earlier in `America/Los_Angeles`.

AI output format (for the admin Import JSON box):

```json
{
  "prompt": "Name a BTS b-side",
  "answers": [
    { "text": "Outro: Tear", "tier": 3, "aliases": ["outro tear", "tear outro"] }
  ],
  "notes": "anything uncertain"
}
```

## Database (Supabase)

Project `bqfmrcbxqkrbgaaqyrbp`. The schema lives in Supabase, `supabase/migrations/`, and `src/lib/database.types.ts`. Read those instead of duplicating it here.

- **Game tables:** `days`, `prompts`, `answers`, `plays`, `guesses`, `prompt_bank`, `answer_reports`. RLS on with no policies; all access goes through the server's secret key.
- **Reference tables** (use when writing answers, but they are **incomplete and partly wrong**, so double-check with Wikipedia): `bts_albums`, `bts_songs`, `bts_solo_discography`, `bts_members`, `bts_tours`, `bts_travel_shows`, `bts_travel_show_locations`, `kpop_artists`, `kpop_members`. Many other `bts_*`/`kpop_*` tables exist but are empty. Known gaps: no 2026 *Arirang* album or tour stops, `monthly_listeners_spotify` is empty, and some producer credits are wrong (e.g. Telepathy is not SUGA-produced).
- Schema or rule changes: use the MCP `apply_migration` tool (not `execute_sql`) and save the same SQL in `supabase/migrations/`.
- Never drop tables, delete rows in bulk or turn off security without asking. Use the **test** project unless Ali says otherwise.
- Gotcha: after enabling RLS, `service_role` needs `GRANT ALL ON ALL TABLES/SEQUENCES IN SCHEMA public` or it silently gets 42501.

## Player experience

1. **Home:** date, day number ("Stanillion #12"), countdown to next release, BTS and K-pop buttons. A mode already played today shows "See results".
2. **How to play** (first visit): "Name the rarest correct answer. Obvious answers barely count."
3. **Prompt screen ×5:** prompt, 25-second timer bar, one text box, Submit (Enter also submits). One answer per prompt. No typing suggestions.
4. **Instant feedback:** tier badge ("NICHE B-SIDE +60") or "not accepted", plus "You meant: Outro: Tear".
5. **Results:** score /500 and streams; your 5 answers with badges; score histogram (one 100-point bar per prompt) with your bar in yellow and "You beat X% of stans"; tap a prompt to reveal all accepted answers by tier plus "most popular answer today"; countdown.

**Fairness:** one play per mode per day per browser (localStorage + anonymous `player_id`; DB refuses duplicate plays). Answers are never sent to the browser before the player finishes all prompts. The server starts each prompt's clock and rejects late guesses (small grace). Closing the tab resumes; expired prompts score 0. Archive plays don't count toward the graph. Rate limit ~30 guesses/min per player.

## Answer matching

Server-side, stops at the first match:

1. **Clean:** lowercase, strip punctuation, extra spaces, accents, hyphens and a leading "the".
2. **Exact** match against answers and aliases.
3. **Fuzzy** (Fuse.js) for typos. Short answers get almost no slack ("V" must be "V"; "Jin" ≠ "Jun").
4. **No match** = 0, "not on our list". Typed text is saved for the Stats screen.

Keep tests for matching ("dynamit" → Dynamite, "V" → V only).

## Admin

At `/admin`, magic-link login (Supabase Auth) plus an `ADMIN_EMAILS` allowlist, re-checked in every `/api/admin/*` route.

- **Calendar:** month view, BTS and K-pop rows. Empty (grey; red if within 7 days), Draft (outline), Scheduled (purple), Live/Past (yellow/dim). Drag to move a day.
- **Day editor:** 5 prompt slots; tier columns of answer chips (add, ×, drag between tiers, click to edit aliases); Import JSON box; warnings for <10 answers, an empty tier, or duplicates; Mark Ready; Preview. Editing a live day only affects new guesses.
- **Prompt bank:** unscheduled prompt ideas tagged by mode.
- **Stats:** plays, average score, top **unaccepted** typed answers (one-click add), and answer reports.

**Making days:** Claude Code writes draft days straight into Supabase through the Supabase MCP. Ali reviews them in the admin and marks them Ready. Fill a week at a time (Pro usage is shared with chats). The Import JSON box is the no-setup backup.

## Midnight release

No button. Each day has a `date`; the server computes today's date in `America/Los_Angeles` and serves that day, so DST is handled automatically. A Vercel cron (`5 8 * * *` UTC, `/api/cron/check-tomorrow`) only checks that tomorrow is filled and emails Ali (Resend) if not.

## Server routes

| Route | Caller | Does |
| --- | --- | --- |
| `GET /api/today?mode=` | Player | Day number and prompt texts, never answers |
| `POST /api/play`, `POST /api/guess` | Player | Start a play; check one answer → tier, points, matched spelling |
| `GET /api/results?mode=` | Player | Score, percentile, histogram, full answer lists (only after all prompts) |
| `/api/admin/...` | Admin | Calendar, day save/edit, import, prompt bank |
| `GET /api/cron/check-tomorrow` | Vercel cron | Nightly check |

Cache `/api/today` until midnight; cache answer lists server-side; recompute the histogram at most once a minute.

## Visual design: "Purple Hour"

Night-time pixel-art concert world: dark purple sky, yellow stage lights.

| Name | Hex | Use |
| --- | --- | --- |
| Midnight | #140A26 | Page background |
| Grape | #2E1257 | Cards, panels |
| Royal | #5B2A9E | Secondary buttons, borders, timer track |
| Lavender | #B79CFF | Secondary text, Kpoppie tier |
| Butter | #FFD447 | Main buttons, score, your bar, 1 Monthly Listener (+ sparkle) |
| Cream | #FFF3B0 | Hover text, sparkles |
| Star white | #FBF7FF | Body text |
| Gangnam Style | #8C7BA8 | Tier 1 |
| Niche B-side | #E58CFF | Tier 3 |
| Nugu??? | #FFB547 | Tier 4 |
| Wrong / time out | #FF5C7A | Not accepted |

**Fonts:** Press Start 2P for short headings/buttons/badges only; Pixelify Sans or VT323 for prompts and body text.

**Background:** layered parallax (sky/stars, skyline, crowd with lightsticks, sparkles/spotlights), images in `/public/bg/` listed in one settings file, CSS animations, `image-rendering: pixelated`. Respect `prefers-reduced-motion`.

## Tech stack

Next.js 16 (App Router, `src/`), TypeScript, Tailwind CSS v4, Supabase (Postgres + Auth), Fuse.js, Vercel (hosting + cron), Resend (email), GitHub.

- Middleware must be `src/middleware.ts` (a root `middleware.ts` is silently ignored).
- Secrets only in `.env.local` (gitignored) and Vercel env vars, never in code or chat. Watch for a leading space when pasting `SUPABASE_SECRET_KEY`.
- `src/lib/supabase-server.ts` is server-only; never import it into browser code.
- Local admin login needs `http://localhost:3000/auth/callback` in Supabase Auth → URL Configuration.

## Build phases

1. Skeleton ✅ 2. Play with fake data ✅ 3. Database + player routes ✅ 4. Admin ✅ 5. Results graph + stats ✅
6. **Art and polish:** parallax art, badge animations, optional sounds (off by default), mobile layout (375 px), reduce motion.
7. **Launch:** caching, rate limit, Resend key, Vercel deploy and env vars, custom domain, a queue 2 weeks deep, 10 friend testers.

**Extra v1 specs:** local streak, archive, "Report a missing answer" button, privacy note page, Vercel Web Analytics, keyboard play and readable contrast.

**Later:** share card (no spoilers), "Too Clever" tier, practice mode, themed weeks, accounts/leaderboards.

## Habits

- Commit after each working step with a clear message.
- When something breaks, explain *why*, not just the fix.
- Work in small steps; Ali is learning.

## Open questions

- Play both modes daily with separate graphs? (assumed yes)
- Keep the timer at 25 s, or lengthen it for long song titles?
