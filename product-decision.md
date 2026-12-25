# Keep One · Product decisions

[One-page overview](PRODUCT.md) · [Current flows](user-flows.md) · [Pilot plan](growth-strategy.md)

## Current promise

**Tell Keep One how many minutes you have each day. Open it to find one guided workout you can finish in that time, even when your schedule changes.**

A beginner who can spare ten minutes on Wednesday and five on Friday gets different routines for those days. The goal is to take the guesswork out of starting, resting and returning. The first audience to test is college students starting a routine.

## What ships

| Decision | Why it helps | How to check |
| --- | --- | --- |
| Guest onboarding with editable daily totals | Someone with an uneven week can make a realistic commitment. | Set 5, 10 and 20 minutes, then check the 35-minute preview. |
| One action on Home | Beginners can go straight to training. A rest day shows exactly when to come back. | Save a plan, pause a workout, then reopen Home. |
| Guided timer with optional help | A beginner can stop the clock to learn an unfamiliar move. | Open a guide, read the steps, then resume at the same second. |
| Weekly checks and private history | Partial sessions are saved without pretending the person finished every set. | Save early, complete the session later and confirm a single check. |
| A lighter return and optional reminders | A busy week creates no catch-up queue. Students control when to hear from the app. | Return after a week away. Confirm the five-minute restart. Test enabling and disabling reminders. |

The seven-day schedule repeats from its start date. A session with all sets completed or at least 60 seconds of active time resets the return timer. After seven days without that activity the next workout switches to walking, shoulder rolls and side toe taps. Seven days between regular once-weekly sessions is expected. A saved timer always takes priority.

## Scope

The earlier four social features, including My Wins under Progress Journey, remain possible follow-ups. The current build tests whether a beginner can get started independently and come back. Sharing and friend replies are absent from the working app. See the [research](fitness-product-research.md) and [concept comparison](concept-comparison.md) for the earlier direction.

---

<details>
<summary>Earlier two-person concept · design history</summary>

**Do two moves. Keep your favourite. Pass it on.**

## Final USP

For beginner friends who rarely have the same time or space to exercise, Keep One turns a favourite move from one person’s workout into the other’s next guided break. The app adapts that move to the recipient’s day, pairs it with something new, and lets them send either move back.

## Who it helps

Start with two college friends aged 18–24 who want to be active together but keep cancelling plans. A friend’s choice answers “What should I do today?” Each person decides privately how much time they have and where they can move.

## Four core features

1. **Smart Workout.** Start on a ready-to-try two-minute break. Edit duration (2, 5 or 10 minutes), energy and space whenever needed. Get two guided moves with short instructions, a timer, pause and swap. Optional feedback (“Too easy”, “Just right” or “Too hard”) adjusts the next suggestion from a library of preset variations.
2. **Keep & Pass.** Tap a favourite completed move to save it. Optionally send a link through WhatsApp, a direct message or any chat. The link carries only a preset movement ID. No login, installation, workout photo or performance stats required.
3. **Adaptive Exchange.** Open a friend’s link and see their pick adapted to your own time, energy and setting. Try it alongside a different second move, swap either if needed, then pass a favourite back in a new link.
4. **Progress Journey.** A private weekly recap shows active minutes, breaks completed, new moves tried and friend picks completed. Count a friend’s pick only when the user completes it from an incoming link. **My Wins** lets people record personal milestones, with or without a photo. **Your Next Two** helps them start again after a break.

### My Wins · An optional part of Progress Journey

Celebrate a first, a personal best, consistency, a comeback or physical progress. Pick a category, edit the caption and optionally add a photo from the device. A text-only card gets the same prominence. No photo prompt interrupts a workout. **Create win** saves the private original and immediately opens the sharing preview. Closing the preview keeps the win private.

| Choice | What happens |
|---|---|
| Only me | Keep the win in this browser. Edit or delete it from My Wins. |
| Friends | Review the card and choose a conversation in a messaging app. |
| Public | Export the reviewed card for a social post or Story. The user chooses the audience and publishes in the destination app. |

The private original stays separate from any exported copy. The user can omit the photo, edit the visible caption and optionally include a favourite move. Send the move link alongside the image or copy it for a Story link sticker. The link opens the adapted break and never retrieves the win. No automatic posting, public gallery, reaction counts or physique rankings.

Browser data can be cleared. A private win is only available in its original browser and may be visible to others who use that browser. Download a copy to keep it. Deleting the original cannot recall copies already shared.

## The moment to demonstrate

Asha takes a ten-minute outdoor break and passes walking to Dev. Hours later, Dev opens the link in a hostel room and picks two quiet minutes. He sees **“Your friend picked walking → Your version is quiet steps in place.”** The app adds a reach. He enjoys the reach and sends it back. The next day, Asha opens Dev’s reply and starts with his pick.

## One small improvement · Your Next Two

When Asha keeps a move, Progress Journey previews a two-minute break using that favourite and a different companion move. The same card is ready on her next solo visit, whether Dev replies or not.

> **Your Next Two**
> You kept walking. Try it with side steps today.
> **Start 2 minutes**

After three days without a completed break, promote this card to the top of the home screen. Keep previous progress intact. No overdue label, missed-day count or extra setup. A direct friend link still opens the friend’s pick first. With no saved favourite, offer a starter pair. Three days is a starting assumption to test.

Store favourites, feedback and progress in the current browser. No account or cross-device sync. The app never needs to know whether a friend ignored an invite.

## How it grows

Start with campus creators demonstrating the same move on two phones. Keep & Pass sends a move directly to a friend. A My Wins card can invite someone through a personal achievement. Both lead to the same adaptive workout. Your Next Two keeps the solo path open. See the [growth strategy](growth-strategy.md) and [user flows](user-flows.md).

## Why this wins

The friend changes the exercise itself. Two Takes delivers its shared joke after a session. Second Wind adds encouragement during one. Both are appealing, but Keep One also removes the first decision that can stall a beginner. A plain chat message still leaves the recipient to adapt the suggestion and set up a session.

For the first release, leave out comics, timed cheers, leaderboards and an AI coach. Keep one clear finishing decision. The assignment theme, “Every rep moves you forward,” shows up when today’s favourite becomes a friend’s next starting point.

## What to verify

In a two-phone pilot, observe whether the recipient completes an adapted break and sends a move back without coaching. **The strongest social signal is the first sender completing another break from that reply.** Separately, check whether returning users complete Your Next Two after a gap. Ask if anyone feels obliged to respond. These outcomes are still untested.

</details>
