# Stanillion — K-pop & BTS daily trivia game: design doc

Dec 17, 2026 · @Ali Huang

## Overview

Stanillion is a free daily trivia web game for K-pop and BTS fans, modelled on Krillion. Every day at 12:00 a.m. Pacific time, every player gets the same 7 open-ended prompts. The rarer the correct answer you give, the more points you score.

There are two daily modes, picked from the home screen:

- **Stanillion: BTS**, with 7 prompts about BTS only (“Name a BTS b-side”, “Name a song Jimin wrote on”).
- **Stanillion: K-pop**, with 7 prompts about K-pop in general (“Name a 4th-gen girl group”, “Name a K-pop song with a number in the title”).

The project has two separate parts:

1. **The player site**, the game the public plays.
2. **The admin dashboard**, a private page only you can open. There you write prompts, let AI draft answer lists, edit them, and schedule days ahead.

**Goals for version 1**

- Play feels like Krillion: 7 timed prompts, rarity tiers, a score, a results graph, and a reveal of other accepted answers.
- Pixel-art look in purple and yellow, with an original, animated background.
- Scheduling takes you minutes per day, and days release on their own at midnight PT.
- Simple enough for you to learn and maintain with Claude’s help.

**Not in version 1 (on purpose)**

- No friends, accounts for players, leaderboards or sharing.
- No copying of Krillion’s art, logo, text or code. Stanillion copies the *idea* of the game loop, which is fine; it uses its own name, art and words.
- No official BTS/HYBE art, logos or album covers anywhere on the site, since those are copyrighted. Words such as song titles in answers are fine.

## How Krillion works, and how Stanillion maps to it

Krillion gives everyone the same 7 open-ended prompts a day, 25 seconds each, and scores each accepted answer by a rarity tier. Its rarity is decided in advance by the game’s maker, not worked out live from player data ([PC Guide](https://www.pcguide.com/news/todays-krillion-prompts-answers-including-one-in-a-krillion-for-december-11-dive-149/)). That is good news: Stanillion can do the same, with you (helped by AI) deciding each answer’s tier.

| Krillion tier | Krillion points | Stanillion tier | Stanillion points | Example for “Name a BTS song” |
| --- | --- | --- | --- | --- |
| Plankton | 10 | Gangnam Style | 10 | Dynamite |
| Schooler | 30 | Kpoppie | 30 | Fake Love |
| Rare | 60 | Niche B-side | 60 | Outro: Tear |
| Deep Cut | 85 | Nugu??? | 85 | Converse High |
| One in a Krillion | 100 | 1 Monthly Listener | 100 | an early unreleased mixtape track |
| Not accepted / time out | 0 | Not accepted / time out | 0 | (anything not on the list) |

Krillion’s points come from [The Word Finder](https://www.thewordfinder.com/misc-solvers/krillion-answers/). Krillion also has a “Too Clever” tier for the obvious “obscure” answer everyone thinks of ([Her Campus](https://www.hercampus.com/culture/where-to-find-krillion-answers/)); Stanillion skips it in version 1 to keep things simple (see Extra specs).

**What Stanillion copies (the idea):** 7 daily prompts, a timer per prompt, rarity tiers with fixed points, a total score turned into a fun number, and a results screen.

**What Stanillion does its own way:** the name, a climb up the charts in place of an ocean dive, the tier names, the purple/yellow pixel art, and every word of text. Krillion turns points into metres dived; Stanillion turns them into **streams** (score × 1,000), so a perfect day is 700,000 streams.

## Player experience

A player opens the site, picks BTS or K-pop, answers 7 prompts in about 3 minutes, and lands on a results screen. No sign-up is needed.

### Daily flow

1. **Home screen.** Shows today’s date, the day number (“Stanillion #12”), a countdown to the next release, and two big buttons: **BTS** and **K-pop**. A mode already played today shows “See results” instead. *Why:* players come back daily, so the countdown and day number build a habit.
2. **How to play** (first visit only). One pixel-art card: “Name the rarest correct answer. Obvious answers barely count.” *Why:* the rarity twist is not obvious, and players who miss it score low and leave.
3. **Prompt screen, 7 times.** The prompt in big pixel text, a 25-second timer bar, one text box, and a Submit button. Pressing Enter also submits. *Why one answer:* Krillion’s tension comes from having one shot.
4. **Instant feedback.** After each answer, a short animation shows the tier badge (“NICHE B-SIDE +60”) or “not accepted”. The correct spelling of what they matched shows too (“You meant: Outro: Tear”).
5. **Results screen.** Covered below.

### Typing help

As the player types, show *no* suggestions, or the game becomes “pick from a list”. Instead, the matching step forgives spelling slips and alternate names (see Answer matching). Krillion added autocorrect later because exact typing felt unfair.

### Results screen

- **Total score** out of 700, and streams earned (score × 1,000, so a perfect 700 is 700,000 streams).
- **Your 7 answers,** each with its tier badge and points.
- **Where you landed graph:** a bar chart of how many players got each score range today (0–99, 100–199, … 600–700), with your bar in yellow and “You beat 72% of stans” above it. *Why:* this is the “compared to others” feeling without needing friends or accounts.
- **Answer reveal:** tap any prompt to open its full accepted-answer list, grouped by tier, plus “most popular answer today” (the one most players typed).
- **Come back tomorrow** countdown.

### Rules that keep it fair

- One play per mode per day per browser. The browser remembers this in local storage (a small save area inside the browser), and the server also records a random anonymous player ID. A determined person can clear their browser and replay; that is fine for version 1.
- Answers and tiers are never sent to the browser *before* the player answers. Otherwise anyone could open the browser’s developer tools and see them. The server checks each answer.
- A player who closes the tab mid-game resumes where they left off; an unanswered prompt whose timer ran out counts as 0.
- The archive of past days is playable for fun, but archive scores do not count toward that day’s graph.

## Admin experience

The admin dashboard lives at `/admin` on the same site, behind a login only you have. It has four screens: Calendar, Day editor, Prompt bank, and Stats.

### Calendar (home of the admin)

A month view with two rows per day, BTS and K-pop. Each cell shows a status:

- **Empty** (grey): nothing scheduled. Days within the next 7 that are empty turn red, so you never miss one.
- **Draft** (outline): some prompts exist but the day is not ready.
- **Scheduled** (purple): 7 prompts, each with answers, marked ready. It will go live on its date.
- **Live / Past** (yellow / dim): already released. Past days become the archive.

Click any cell to open the Day editor. Drag a scheduled day onto another date to move it.

### Day editor

One page per day and mode, with 7 prompt slots.

1. **Type a prompt** (“Name a song from BTS’s Wings album”), or pull one from the Prompt bank.
2. **Get the answers.** Usually Claude Code has already written the day as a draft (see “Making answers with your Claude plan” below). Or paste Claude’s JSON into the **Import JSON** box. *Why AI:* writing 40+ answers for 7 prompts every day by hand is the slowest part of running the game.
3. **Edit freely.** Each tier is a column of answer chips. You can type to add, click × to delete, drag a chip between tiers, or click a chip to add alternate spellings (“Butter” also accepts “buttr”, “butter bts”). To redo a prompt, ask Claude Code to rewrite it, or paste new JSON. *Why:* AI will sometimes be wrong about K-pop facts, so you are the final judge.
4. **Check the warnings.** The editor flags a prompt with fewer than 10 answers, an empty tier, or the same answer in two tiers.
5. **Mark the day Ready.** A day with all 7 prompts ready shows as Scheduled on the calendar.
6. **Preview** plays the day exactly as a player would, without saving a score.

You can also edit a live day (to add an answer players typed that should have counted). Changes apply to new answers only; already-scored answers keep their score.

### Prompt bank

A list of prompt ideas not yet scheduled, tagged BTS or K-pop. Fill it by asking Claude Code, for example “add 20 BTS prompt ideas to prompt\_bank”. *Why:* when you sit down to fill a week, you start from a list, not a blank page.

### Stats

For each past day: number of plays, average score, and the top **unaccepted** answers players typed. That last list is gold: it shows answers you forgot, which you can add with one click.

### How midnight release works

No one presses a button at midnight. Each scheduled day is saved with its date, such as `2026-12-25`. When a player opens the site, the server works out today’s date in the `America/Los_Angeles` time zone and serves the day with that date. At 12:00 a.m. Pacific, “today” changes, so the new day appears by itself. *Why this way:* it has no moving parts that can fail, and it handles daylight saving time automatically, since the time zone name (not a fixed offset) is used.

A small scheduled job still runs at 12:05 a.m. Pacific each night. It does not release anything; it checks tomorrow is filled and emails you if it is not.

### Making answers with your Claude plan instead of the API

In version 1, make answer lists with the Claude you already pay for, not a paid API button. Claude Code connects straight to your database and writes each day as a **draft**; you then review and edit it in the admin before marking it Ready. The “AI draft answers” button (Claude API) becomes an optional add-on for later.

There are three ways to do it, from most automatic to simplest.

**Way 1 (recommended): Claude Code + the Supabase connection.** Supabase offers an official MCP server, a plug-in that lets Claude read and write your database when you ask ([Supabase docs](https://supabase.com/docs/guides/ai-tools/mcp)). *Why it fits:* you already use Claude Code, it is covered by Pro, and nothing is copied by hand.

1. In your project folder’s terminal, run: `claude mcp add --scope project --transport http supabase "https://mcp.supabase.com/mcp"`. Then start Claude Code, type `/mcp`, pick supabase, and log in ([setup guide](https://mcp.so/blog/supabase-mcp-claude-code-setup)). *Why:* this is the one-time step that hands Claude the key to your database.
2. Save a reusable instruction file in your project (a Claude Code **skill**, for example `make-day`). It says: write 7 prompts, 20–60 real answers each, sorted into the 5 tiers with aliases and Hangul names; save them with `status = draft`; never touch days that are live or past. *Why:* you type the rules once, and every day comes out the same shape.
3. Each week, ask: “Use make-day to fill Dec 22–28, BTS and K-pop.” Claude writes 14 draft days into the database.
4. Open the admin calendar, fix anything wrong, and mark each day Ready.

Safety rules for Way 1: connect it to your **testing** Supabase project first; tell it to only ever write drafts; and read what it plans to run before you approve it. Claude Code asks before each database action, so do not switch that off.

**Way 2: Claude chat with the Supabase connector.** Supabase is listed as an official connector in the Claude app ([Supabase blog](https://supabase.com/blog/claude-connector)), so you could do the same from claude.ai, even on your phone. *Why you might:* handy when you are away from your laptop. *Why it is second:* the skill and project rules live in your Claude Code folder, so Way 1 is more consistent.

**Way 3 (simplest, no setup): copy and paste.** Make a Claude Project in the Claude app with the answer rules as its instructions. Ask it for a day, and it replies in the JSON format shown in Answer matching. Paste that into an **Import JSON** box on the admin day editor, and the tier columns fill in. *Why build this anyway:* it never breaks, needs no keys, and is your backup if the connection ever stops working.

**What to build:** add the Import JSON box to the day editor (Build phase 4), set up Way 1, and skip the Claude API until you want a one-click button inside the admin.

One limit to know: Pro usage is shared between your chats and Claude Code, so fill a week at a time rather than one day at a time.

## Visual design

The look is a night-time pixel-art concert world: dark purple sky, yellow stage lights, and a glowing lightstick that climbs a pixel music chart as your streams go up. Purple also nods to the BTS fan phrase “I purple you” without using any official art.

### Color scheme: “Purple Hour”

| Name | Hex | Used for |
| --- | --- | --- |
| Midnight | #140A26 | Page background, darkest sky |
| Grape | #2E1257 | Cards and panels |
| Royal | #5B2A9E | Buttons (secondary), borders, timer bar track |
| Lavender | #B79CFF | Secondary text, outlines, Kpoppie tier |
| Butter | #FFD447 | Main buttons, score, your bar on the graph, highlights |
| Cream | #FFF3B0 | Text on Butter buttons’ hover, sparkles |
| Star white | #FBF7FF | Main body text |
| Tier: Gangnam Style | #8C7BA8 | Dusty grey-purple (common, quiet) |
| Tier: Niche B-side | #E58CFF | Pink-purple |
| Tier: Nugu??? | #FFB547 | Amber |
| Tier: 1 Monthly Listener | #FFD447 + sparkle animation | Butter with a shimmering pixel sparkle |
| Wrong / time out | #FF5C7A | Not-accepted feedback |

The tiers brighten from dull purple to gold, so a player feels the rarity before reading the label. Butter text on Midnight has very high contrast, so it stays readable.

### Fonts

- **Headings, buttons, tier badges:** [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P), the classic 8-bit arcade font. Use it only for short text, since it is hard to read in long lines.
- **Prompts, answers, body text:** [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) or [VT323](https://fonts.google.com/specimen/VT323). Both look pixel-ish but are easy to read.

All three are free Google Fonts you can use in any project.

### Animated pixel background

The background is made of 3–4 transparent image layers stacked on top of each other, each moving at a different speed. This trick is called **parallax**, and it makes a flat picture feel deep.

1. **Far layer:** sky with twinkling stars (slowest).
2. **Middle layer:** city skyline or stadium silhouette.
3. **Near layer:** crowd with lightsticks swaying.
4. **Effects:** drifting sparkles and moving spotlight beams.

How to make them:

1. **Generate the art with an AI image tool.** A pixel-art-specific tool such as [Retro Diffusion](https://www.retrodiffusion.ai/) gives cleaner pixels than general tools. Prompt it for each layer separately, such as “pixel art night city skyline silhouette, purple and yellow palette, transparent background, 16-bit”. Claude itself does not make images, but it can write these prompts for you.
2. **Clean up in a pixel editor.** AI “pixel art” often has blurry or uneven pixels. Free [Piskel](https://www.piskelapp.com/) (in the browser) or paid Aseprite let you fix pixels, reduce colors to the palette above, and draw small looping animations (a 4-frame twinkle or crowd sway). This step is what makes it look truly pixel and not just “AI-ish”.
3. **Animate in the browser with plain CSS.** No game library is needed. Each layer is a background image that slides sideways forever with a CSS animation, and small loops use sprite sheets (one image holding every frame). The CSS rule `image-rendering: pixelated` keeps pixels sharp when scaled up.
4. **Keep it swappable.** Put all background images in one folder (`/public/bg/`) and list them in one settings file, so you can replace the art later without touching game code.

Respect the “reduce motion” setting some players turn on: when it is on, the layers stand still.

## Tech stack

Use **Next.js (which is built on React) + Supabase + Vercel**, written in TypeScript. This is one of the most common beginner-friendly stacks, so Claude knows it very well and tutorials are everywhere.

First, three words you will see a lot:

- **Frontend:** the part that runs in the player’s browser: screens, buttons, animations.
- **Backend:** the part that runs on a server you control: checking answers, saving scores, talking to the AI. Players cannot see or change it.
- **Database:** where data is stored permanently: prompts, answers, scores.

Next.js is handy because one project holds both the frontend *and* the backend. You do not need two separate apps.

| Piece | Choice | What it does | Why this one |
| --- | --- | --- | --- |
| Language | TypeScript | JavaScript with labels on data (“this is a number”) | Catches mistakes before you run the code; Claude writes it well |
| Frontend + backend | [Next.js](https://nextjs.org/) | Builds pages (React) and server code (“API routes”) in one project | One project, one deploy; the most popular React framework |
| Styling | [Tailwind CSS](https://tailwindcss.com/) | Style by adding short class names like `bg-purple-900` | Fast to tweak colors and spacing; put the palette in its config once |
| Database + login | [Supabase](https://supabase.com/) | A hosted Postgres database, admin login, and file storage | Free tier, a friendly table editor in the browser, login built in |
| Hosting | [Vercel](https://vercel.com/) | Puts the site on the internet and runs the nightly job | Made by the Next.js team; push code to GitHub and it deploys itself |
| AI answer drafts | Claude Code + [Supabase MCP](https://supabase.com/docs/guides/ai-tools/mcp) | Claude writes draft days straight into your database | Covered by your Pro plan; no API key or extra cost |
| Spelling forgiveness | [Fuse.js](https://www.fusejs.io/) | “Fuzzy” text matching (“dynamit” still finds “Dynamite”) | Small, free, simple |
| Results graph | Hand-made bars in HTML/CSS, or [Recharts](https://recharts.org/) | Draws the score histogram | 7 bars is easy by hand and keeps the pixel look; Recharts if you want more later |
| Nightly email | [Resend](https://resend.com/) | Sends you the “tomorrow is empty” email | Free tier, a few lines of code |
| Code storage | [GitHub](https://github.com/) | Saves every version of your code online | Vercel deploys from it; you can undo any mistake |
| Pixel art | Retro Diffusion + Piskel/Aseprite | Make and clean up the background art | See Visual design |

**Your Claude Pro plan covers everything in version 1.** You use Claude Code both to write the game and to make each day’s answers. The Claude API, billed separately through a [Claude Console](https://console.claude.com/) account, is only needed if you later want a one-click “AI draft answers” button inside the admin. That would cost a few cents a day.

**Why not something simpler?** A single HTML file cannot save scores or hide answers, and a no-code tool cannot do the custom scoring. **Why not something bigger?** A separate backend in Python or Express, or a game engine like Phaser, adds a second thing to learn and host for no gain here.

## Data model

Stanillion needs 7 database tables. Think of each table as a spreadsheet tab: each row is one thing, each column is one fact about it. You can view and edit all of them in Supabase’s table editor.

| Table | One row is… | Key columns |
| --- | --- | --- |
| `days` | One mode on one date | `id`, `date` (e.g. 2026-12-25), `mode` (bts / kpop), `status` (draft / ready), `day_number` |
| `prompts` | One of the 7 prompts in a day | `id`, `day_id`, `position` (1–7), `text` (“Name a BTS b-side”) |
| `answers` | One accepted answer to a prompt | `id`, `prompt_id`, `text` (“Outro: Tear”), `tier` (1–5), `aliases` (list of other spellings), `source` (ai / admin / player-suggested) |
| `plays` | One player’s run of one day | `id`, `day_id`, `player_id` (random, anonymous), `total_score`, `started_at`, `finished_at` |
| `guesses` | One typed answer in a play | `id`, `play_id`, `prompt_id`, `typed_text`, `matched_answer_id` (empty if not accepted), `points`, `time_taken_ms` |
| `prompt_bank` | A prompt idea not yet scheduled | `id`, `mode`, `text`, `used` (yes/no) |
| answer\_reports | A player’s “this should count” report | id, prompt\_id, text, created\_at |

Two rules make the data trustworthy:

- **One day per date and mode.** The database refuses a second BTS day for the same date. *Why:* the server must never be unsure which day is “today”.
- **One play per player per day.** The database refuses a second `plays` row with the same `player_id` and `day_id`. *Why:* it keeps the results graph honest.

The `guesses` table powers three features at once: the results graph (from `plays.total_score`), “most popular answer” (count of `matched_answer_id`), and your “answers you forgot” list in Stats (most common `typed_text` where nothing matched).

How much room this needs: a day with 10,000 players is about 70,000 `guesses` rows, roughly 10 MB. Supabase’s free plan allows 500 MB per project ([Supabase pricing](https://supabase.com/pricing)), so delete or summarise old `guesses` rows after 30 days once the game grows.

## Answer matching and scoring

The server decides if a typed answer counts in four steps, from strict to forgiving. It stops at the first step that finds a match.

1. **Clean up the text.** Make it lowercase, remove punctuation, extra spaces, accents and a leading “the”. “  The TRUTH Untold!! “ becomes “truth untold”. *Why:* players should not lose points for capital letters or a stray comma.
2. **Exact match** against every answer and alias for that prompt (cleaned the same way). “jk” matches the answer “Jungkook” if “jk” is in its aliases.
3. **Fuzzy match** with Fuse.js, for typos. Short answers get almost no slack, long ones more: “Dynamit” matches “Dynamite”, but “V” must be exactly “V”. *Why the length rule:* with short names, one wrong letter often makes a *different* real name (“Jin” vs “Jun”).
4. **No match** = 0 points, shown as “not on our list”. The typed text is still saved for your Stats screen.

Answers in Korean letters (방탄소년단) count too: the AI draft adds each answer’s Hangul name as an alias. Players may answer each prompt only once, so a fuzzy match that guesses wrong is the main risk; the editor’s Preview lets you test tricky spellings.

### Points

- Gangnam Style 10, Kpoppie 30, Niche B-side 60, Nugu??? 85, 1 Monthly Listener 100. A day is out of 700.
- No speed bonus in version 1, matching Krillion. The 25-second timer only adds pressure.
- **Percentile** (“you beat 72%”) = share of today’s finished plays with a lower score. Work it out on the server when the results screen loads.

### What the AI returns

Claude (in Claude Code or the Claude app) gives each day’s answers in a fixed format (JSON, a simple text format code can read). That way they can be saved straight into the database or pasted into the Import JSON box:

```json
{
  "prompt": "Name a BTS b-side",
  "answers": [
    { "text": "Outro: Tear", "tier": 3, "aliases": ["outro tear", "tear outro"] },
    { "text": "Fake Love", "tier": 2, "aliases": [] }
  ],
  "notes": "Fake Love was a title track, so consider removing it."
}
```

The make-day skill tells Claude: only real, released songs or real people; 20 to 60 answers; how fans would judge rarity for each tier; flag anything uncertain in `notes`. You still review everything before Ready.

## How the admin and player sides connect

The player site and the admin dashboard are two sets of pages inside the **same** Next.js app, sharing one database. The admin side writes days into the database; the player side reads only today’s day from it. Neither browser ever talks to the database or the AI directly; everything goes through the server.

*Diagram: Only the server talks to the database and the AI (Stanillion architecture · one app, two front doors)*

Players and you enter through different doors (the Game API and the Admin API), but both land on the same data. Claude Code, on your laptop, also writes draft days straight into Supabase through its MCP connection. The admin door checks your login before doing anything.

### The server routes

A **route** is a web address the server answers, like a function you can call over the internet.

| Route | Who calls it | What it does |
| --- | --- | --- |
| `GET /api/today?mode=bts` | Player | Returns today’s day number and prompt texts, never the answers |
| `POST /api/guess` | Player | Sends one typed answer; returns tier, points, and matched spelling |
| `GET /api/results?mode=bts` | Player | Returns score, percentile, graph counts, and the full answer lists (only after all 7 are done) |
| `GET /api/admin/days?month=2026-12` | Admin | Calendar data |
| `POST /api/admin/days` | Admin | Saves or edits a day, its prompts, and answers |
| `POST /api/admin/import` | Admin | Saves a day pasted into the Import JSON box |
| `GET /api/cron/check-tomorrow` | Vercel’s scheduler | The nightly check |

### Keeping the admin side yours

1. **Login with Supabase Auth.** You sign in with email (a “magic link” sent to your inbox, so there is no password to forget). *Why:* it is built into Supabase, so you do not write login code yourself.
2. **An admin list.** After login, the server checks your email is on an `ADMIN_EMAILS` list. Anyone else who signs in sees “not allowed”. *Why:* logging in proves who you are; the list decides what you may do.
3. **Every admin route checks again.** Hiding the admin page is not enough, since anyone can call a route directly. Each `/api/admin/...` route repeats the check.
4. **Secrets stay on the server.** Supabase’s secret key and the Resend key are stored as **environment variables**: secret settings saved in Vercel, never written into the code or sent to browsers. *Why:* a leaked Supabase secret key would let strangers change your game’s data.
5. **Database rules as a backup.** Turn on Supabase’s Row Level Security, which blocks any request that does not come through your server’s master key. If a bug ever exposes the database address, it still refuses strangers.

### Keeping the player side fair

- The server only sends a prompt’s answers after the player finishes all 7.
- The server starts each prompt’s 25-second clock itself and rejects guesses that arrive late (with a few seconds’ grace for slow connections).
- A simple rate limit (for example 30 guesses per minute per player ID) blocks scripts that spam guesses.

## Deployment and hosting

Stanillion goes live on Vercel (the app) and Supabase (the database), both free to start, with an optional custom domain for about $10–15 a year. Once set up, every change you save to GitHub goes live on its own in about a minute.

### One-time setup

1. **Create a GitHub account and repository** (a folder for your project online). *Why:* Vercel watches it and redeploys whenever the code changes, and you can always roll back.
2. **Create a Supabase project** and run the table-setup script (Claude Code writes it). Copy the project URL and keys. *Why:* this is your live database.
3. **Import the GitHub repository into Vercel.** In Vercel’s project settings, add the environment variables: Supabase URL and keys, `ADMIN_EMAILS`, `RESEND_API_KEY`, and a `CRON_SECRET`. *Why:* secrets live here, not in your code.
4. **Add the nightly job** in a file called `vercel.json`. Vercel’s schedules use UTC time, so 12:05 a.m. Pacific is `5 8 * * *`. On the free Hobby plan a job runs at most once a day and may fire anywhere within its hour ([Vercel docs](https://vercel.com/docs/cron-jobs/usage-and-pricing)), which is fine for a reminder email. Release itself never depends on it.
5. **Buy a domain** (optional), like `stanillion.com`, and connect it in Vercel. *Why:* it is easier to share than `stanillion-abc123.vercel.app`.

Use two environments: a **preview** (Vercel makes one for every branch, so you can test changes) and **production** (the real site). Use a second Supabase project for testing so you never break real data.

### Handling many players

The busiest moment is just after midnight Pacific, when fans rush in. Three choices keep it fast and cheap:

- **Cache today’s prompts.** `/api/today` returns the same thing to everyone, so tell Vercel to keep a copy at its servers around the world until midnight. Thousands of players then cost one database read. *Why:* “caching” means reusing a saved answer instead of rebuilding it each time.
- **Keep guesses small.** Each guess is one tiny write. The answer list for a prompt is cached on the server, so matching does not hit the database.
- **Pre-compute the graph.** Recount the score histogram at most once a minute, not per player.

### Free-plan limits and when to pay

| Service | Free plan | Watch for | Upgrade |
| --- | --- | --- | --- |
| [Supabase](https://supabase.com/pricing) | 500 MB database, 5 GB data out per month | Read-only mode past 500 MB; a project pauses after a week with no activity | Pro, $25/month |
| [Vercel](https://vercel.com/pricing) | Hobby: personal, non-commercial use | Adding ads or charging money means moving to Pro | Pro, $20/month |
| Claude API | Pay as you go | Not needed in version 1 | Only for a one-click button later |
| Domain | none | Yearly renewal | \~$10–15/year |

A daily game with steady players will not trigger Supabase’s inactivity pause ([Supabase docs](https://supabase.com/docs/guides/platform/project-pausing)). Expect the free plans to handle a few thousand daily players; upgrade when Supabase’s usage page nears the limits.

## Building it with Claude in your IDE

Build Stanillion with **Claude Code inside VS Code** (or Cursor), signed in with your Claude Pro plan. Pro already includes Claude Code in VS Code, its forks like Cursor, and JetBrains editors, with no API key needed ([Claude Code docs](https://code.claude.com/docs/en/vs-code)). Claude Code reads your project files, writes code, runs commands, and shows each change for you to accept.

### A note on OpenClaw

OpenClaw is an independent open-source agent, not an Anthropic product ([Educative](https://www.educative.io/courses/learn-openclaw/what-is-openclaw)). It runs on your computer as a background helper and connects to Claude through an **API key** you pay for per use, not your Pro plan. It is built for automating tasks across apps and chat tools, not for editing code in your IDE. For building this game, Claude Code is the simpler, included, and safer choice. If you still want OpenClaw later (say, to post the daily prompts to a Discord), give it only the access it needs.

### Before you start

1. Install [VS Code](https://code.visualstudio.com/), [Node.js](https://nodejs.org/) (the LTS version), and [Git](https://git-scm.com/). *Why:* Node runs Next.js on your computer; Git saves versions.
2. Install the Claude Code extension from VS Code’s Extensions panel and sign in with your Pro account.
3. Export this doc as Markdown (⋯ beside the doc’s name, then Export, then Markdown), move the file into your project folder, and rename it `CLAUDE.md`. *Why:* Claude Code reads `CLAUDE.md` automatically at the start of every session, so it always knows the plan, colors, and tier names without you repeating them.
4. Pro has usage limits shared with your chats. Work in small steps, start a fresh conversation for each phase, and ask Claude to explain anything new. You are learning, not just shipping.

### Build phases

Each phase ends with something you can click and test. Start each one by asking Claude Code to plan it before writing code.

1. **Skeleton (day 1–2).** “Create a Next.js app with TypeScript and Tailwind. Add the Purple Hour colors and pixel fonts from CLAUDE.md. Make a home page with BTS and K-pop buttons.” Push to GitHub and deploy to Vercel right away. *Why so early:* deploying a tiny app first means deployment problems show up when they are easy to fix.
2. **Play with fake data (days 3–5).** Hard-code one day of 7 prompts and answers in a file. Build the prompt screen, timer, matching, feedback, and results screen. *Why fake data:* you can perfect the fun part before databases enter the picture.
3. **Database (days 6–8).** Create the Supabase tables, move the fake day into them, and build the player routes (`/api/today`, `/api/guess`, `/api/results`) with server-side checking and the anonymous player ID.
4. **Admin (days 9–13).** Login with the admin list, the calendar, the day editor with manual answer entry, and the Import JSON box. Then set up the make-day skill so Claude Code can write draft days through the Supabase connection.
5. **Results graph and stats (days 14–15).** The score histogram, percentile, answer reveal, and the admin Stats screen.
6. **Art and polish (days 16–18).** Drop in your parallax background layers, tier badge animations, sounds (optional, off by default), mobile layout, and “reduce motion”.
7. **Launch (days 19–21).** Nightly check job, caching, rate limit, custom domain, fill the queue 2 weeks ahead, invite 10 friends to test, then share.

The days are a rough guide for a beginner working a couple of hours a day.

### Habits that save you

- After each working step, commit to Git with a clear message (“timer works”). Claude Code can do this for you.
- When something breaks, paste the full error into Claude Code and ask *why* it happened, not just for a fix.
- Ask for small tests on the matching code (“dynamit” → Dynamite, “V” → V only). Matching bugs are the ones players notice most.

## Instructions for Claude Code: Supabase setup

This section is written for Claude Code to follow. Save the whole doc as `CLAUDE.md` in the project folder, then type in Claude Code: **“Follow the Supabase setup section in CLAUDE.md, one step at a time, and stop after each step so I can check.”**

Claude Code: the Supabase MCP server is connected. Follow these steps in order. Explain each step in plain words before doing it; the owner is a beginner.

### Rules for every step

- Work only on the Supabase project the owner confirms in step 1. If more than one project exists, ask which one; prefer a project named “test”. Never change a project the owner calls production unless they say so in this conversation.
- Make every table or rule change with the MCP `apply_migration` tool, never `execute_sql`, and give each migration a short name. Also save the same SQL in `supabase/migrations/` in the repo, so the history is kept in Git.
- Never drop a table, delete rows or turn off security without asking first.
- Never write secret keys into code or chat. Secrets go only in `.env.local`, which must be listed in `.gitignore`.
- Day content written by Claude is always saved with `status = 'draft'`. Never edit a day whose date is today or earlier in `America/Los_Angeles` time.

### Step 1: Pick the project

List the owner’s Supabase projects and ask which one to use. Confirm its name and region before going on.

### Step 2: Create the tables

Apply this as one migration named `create_game_tables`:

```sql
create table days (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  mode text not null check (mode in ('bts', 'kpop')),
  status text not null default 'draft' check (status in ('draft', 'ready')),
  day_number int,
  created_at timestamptz not null default now(),
  unique (date, mode)
);

create table prompts (
  id uuid primary key default gen_random_uuid(),
  day_id uuid not null references days(id) on delete cascade,
  position smallint not null check (position between 1 and 7),
  text text not null,
  unique (day_id, position)
);

create table answers (
  id uuid primary key default gen_random_uuid(),
  prompt_id uuid not null references prompts(id) on delete cascade,
  text text not null,
  tier smallint not null check (tier between 1 and 5),
  aliases text[] not null default '{}',
  source text not null default 'ai' check (source in ('ai', 'admin', 'player')),
  created_at timestamptz not null default now()
);
create unique index answers_unique_per_prompt on answers (prompt_id, lower(text));

create table plays (
  id uuid primary key default gen_random_uuid(),
  day_id uuid not null references days(id) on delete cascade,
  player_id uuid not null,
  total_score int not null default 0 check (total_score between 0 and 700),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  unique (day_id, player_id)
);
create index plays_day_score on plays (day_id, total_score);

create table guesses (
  id uuid primary key default gen_random_uuid(),
  play_id uuid not null references plays(id) on delete cascade,
  prompt_id uuid not null references prompts(id) on delete cascade,
  typed_text text not null default '',
  matched_answer_id uuid references answers(id) on delete set null,
  points smallint not null default 0 check (points in (0, 10, 30, 60, 85, 100)),
  prompt_started_at timestamptz not null,
  time_taken_ms int,
  created_at timestamptz not null default now(),
  unique (play_id, prompt_id)
);
create index guesses_prompt on guesses (prompt_id);

create table prompt_bank (
  id uuid primary key default gen_random_uuid(),
  mode text not null check (mode in ('bts', 'kpop')),
  text text not null,
  used boolean not null default false,
  created_at timestamptz not null default now()
);

create table answer_reports (
  id uuid primary key default gen_random_uuid(),
  prompt_id uuid not null references prompts(id) on delete cascade,
  text text not null,
  created_at timestamptz not null default now()
);
```

Tier numbers mean: 1 Gangnam Style (10 points), 2 Kpoppie (30), 3 Niche B-side (60), 4 Nugu??? (85), 5 1 Monthly Listener (100).

### Step 3: Lock the tables

Apply a migration named `enable_rls` that turns on Row Level Security for all 7 tables and adds **no** policies. This blocks every request made with the public key, so all reads and writes must go through the Next.js server using the secret key. Then run the MCP security advisor check and report anything it flags.

### Step 4: Add test data

Insert two draft days for tomorrow’s date (Pacific time), one `bts` and one `kpop`, each with 7 prompts and at least 15 answers spread across all 5 tiers, with aliases and Hangul names where they exist. Use only real, released songs and real people. Then add 10 ideas to `prompt_bank` for each mode. Show the owner a short summary of what was added.

### Step 5: Connect the code

1. Generate TypeScript types with the MCP tool and save them to `lib/database.types.ts`.
2. Get the project URL and the publishable (public) key with the MCP tools. Write them to `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. Add an empty line `SUPABASE_SECRET_KEY=` and tell the owner exactly where to copy the secret key from in the Supabase dashboard (Project Settings, API Keys). The owner pastes it in themselves.
4. Check that `.env.local` is in `.gitignore`.
5. Create `lib/supabase-server.ts`, a server-only client that uses the secret key. Never import it into browser code.

### Step 6: Report back

List the tables with their row counts, the migrations applied, and anything the owner still has to do by hand. For now that is: paste the secret key, and later set the login redirect URL in Supabase (Authentication, URL Configuration) once the site has a web address.

## Extra specs, risks and costs

### Added specs for version 1

- **Mobile first.** Most fans will play on phones: big tap targets, the keyboard must not cover the text box, and the layout works at 375 px wide.
- **Local streak.** “5-day streak” stored in the browser, no account needed. It brings players back daily.
- **Archive.** Past days playable for fun (scores do not count). It gives new players something to do.
- **Day number and countdown** on every screen, like Krillion.
- **“Report a missing answer” button** on the reveal screen. Reports land in your Stats screen so you can add answers.
- **Accessibility.** Text never only in Press Start 2P for long lines, readable contrast, keyboard play, and the reduce-motion setting.
- **Simple analytics.** [Vercel Web Analytics](https://vercel.com/docs/analytics) shows visitors per day without cookies.
- **Privacy note.** One short page: no accounts, a random ID in the browser, typed answers stored to improve the game.

### Later, when version 1 is stable

- Shareable result card (“Stanillion #12 💜 540/700”) with no answers spoiled.
- A “Too Clever” tier for the famous “obscure” answer everyone thinks of.
- Unlimited / practice mode from the archive.
- Themed packs (“BLACKPINK week”, “2nd-gen week”).
- Friends, leaderboards and accounts.

### Risks

| Risk | What could happen | How Stanillion handles it |
| --- | --- | --- |
| AI gets K-pop facts wrong | A made-up song or a title track marked “rare” | You review every list; AI flags doubts in `notes`; Stats shows missed answers |
| Missed day | No prompts at midnight | Calendar turns red 7 days ahead; nightly email; keep a queue 2 weeks deep |
| Spelling disputes | A fair answer rejected | Aliases, fuzzy matching, and the “report a missing answer” button |
| Copyright / trademarks | Using official photos, logos or album art | Original pixel art only; song and group names appear only as text answers; do not use “BTS” or HYBE logos in Stanillion’s branding |
| Traffic spike after a fan account shares it | Slow site or free-plan limits | Cached prompts; upgrade Supabase/Vercel in minutes if needed |
| Leaked secret key | Strangers read or change your database | Keys only in .env.local and Vercel environment variables, never in code or chat |

### Monthly cost at launch

| Item | Cost |
| --- | --- |
| Claude Pro (building) | What you already pay |
| Vercel Hobby, Supabase Free, Resend Free | $0 |
| AI answer drafts | $0 (made with your Pro plan) |
| Domain | \~$1 (about $12/year) |
| Pixel-art tools | Free (Piskel) or a one-time Aseprite purchase; AI image tools vary |

### Open questions

- Should Stanillion let a player play both BTS and K-pop modes daily, with separate graphs (assumed yes)?
- Should the timer stay at 25 seconds, or be longer since song titles can be long to type?

## Sources

- [Krillion](https://krillion.io/)
- [The Word Finder: Krillion tiers and points](https://www.thewordfinder.com/misc-solvers/krillion-answers/)
- [PC Guide: rarity set in advance](https://www.pcguide.com/news/todays-krillion-prompts-answers-including-one-in-a-krillion-for-december-11-dive-149/)
- [Her Campus: Krillion tier names](https://www.hercampus.com/culture/where-to-find-krillion-answers/)
- [Claude Code in VS Code](https://code.claude.com/docs/en/vs-code)
- [Educative: what OpenClaw is](https://www.educative.io/courses/learn-openclaw/what-is-openclaw)
- [Vercel cron job limits](https://vercel.com/docs/cron-jobs/usage-and-pricing)
- [Supabase pricing](https://supabase.com/pricing) and [project pausing](https://supabase.com/docs/guides/platform/project-pausing)
