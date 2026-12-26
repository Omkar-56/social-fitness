# Keep One · Current user flows

## First visit

**Start as a guest → Goal → Available days and daily totals → Equipment → See my week → Use this plan → Home.** The suggested path uses three ten-minute days. [Set time by day](docs/totals.png) lets the user vary them. One workout day is enough. Tap a workout in the preview for its contents. **Adjust plan → Preview changes** leads to either **Use revised plan** or **Keep original**.

## Home

| State | Primary action | Destination |
| --- | --- | --- |
| [Workout day](docs/home.png) | Start today’s workout | Timer begins at warm-up. View exercises opens the overview first. |
| [Saved timer](docs/resume.png) | Resume workout | Continue from the checkpoint on this browser. |
| [Rest day](docs/rest-day.png) | Preview next workout | See the next date and routine. Start early only by choosing to. |
| [Completed](docs/done.png) | View today’s result | Review time and sets or repeat without a second check. |
| [After a long break](docs/restart.png) | Start today’s workout | Five minutes of gentle, equipment-free movement on the next training day. |

A skipped day leaves the next workout in place. The progress strip opens **My week**. Rest days carry no completion target. The calendar starts on the plan’s first day and repeats every seven days.

## During training

- Tap **Watch** beside a movement in the plan preview or expand a movement under **View exercises**. During the timer, [How to do it](docs/guide.png) pauses the clock. Open the video in a new tab, then return and choose **Resume workout** to continue the same interval.
- Use **Pause → Finish early** or the exit button. **Save for later** keeps the timer, **Save and finish** logs a partial result and **Discard workout** clears the attempt. Saving a result requires at least one second of activity.
- Completing a workout opens the [result](docs/result.png). An optional effort rating updates the same record. History uses the day the user trained. Progress uses the scheduled date.

## Streaks and private wins

- Home or History → flame → [My badges](docs/badges.png). Tap a locked badge for its requirement. Finish all sets to extend a streak. Milestones appear on the result screen.
- [Groups](docs/groups.png) → create → add a group name and nickname → [Invite friends](docs/invite.png) → copy the 12-character code. Send it privately.
- Groups → join → enter a code and nickname. An invalid code keeps the form editable. Joining gives access to earlier posts.
- An earned badge → **Share with a group** → choose a group. Alternatively open a group → **Share a win**. Write a message, attach a photo or select an earned badge. The [preview](docs/preview-win.png) names the group. Edit or confirm. Closing leaves the win unpublished.
- In the [feed](docs/group-feed.png), choose **Cheer**, **Love** or **Strong**. The selected button highlights and the count changes. Pick another to switch, or tap it again to undo. If saving fails, check the refreshed count before retrying.
- Tap the bin on your own post and confirm to remove the post, photo and reactions. Workout records stay intact.

## Group weekly goal

1. Sign in → **Groups** → choose a group → [Weekly goal](docs/goal-start.png). View the team total before deciding whether to contribute. Tap **Count my workouts** once for this group. Other groups keep their own settings.
2. The creator can choose **Edit goal** → enter a group total or use the plus and minus buttons → **Save target**. Once anyone contributes, the [editor](docs/goal-settings.png) applies changes to the following Monday. A failed save keeps the input available to retry.
3. Finish every exercise set → let the result sync → **View group goals** → open the group. Check the [progress bar](docs/weekly-goal.png) and **You added** count. Refresh to pick up a friend’s new result. If the goal fails to load, use **Retry goal**. The group feed remains available.
4. Open **Weekly goal** → switch off **Count my workouts** to pause. Existing contributions stay. A repeat, effort edit or partial workout cannot add extra credit. No automatic post appears.
5. When the group reaches its target, the card shows [Goal reached!](docs/goal-won.png). On Monday at midnight in India the bar starts fresh. Reopen **Weekly goal** to see the number of wins and the latest winning week.

## Coach

**Coach → Ask Astra** opens an empty conversation. **Plan my workout → Send** shows a timed suggestion. Tap any move for steps and a demo. Ask a form question such as “How do I do a band pull-apart?” for a [video suggestion](docs/coach-demo.png).

**Use plan & context** includes the plan, scheduled exercises and recent exchanges. **Recent workouts** is off initially. Enable it to ask about the last three results, then turn it off to stop sharing them. Changing the settings resets the context for subsequent replies. The information button explains data use.

**Check a meal photo → choose an image → review → send.** A photo can be removed before sending. If the model can interpret the food, review calorie and protein ranges and provide a portion correction in a follow-up. The original photo stays on the device. Only the compressed preview goes to the server. Clear chat removes the local conversation.

Pain questions can show local general safety information. Open-ended or photo questions that require Gemini show an actionable error when disconnected.

## Notifications and accounts

- [Home bell](docs/reminders.png) → select workout days and local time → **Turn on reminders** → browser permission. Closing the sheet or declining permission leaves reminders off. Remove days or turn everything off in the same place.
- Guest → create account → sign in → confirm the guest week if the account has no saved plan. An existing account plan takes priority. **History → Move to my account** explicitly imports local guest results. A failed sync can be retried.

---

<details>
<summary>Earlier two-phone prototype · design history</summary>

The original local mobile design boards show twelve proposed screens and a flow map. Numbers below match the boards. All content is illustrative. This is a static design review.

## Navigation

**Today** opens the current two-move break. **Progress** opens the weekly recap and My Wins. The floating navigation stays on these browsing screens. During a workout, settings change or sharing decision, the current task gets the whole screen. Back returns to the previous view without losing a selection. Closing a saved win preview never sends it anywhere.

| Intent | Path | What counts as success |
|---|---|---|
| Start now | 01 Today → 04 Guided session → 05 Finish | A first-time visitor can start in one tap without answering questions. |
| Adjust a workout | 01, 03 or 07 → 02 Edit workout → previous preview → 04 | The preview reflects the chosen time, energy and space before the timer starts. |
| Exchange a move | 05 Choose → 06 Keep & Pass → messaging app → 03 Friend’s link → 04 → 05 → 06 | The recipient can try a recognisable version and send either completed move back. |
| Return solo | 06 Next pair → 07 Welcome back → 04 | A saved favourite and a fresh pairing are available even with no reply. |
| Review the week | 08 Progress → 09 My Wins | A person can see effort over time without posting a result. |
| Create a win | 09 Add a win → 10 Create → 11 Share preview | The preview opens immediately after saving the original privately. There is no intermediate prompt or post. |
| Share with friends | 11 Send to friends → device share sheet → chosen chat | The person picks a recipient outside Keep One and decides whether to send. |
| Post publicly | 11 Prepare public post → 12 Download card → social app | The person chooses the final audience and publishes there. A separate move link can be added if desired. |
| Keep it private | 11 Keep private or close → 09 My Wins | The saved item remains available in this browser. |

## The two-phone walkthrough

**Asha** has ten minutes outdoors. She edits the ready-to-start session, completes it and keeps walking. She shares the movement link. Her time and effort feedback stay private.

**Dev** has two minutes in a quiet room. On screen 03 he sees what Asha picked and why quiet steps appear in his session. He completes quiet steps and overhead reach. He keeps the reach and sends it back. The new link is the reply. The original link never promises a live update.

**Asha returns** through Dev’s reply to start with his pick. If nobody replies, Today still offers her saved favourite. After three inactive days, the two-minute suggestion becomes the most prominent action. A direct move link takes priority over the comeback suggestion.

## Decisions by screen

### 01–03 · Start and adapt

- Default to two minutes, easy effort and quiet indoors. Make all three settings visible and editable. Each move has an alternate choice. A first visit has no setup wizard.
- Apply settings returns to the updated pair. Back discards pending changes. Keep the original invitation visible when personalizing it. If the user swaps out the invited move, count only the exercise they actually do.
- For an invalid link, show “We couldn’t open that move. Here’s a two-minute break you can try.” Keep settings editable.

### 04–07 · Work out, keep and return

- Show one instruction, the current move, remaining time, the next move and a persistent pause action. Pause freezes the timer. Resume continues from the same point. Confirm before ending a session early. A skipped movement is never presented as finished.
- At completion, show only completed moves as favourites. Difficulty feedback is optional. Keep saves the favourite locally and opens screen 06. Finish without saving returns to Today and preserves activity already logged.
- A share cancellation leaves the favourite saved. If a device cannot share, offer Copy move link. Never claim that someone received or opened a link.
- Without history, use the starter pair. Without a reply, use the local favourite. No overdue turns, lost streaks or missed-day totals.

### 08–12 · Progress and My Wins

- The weekly chart pairs an active-minutes total with daily values. Select a day to read the value. Give the same figures in a text alternative. Empty progress offers Start 2 minutes. Empty My Wins offers Add a win, including past milestones.
- **Create.** Choose a first, consistency, personal best, comeback or physical progress. Seed an editable caption and allow up to 120 characters. Add a photo only by explicit choice. A failed photo selection keeps the caption and offers retry or continue without a photo.
- **Preview.** Save locally and go straight to 11. The example shows a text-only card with a move link switched on. Start with the link off until the user adds a move. A photo win also has an Include photo switch, initially off for export. When enabled, fit the whole photo in a dedicated area above the caption. Expand the card vertically, preserve the full caption and show precisely what will leave the device. Switching off the photo restores the text-only layout without deleting the original.
- **Edit and delete.** Reopen a saved win to preview, edit or delete. Confirm deletion and explain that previously shared copies remain. If local storage fails, preserve the draft, explain that it is unsaved and offer a download or a smaller photo. Never display a false save confirmation.
- **Share.** Friends opens the device share sheet. Public post prepares a download. If image and link cannot travel together, offer Download card and Copy move link separately. Hide link actions when no move is included. Cancelling returns to preview. The user chooses the audience outside Keep One.

## Visual direction

| Element | Design choice |
|---|---|
| Canvas | 390 × 832 reference viewport. Keep a single phone-width column on desktop. Let smaller screens scroll and larger text wrap. |
| Palette | Background `#050706`, top glow `#101A10`, cards `#0E1410` to `#151F16`, soft white borders at roughly 9% opacity. |
| Type | Manrope. Bold headings, prominent timer digits, main text `#F4F7F2` and secondary text `#A4AEA5`. |
| Action | One full-width lime `#B7FF00` button with `#101800` text and 14 px corners. Use outlined secondary actions and small lime pills. |
| Rhythm | 22 px side margins, 15–20 px card corners, generous breaks between choices. Two linked chevrons and a running track connect the move card to the exported win. |
| Accessibility | Reserve at least 44 × 44 px for tap targets. Name icon actions, show visible focus and selected states, and announce move changes without reading every second aloud. Respect reduced motion. Avoid relying on colour alone. |

## Review before building

On the boards, ask a tester to locate the start button, identify the friend’s original move, work out how to skip sharing, and show what a recipient would see. Check especially whether they know that creating a win does not publish it. Timing, real-device sharing and retention require later testing.

</details>
