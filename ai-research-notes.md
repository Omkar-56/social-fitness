# Keep One · AI use notes

[Build and screenshots](README.md) · [Product note](PRODUCT.md) · [Research](fitness-product-research.md)

## Current implementation

**People and tools.** The project owner chose the audience, the visual palette, the change from a social exchange to a guest-first planner, the technology stack and the Home requirements. Codex inspected the assignment, implemented the React and Node changes, ran Playwright and unit tests and prepared this documentation. Image generation produced the welcome, workout and Home photography. Earlier Codex and Antigravity reviews are recorded below.

| Condensed request | AI contribution | Decision or correction |
| --- | --- | --- |
| Help a beginner get started quickly and explain the plan. | Explored signup and guest paths, then implemented a local MiniLM ranking step in the first build. Gemini now ranks the routines. | Keep the exercises curated. Code checks duration, available days and equipment. A labelled fallback handles model failure. |
| Let someone train and save results. | Generated the interval player, checkpoint logic and result storage. | Separate elapsed and active time. A skipped exercise earns no set credit. Guest history transfers only on request. |
| Ask for total time each day and explain the movements. | Added a shared daily budget with optional overrides, three short instructions per movement and links to [NHS resources](https://www.nhs.uk/live-well/exercise/strength-and-flex-exercise-plan-how-to-videos/). | Include rests, warm-up and cool-down in the budget. Pause the timer while the user reads. |
| Build Home, support returning students and make reminders optional. | Added calendar logic, a five-minute return, opt-in Web Push and mobile tests. | Preserve normal weekly workouts for once-a-week users. A browser rerun exposed a weekly total computed before the schedule was available. The calculation now runs after the schedule loads. |

## Streaks, groups and Gemini

The owner requested time-based badges, groups for friends, optional personal wins, Gemini and separate frontend and backend folders. Codex implemented those flows and wrote account-isolation checks. A seven-day gap is allowed to fit once-a-week routines. Badge dates follow actual completed workouts, and the database checks the synced log before accepting a badge post. A photo is resized in the browser and shared only after preview.

The [Gemini adapter](backend/src/planning/gemini.js) requests structured scores in one call per plan. The initial tests used simulations and a preset because the credential was unavailable at that stage. The [later live checks](docs/gemini-checks.md) document personalization, Coach and meal analysis after setup.

## Shared weekly goal

The owner asked for a weekly group goal with tests and documentation. Codex implemented an opt-in card, a creator-controlled target and a group trophy. PostgreSQL counts completed results on sync. Gemini receives no group data for this feature. The first contribution locks the target so a late change cannot undo a win.

An Edge run on a 320 × 568 viewport showed that saving required scrolling. Shorter instructions and tighter spacing brought the button into view. Simulated account tests covered editing, pausing, retrying a failed change and seeing a trophy after a friend finished. A [separate transaction](backend/supabase/check-weekly-goals.sql) on Keep One’s Supabase database used three temporary identities to verify member access, counting, duplicate prevention, awards and weekly rollover. All test records were rolled back.

## What was checked

Automated checks exercise planning constraints, timer behaviour, week rollover, early and partial results, notification consent, local time and duplicate prevention. Playwright exercised phone and desktop layouts. Browser tests simulated account, group and push-provider responses. A separate rolled-back transaction with three identities on the Keep One database verified membership, badge eligibility, post visibility and author-only deletion. No real reminder was sent. These checks cannot establish student preferences, retention or real-device delivery.

## Coach and personalization checks

The owner asked for a live comparison and a conversational assistant for training and meals. The [comparison script](scripts/check-gemini.js) checks strength and cardio for the same schedule, then tests weights and varying budgets. It fails when plans come from presets, even when those plans differ. The first run without a key demonstrated that distinction. The local Gemini adapter sends planning inputs and catalog descriptions to Google when configured.

The coach supports follow-up questions and a single meal photo per message. The app labels local tips separately and presents estimated nutrient ranges with assumptions. The browser test uses a fixture for the image response, so it verifies rendering and conversation state without establishing nutritional accuracy. Recognized pain and emergency phrases receive fixed general guidance. Standard health questions can be phrased in many ways, and a keyword check cannot catch them all.

Messages and optional food photos are sent only when the person presses Send. Chat history is temporary in the current app session. The user can exclude plan preferences and recent conversation from the next request, or clear the conversation.

---

<details>
<summary>Discovery, agent critiques and retired demo · design history</summary>

[Product decisions](product-decision.md) · [Growth plan](growth-strategy.md)

24 December 2026 · Research stage only · [Companion research brief](fitness-product-research.md)

The task was to understand why beginners stop, assess fitness apps already on the market, and propose a reason for young friends to use a new one. Codex coordinated three research agents and three separate Antigravity sessions. All three Antigravity sessions used Gemini 4 Hydrogen Medium and returned successful responses. The Antigravity sessions focused on ideation and critique. Codex used web search and opened primary research, help pages and app listings to check claims.

## Research prompts and findings

The following are condensed prompts. The outputs are hypotheses and evidence summaries. None of the agents represented real interview participants.

| Codex research role | Prompt | Contribution |
|---|---|---|
| Beginner behaviour | Find primary evidence about adoption, barriers and returning after a lapse. Include Indian students, sample sizes, limitations and a counterexample. | Time pressure, social support, enjoyment and confidence matter. Studies also suggest comparison can motivate some people. |
| Gen Z and discovery | Investigate young adults’ social and fitness preferences. Distinguish urban Indian samples from broader claims. Give a journey and an opt-out reason. | Test a close-friend invite and an evolving illustration. Make solo use possible if a friend feels monitored. |
| Competitor review | Try to disprove novelty. Find relays, shared streaks, private AI groups and comeback plans beyond the first seven apps. | Found Baton, Pressure, Rally and Again. Suggested an open invitation and a jointly illustrated memory. |

## Antigravity prompts

### 1. Product designer

> Act as an independent product designer. Read-only, no files, commands, or changes. Use only this brief for ideation. Design an original mobile browser fitness app for beginners aged 18 to 24 using it with friends across schedules. Theme Every rep moves you forward. We need a demonstrable 3-day build with no login, guilt or medical claims. Strava already has group goals, GymRats has check-ins, The Conqueror has a team map. Brainstorm 3 distinct loops a chat group cannot deliver. Choose one. Show day 1, day 2, day 7, after missing, and a failure case. Give concrete mechanics and tradeoffs, no invented research. Under 400 words.

The agent proposed a 12-hour multiplier, replaying a friend’s rep pattern and unlocking pieces of a shared soundtrack. It preferred the multiplier because one friend’s activity could help the next friend at a different time.

### 2. Social experience critic

> Act as a skeptical Gen Z UX researcher for a beginner social fitness app in India. Reasoning only, no files, tools or commands. Compare three propositions: photo check-ins with friends, shared game progress for different activity types, and a short personalized workout chosen by a friend. Give counterexamples, social dynamics and a fourth better idea if useful. What would lead to invites vs ghosting and pressure? What would you test against WhatsApp? Concrete journeys and low-cost tests. Label assumptions, no fake quotes or data. Under 400 words.

The critic flagged embarrassment, disputes over effort and the burden of completing an activity chosen by a friend. It recommended small groups, minimal disclosure and testing a link against an ordinary message.

### 3. Independent review of the revised concept

> Critique this research synthesis in a fresh role as an adversarial product tester. Reasoning only. No tools, files, or edits. Mobile web guest app for two college friends. Every short activity can be adapted privately for time and space. When I finish I create a small illustrated postcard and leave a playful choice for a friend via link, they do their own version to remix the scene with a new detail. Same card after gaps, no deadlines or visible failure. This replaces another agent's 12 hour multiplier proposal. Pressure risk, possible single-player rewards, accountability without being another chat, and what earns day 2 are unresolved. What would you change? What exact 90-second demo and quick test could disprove it? Consider rival explanations. Under 300 words. No invented evidence.

The reviewer noted that even a friendly invitation can feel like an unpaid debt. A link can also disappear in chat, and a successful demo can reflect novelty. It proposed a complete solo reward, one outstanding invitation, a stable return link and a second-use test without prompts.

## Decisions after review

| Idea | Recommendation | Reason |
|---|---|---|
| Pass a benefit between friends | Keep the handoff and remove the expiry | People with conflicting schedules should be able to contribute later without costing their friend a bonus. |
| Earn points per rep or minute | Give each person one story choice | This avoids deciding how a walk compares with a quiet indoor activity. Durations remain private. |
| Create a shared collectible | Let the second friend change the ending | The Conqueror and Pikmin Bloom already use postcards. A personal response makes the other person’s participation visible. |
| Ask for proof or assign a workout | Let each person pick privately | Sharing a photo or declining a friend’s choice could add friction for beginners. |
| Run a seven-day pilot before submission | Test comprehension on two phones first | The brief allows three days. Actual retention requires a longer follow-up. |

## Second round · Alternatives to Two Takes

Five additional sandboxed Antigravity sessions used Gemini 4 Hydrogen Medium. All five returned successful responses. These were separate sessions of the same model. They provide creative alternatives and criticism, not independent user evidence. See the [comparison and test plan](concept-comparison.md).

| Role | Output and synthesis |
|---|---|
| Interaction designer | Pass the Tiffin, Staggered Canon and Quiet Room explored a moving object, alternating visual cues and a shared light. Precise taps or live overlap add friction. |
| Behavioural designer | Relay, Pocket-Time and Spotter Card explored shared effort, spare minutes and asking for an adjustment. These informed Split Set, Finish Together and Buddy Remix. |
| Social play designer | Rep Ransom, 10-Rep Mystery and Ghost Tempo used a hidden message, guessing and recorded timing. We kept playful surprise in Same Page and adapted timed reactions into Second Wind. |
| Comparative reviewer | Compared five synthesized ideas with Two Takes without being told the incumbent. Ranked Buddy Remix and Second Wind first and second. |
| Incumbent advocate | Defended humour and creative choice in Two Takes. Preferred Second Wind among challengers because a beginner may not want to design a friend’s workout. |

Codex’s revision after this debate was Keep One. Select one activity you enjoyed and let the recipient adapt it privately. The name and interaction also distinguish the idea from GYM3’s existing Remix feature. This is a proposed direction pending testing and the candidate’s decision.

### 1. Interaction designer

> Brainstorm only from this brief. Do not use any tools, access files or edit anything. Young Indian college friends who are fitness beginners, have different fitness levels, schedules and available space. Three-day mobile browser prototype, no login, sensors, shame or medical claims. Every rep moves you forward. Invent three genuinely different concepts where the actual experience DURING a short session changes because of a friend joining earlier or later. No scoreboards, growing worlds, collectible cards, shared stories, rep ghosts, power ups, streaks or pledges. Try tangible play, choreography or silence. Give concrete example on two phones, how to keep solo value and day seven appeal, main failure and pick a winner. Label assumptions. Do not claim market novelty or fake evidence. Under 420 words.

### 2. Behavioural designer

> Brainstorm only from this brief. Do not use any tools, access files or edit anything. Young Indian college friends who are fitness beginners, have different fitness levels, schedules and available space. Three-day mobile browser prototype, no login, sensors, shame or medical claims. Every rep moves you forward. You are a pragmatic behavioural product designer. Invent three distinct useful social fitness products with zero decorative gamification. Look for unsolved pain around failed plans, mixed confidence, downtime, one friend bailing or asking for help. No static reminder, joint calendars alone, feed or AI chatbot. Each must have one striking two-person interaction WhatsApp cannot easily do and be useful with just one person. For each give a campus example, after a missed day, why repeat, biggest failure. Pick one. Label assumptions. Do not claim market novelty or fake evidence. Under 420 words.

### 3. Social play designer

> Brainstorm only from this brief. Do not use any tools, access files or edit anything. Young Indian college friends who are fitness beginners, have different fitness levels, schedules and available space. Three-day mobile browser prototype, no login, sensors, shame or medical claims. Every rep moves you forward. Act as a social game and friendship designer. Give three different clever, instantly understandable, low-art concepts that turn fitness into an inside experience between friends. Look at rituals, surprises, guessing, funny trade-offs, or exploration. No streaks, badges, worlds, points, shared artwork, stories, unlockable content libraries, chatbots or reminders. Movement must matter to the interaction. For each show a concrete campus invite, what two friends do, solo and comeback value and how it avoids going stale in week two. Rank on appeal and risk. Label assumptions. Do not claim market novelty or fake evidence. Under 420 words.

### 4. Comparative product critic

> Brainstorm only from this brief. Do not use any tools, access files or edit anything. Young Indian college friends who are fitness beginners, have different fitness levels, schedules and available space. Three-day mobile browser prototype, no login, sensors, shame or medical claims. Every rep moves you forward. Fresh impartial judge. Compare these six refined ideas on beginner usefulness, the reason a friend matters beyond chat, week two/comeback and build risk. No incumbent named. A Finish Together: 5-minute guided session, friend joins with 2 minutes left and gets their own short routine with shared finish, solo still works. B Same Page: pick one answer to a playful would-you-rather question, do a movement break, friend later does theirs and both see a blind match. C Second Wind: while exercising leave a one-tap cheer at a meaningful moment; later friend feels your presence in their own different-length session with your cheers aligned by progress, can leave one back. D Two Takes: each person takes any short guided break on their schedule and chooses a detail in a jointly illustrated mini comic with a funny ending. Solo gets a finished card. E Split Set: each person voluntarily fills some of a shared time target on their schedule, no reset. F Buddy Remix: friend picks a mood and two types of movement, app privately converts them into a timed routine for your space, energy and time. You adapt and send your version back. Give a top two, kill reasons, solo failure fix and one way your winner should lose. Avoid generic advice. Label assumptions. Do not claim market novelty or fake evidence. Under 420 words.

### 5. Finalist debate

> Brainstorm only from this brief. Do not use any tools, access files or edit anything. Young Indian college friends who are fitness beginners, have different fitness levels, schedules and available space. Three-day mobile browser prototype, no login, sensors, shame or medical claims. Every rep moves you forward. You are a skeptical advocate for the incumbent Two Takes. Best case defend its short guided movement breaks then jointly choosing funny illustrated endings against Buddy Remix (a friend sends a workout that automatically adapts to your minutes and space, you change a move and send back) and Second Wind (place a short friendly reaction that appears at matching progress in a friend’s later workout). Evaluate which gets a real second day and helps after missed days. Expose a hidden risk in the top challengers. Can the strongest variant deliver a single signature action with at most one sender tap after the workout, without bolting the ideas together? Offer one example and a fair test which could cause you to switch. No code. Label assumptions. Do not claim market novelty or fake evidence. Under 420 words.

## Third round · Final decision

Two fresh Antigravity sessions using Gemini 4 Hydrogen Medium and one Codex reviewer independently picked Keep One. The positioning review favoured a link that adapts immediately. The scope reviewer focused on a complete two-phone exchange. The Codex reviewer pointed out that asking someone to choose a cheer could distract from choosing which move to send back.

The initial recommendation included Second Wind. The final scope removes it so that every step supports one exchange. A preset cheer could technically travel in the same link. The reason to cut it is the extra decision and distraction. The first sender keeps a favourite locally so that a missing reply never blocks the next session.

**Antigravity positioning prompt**

> Decision review only. No tools, files, or edits. Our 3-day mobile web challenge is about beginner fitness with friends. No login or installation. Two Indian college friends have different schedules, abilities and spaces. Three options: Two Takes lets friends choose the scene and punchline of a shared comic after separate guided breaks. Second Wind sends preselected cheers at matching relative progress in two different workouts. Keep One is a two-move guided workout. Pass your favourite as a link, it adapts to your friend’s available time and space, pairs with a fresh move, then they can pass either back. Solo always works. You are the product positioning reviewer. Make one binding recommendation with a single plain-English USP and defend it against the strongest rival and WhatsApp plus an ordinary timer. GYM3 already remixes full plans and personalized weights. Consider a person who wants to return after an embarrassing absence. Identify one moment that makes the idea recognisably different and a clean way to test it. No hybrid by default. Under 260 words. No invented data.

**Antigravity scope prompt**

> Decision review only. No tools, files, or edits. Our 3-day mobile web challenge is about beginner fitness with friends. No login or installation. Two Indian college friends have different schedules, abilities and spaces. Three options: Two Takes lets friends choose the scene and punchline of a shared comic after separate guided breaks. Second Wind sends preselected cheers at matching relative progress in two different workouts. Keep One is a two-move guided workout. Pass your favourite as a link, it adapts to your friend’s available time and space, pairs with a fresh move, then they can pass either back. Solo always works. As skeptical MVP owner decide which concept to ship. Resolve the debate about bundling timed cheers with Keep One or cutting them entirely. Allow at most three core features. Stress test solo, ignoring an invite, repetition in week two, and 2-minute indoor versus 10-minute outdoor. What exactly would the evaluator see on two phones? Make hard cuts and defend them. Under 260 words. No invented data.

**Codex reviewer prompt**

> Act as a dissenting assignment reviewer. Independently pick one of Keep One, Two Takes, Second Wind for our three-day challenge. Critique the previous plan to combine ideas, and state what is the smallest signature interaction you would keep even if you cut everything else. What will bring the first sender back? Answer under 180 words. No file changes or additional agents.

The decision reflects product judgment. No interviews, retention results or implementation work are claimed here.

## Final scope and growth

After reviewing the three-feature concept against beginner pain points, the candidate confirmed Smart Workout, Keep & Pass, Adaptive Exchange and Progress Journey. The fourth feature makes small gains visible. Energy and optional difficulty feedback improve personalization.

The candidate also requested one small improvement for a gap or an unanswered invitation. Codex proposed Your Next Two within Progress Journey. It previews a solo break based on a saved favourite. The three-day threshold, campus discovery channels and private sharing flow are hypotheses for the pilot.

## UI review · Revision 02

The candidate supplied a charcoal, yellow-green and off-white palette. Codex sampled the swatches, designed static boards with Manrope and used ImageGen for a fictional photo contact sheet. The assignment palette remains in the original boards. The local design archive contains the detailed review.

Four read-only Antigravity sessions used Gemini 4 Hydrogen Medium. Each reported viewing its assigned PNGs. These are condensed prompts and decisions.

| Pass | Review question | Result |
|---|---|---|
| Original screens 01–09 | What gets in the way of adapting a move, working out, choosing a favourite and returning? | Show the conversion inline, separate Skip and Pause and clear the default favourite. |
| Original screens 01–03 and 07–12 | How can the new palette, hierarchy and win card make sharing more personal without pressure? | Lead with the exercise pair and give text-only wins a designed card. |
| Revised screens 01–09 and 13–15 | What remains unclear for solo and returning students or a pair with different spaces? | Allow a one-tap space change on return, make saving solo feel complete and show which move accompanies an export. |
| Revised screens 07–15 | Where might the preview, private photos or download actions surprise someone? | Hide overview photos, separate the original from the export and distinguish the share link from the image. |

No app code or student testing was part of this review.

## Working demo · Revision 02

Two Codex agents wrote and ran browser tests, one for the two-person exchange and one for timed sessions, skips and saved progress. Two Antigravity sessions using Gemini 4 Hydrogen Medium reviewed the proposed checks and five rendered screens. The first recommended testing with independent browser profiles and protecting the original workout record during a preview. The second flagged the timer labelling, repeated walking photo and distance between the favourite and the sharing controls.

The [demo](README.md) now separates practice and real sessions, distinguishes a full break from a single completed move, and puts the sharing actions directly under the pick. Additional tests cover preview isolation and returning after a gap. Usability with students and actual cross-device sharing remain untested.

## Onboarding restart

The earlier workout exchange demo was retired. The [new implementation](README.md) starts with planning a first week. Two Codex agents compared a compact form with three short steps, considered the sign-up invite and proposed reversible adjustments. One Antigravity review challenged fixed weekdays for students with unpredictable schedules. We kept exact day choices because users need control over availability and offered a three-day suggestion for uncertain beginners.

A second Antigravity review inspected seven rendered screens. It found no obvious next action on the saved week. The new version gives the next workout a prominent button and explains the account sync option. Both reviews used Gemini 4 Hydrogen Medium. These are design critiques, with no claims of student conversion or retention. The new welcome photo is AI-generated.

</details>
