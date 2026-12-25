# Which idea earns a second workout?

Second concept round · 24 December 2026 · [Final decision — Keep One](product-decision.md)

**My pick to test first is Keep One.** Each friend does a short two-part break, chooses one part they enjoyed and passes it on. The next person gets a version that fits their day plus a new move. **Two Takes** is still the strongest alternative if the reason friends come back is the joke they make together.

The audience stays the same as in the [research brief](fitness-product-research.md). Two college friends want to move more, often have different schedules and may feel awkward comparing workouts. These concepts are product hypotheses. No one has tested them with users yet.

## Five challengers and the original

Each uses the same basic mobile web experience. Open a link, pick a short guided activity, finish privately and continue solo whenever a friend is unavailable. Names are working titles.

| Concept | What the friend changes | Why come back or resume after a gap? | Main risk in a three-day build |
|---|---|---|---|
| **Keep One** | Your friend picks one favourite movement from their break. Your phone adapts it for your setting and adds a second movement. Pick either to pass back. | See which move survived, then try the new pairing. The latest idea is optional and never piles up. | **Medium.** Variations must feel related even in a small room. A confusing picker would spoil the simplicity. |
| **Second Wind** | After finishing, leave a cheer for the midpoint or final stretch of your friend’s next session. Halfway through ten minutes becomes halfway through two. | A familiar message arrives during the effort, whenever the friend returns. Missed days stay private. | **Low–medium.** Simple timer events. Generic cheers may lose meaning and a phone in a pocket hides the moment. |
| **Finish Together** | A friend starts five minutes. You open their link with two minutes left and get a two-minute version ending alongside them. | Turn an overlapping break into a shared finish. If the other person has finished, start a fresh solo break. | **High.** Late joins, pauses and clock differences matter. The main benefit disappears when schedules never overlap. |
| **Same Page** | Both answer a playful choice privately, then take their breaks. The app reveals whether they picked the same answer. | A new question gives a reason to return. An old answer can wait. | **Low.** A pair might just message their answers. The movement could feel like a toll. |
| **Split Set** | Put whatever minutes you have toward one shared goal. A friend can add to it later and either person can finish it. | The total persists, even if both take a week off. | **Low.** The remaining minutes may feel like someone else’s debt. A chat tally gets close. |
| **Two Takes** | One friend chooses the scene after a break. The other completes a different break and chooses the punchline. | Reopen to discover the ending. A solo card is already complete, so there is no penalty for silence. | **Medium–high.** A polished first scene is feasible. Keeping a week of jokes fresh takes writing and artwork. |

## What changed the ranking

| If the most important question is… | Lead | Reason |
|---|---|---|
| Can a friend help me decide what to do today? | Keep One | The friend’s choice becomes part of a runnable session. |
| Can I feel my friend there while I move? | Second Wind | A cheer arrives at the same relative moment across different session lengths. |
| Which would I most want to show a friend? | Two Takes | A funny ending makes a more expressive invitation. |
| Can we still use this when our schedules never match? | Keep One, Second Wind and Two Takes | Each allows either person to act hours later. |
| Which is easiest to test quickly? | Same Page and Split Set | Both need very little content, but their advantage over chat is weaker. |

These judgments draw on the [student activity review](https://link.springer.com/article/10.1186/s12889-023-17621-4) and the [novice exercise study](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2021.638928/full) from round one. They support prioritizing time, company and enjoyment. Neither study ranks these products or proves demand.

## The strongest version of Keep One

**Working pitch** — “Pass me the best part of your workout. I’ll do my version and send one back.”

1. **Lunch break.** Asha chooses five minutes. Her session combines walking and a shoulder-mobility activity. At the end she taps the walking tile to share it with Dev through the phone’s share sheet.
2. **Later, in a hostel room.** Dev opens the link and chooses “2 minutes · quiet indoors.” The app shows “Asha picked walking” and offers quiet steps in place followed by a new reach activity. He can swap either. He never has to match Asha’s time or pick exercises for her.
3. **Tomorrow.** Dev picked the reach to send back. Asha’s next break opens with it and adds a new movement. The invitation has changed what she does today.
4. **After exams.** The latest suggestion is still available. Start a short version, swap it or start fresh. No expired turn, missed-day total or obligation to catch up.

**Keep the prototype small.** Three screens cover the incoming suggestion and time choice, the guided session, and the two tiles for passing a favourite. Use a small, manually checked library of movement variations, short instructions, a timer with pause and skip, and an optional share link. Remember the last comfortable setting locally. No need to build a feed, live room or illustrated story for this test.

**A link is the handoff.** A response arrives when Dev shares his own link back. The first link does not update itself. Carry only a preset movement identifier in the link and keep private settings on the device. Show a complete solo session when there is no link. If automatic updates on both phones become essential, the build needs shared storage.

## What already exists

- [GYM3 Remix](https://gym3.app/en/tools/gym-buddy-app) shares a friend’s plan with personalized weights. [Hevy](https://www.hevyapp.com/features/social-features/) also allows copying and editing a workout. Keep One’s narrower bet is that a single favourite is easier to exchange than a full routine, especially when equipment and time differ.
- [Peloton](https://www.onepeloton.com/blog/exercise-encouragement) offers live high fives and [CheerMyRun](https://apps.apple.com/us/app/cheermyrun-race-day-tracker/id6749019616) delivers cheers during activity. Second Wind tests reciprocal messages at relative progress in separate sessions.
- [SUUPR](https://suupr.app/train-live/) promotes live training with friends. Finish Together would specifically adapt to the remaining time. [Strava](https://support.strava.com/en-us/articles/15401736-how-do-group-challenges-work-on-strava) already offers shared group totals, which weakens Split Set’s case.
- [DuoReveal](https://apps.apple.com/us/app/couples-games-quiz-duoreveal/id6758341475) offers two-person guessing games. [The Conqueror](https://help.theconqueror.events/en/articles/4321037-viewing-your-conqueror-challenge-postcards) awards postcards. A blind reveal or a collectible alone is a weak claim to originality.

This is a check of published features, not an exhaustive market or trademark search.

## Decide with three pairs

Give each pair the same two-minute break in three versions. Change only the friend interaction. Rotate the order across pairs so each version goes first once.

| Version | Task on the first phone | Task on the second phone |
|---|---|---|
| Keep One | Pass a favourite move | Adapt it for a quiet room and send one back |
| Second Wind | Place a halfway cheer | See the cheer and choose whether to reply |
| Two Takes | Choose a scene | Pick the ending after moving |

Observe time to first movement, unprompted sends, replies and where someone hesitates. Ask each person privately what felt like a chore. Leave all three links available and see which they voluntarily reopen the next day. Track actual repeat starts separately from stated preference.

**Decision rule.** Keep One stays ahead if beginners understand the handoff unaided and voluntarily exercise again with their friend’s pick. Prefer Second Wind if choosing a movement creates work but personal encouragement makes them return. Prefer Two Takes if the punchline produces another completed break. If people only want to see the result, the social interaction has yet to earn a second workout. Three pairs can reveal confusion and direction, not establish retention.
