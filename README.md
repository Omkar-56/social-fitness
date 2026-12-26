# Keep One

A beginner workout planner that fits the time you have each day. Try it as a guest, follow a timer and build a streak at your own pace. Sign in to share badges and personal wins with friends.

[Product note (PDF)](docs/product-note.pdf) · [Product decisions](product-decision.md) · [User flows](user-flows.md) · [Growth plan](growth-strategy.md) · [AI use](ai-research-notes.md)

<p>
  <img src="docs/home.png" width="30%" alt="Home on a training day">
  <img src="docs/badges.png" width="30%" alt="A 35-day streak and three unlocked badges">
  <img src="docs/group-feed.png" width="30%" alt="A private group celebrating a 5 km run">
</p>

## Run locally

Install Node.js 22.13+ and run these commands from the project root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000/). Guest mode works without credentials. For Gemini and account features, follow the setup below. For a production build, stop the dev server and run `npm run build` followed by `npm start`.

## Connect Gemini and check personalization

1. Get a key for a free-tier project in [Google AI Studio](https://aistudio.google.com/apikey). On Windows run `npm run gemini:setup` from the project root and enter it in the local masked window. The tool saves to the ignored `.env.local` file. It leaves Supabase settings intact. On other systems add `GEMINI_API_KEY` to that file directly. Never put a key in the frontend or in chat.
2. The Windows setup runs the live comparison after **Save and test**. To run it separately, use `npm run test:gemini`. This sends three fictional profiles on a successful run to Google using the configured project's quota. It never submits a real account or photo. A temporary HTTP 503 triggers one retry within the same time limit. A timeout, quota error or rejected key still appears as a failed live check.
3. Compare strength with cardio using identical schedules. A third profile requests weights, consecutive days and totals of 5, 10 and 20 minutes. The check requires valid Gemini scores and different rankings for the two goals. It also verifies duration, recovery and gear. The `differentFromPreset` field identifies when the final routine differs from a no-AI baseline. A model can agree with the baseline.
4. Open **My week → Adjust plan → Preview changes** to generate a new plan. Existing saved plans do not change when the key is added. **Why this fits · Gemini** means the ranking was used. A labelled starter routine means the rules ran without it.

Gemini ranks 24 routines across four goals. Keep One selects from 34 movements. Each goal has six routines, and a week avoids repeating a routine while unused options are available. The app controls the exercises, day selection, duration and gear boundaries. A different plan alone does not prove that a live model responded. If the test reports a rejected key, check project access. For a quota error, wait before trying again.

## Ask Astra

Open [Coach](docs/coach.png) in the navigation after saving a week. Ask about exercise or meals. **Check a meal photo** accepts JPEG, PNG and WebP files up to 12 MB. Preview the resized image before sending it. Include serving sizes and cooking details if you know them. The card gives calorie and protein ranges with portion assumptions. Small protein amounts can be shown to a tenth of a gram. Display precision does not establish measurement accuracy. Use a food label and actual serving weight for greater precision.

Tap **Plan my workout** to get a timed suggestion. Coach uses the next scheduled exercises by default. The server uses the same workout blocks as the timer to add up every interval, rest, warm-up and cool-down. Expand a movement to see its cue and video. A suggestion leaves the saved week unchanged.

Coach sends the current question and any attached meal image to Gemini. **Use plan & context** adds the goal, equipment, daily budgets, scheduled exercises, next session and up to three prior text exchanges. **Recent workouts** starts off. Turn it on to include up to three previous results with relative days, movements, sets, active time and effort. Both settings apply to the next send. Turning off plan context also turns off workout history. Prior photos are never resent automatically. Clear the chat or reload to remove the conversation from Keep One. No chat data is written to group posts, local storage or the account database. Google's [Gemini terms](https://ai.google.dev/gemini-api/terms) describe free-tier data use. Avoid identifiable photos and sensitive details.

Common pain and emergency phrases trigger [local guidance](docs/safety.png) based on [NHS injury guidance](https://www.nhs.uk/conditions/sprains-and-strains/) and [chest pain guidance](https://www.nhs.uk/symptoms/chest-pain/). Phrase detection is limited. The coach cannot diagnose symptoms or provide individualized medical care. Without a key, the app still offers basic plan and meal tips and labels them as local. Photo analysis and open-ended conversation require Gemini.

## Try a week

1. Choose **Start as a guest**, pick a goal and select workout days. Set a daily total of 5, 10, 15 or 20 minutes. **Set time by day** lets each day differ. Warm-up, rests and cool-down are included.
2. Choose equipment, then **See my week**. Check the explanation and open a routine. **Adjust plan** lets you preview changes or keep the original. **Use this plan** saves the week and opens Home.
3. Tap **Start today’s workout** or **View exercises**. During training, **How to do it** pauses the clock for step-by-step guidance. Every exercise, warm-up and cool-down has a [curated video link](shared/demos.js). Open **Watch** for a demo from providers such as [NHS](https://www.nhs.uk/live-well/exercise/strength-and-flex-exercise-plan-how-to-videos/), [Mayo Clinic](https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/squat/vid-20084663), [Hinge Health](https://www.hingehealth.com/resources/articles/band-pull-aparts/) or [YouTube](https://www.youtube.com/watch?v=VGuAdEKa37Q). Some pages contain multiple clips or a labeled variation. Follow the app timer for duration. Coach chooses an exercise ID and the app supplies the link. Opening the link visits a third-party site.
4. Use the exit button to **Save for later**, finish early with a partial result or discard. **Resume workout** continues a saved timer on this browser. Finishing saves automatically. **History** shows exercise times, completed sets and optional effort ratings.
5. **My week** shows the repeating seven-day plan. Full sets earn one check per scheduled session. Partial workouts stay in History. Rest days show the next date. Missed workouts never stack up. After a week away, Home offers a five-minute restart.

[Daily totals](docs/totals.png) · [Exercise guide](docs/guide.png) · [Timer](docs/training.png) · [Result](docs/result.png) · [Reminder settings](docs/reminders.png)

## Streaks and friends

Tap the flame on **Home** or **History** to view your streak and collection. A completed workout starts the streak. Each new completed training day within seven days extends it. More than seven days between completions starts a fresh streak. The count measures elapsed days between the first and latest completion. Rest days, partial results and same-day repeats never add extra credit. Badges earned for a first workout, a week, one month, three months, six months and one year stay in the collection.

1. Sign in and open [Groups](docs/groups.png). Choose **Create a group**, enter a name and nickname, then **Invite friends** to copy the code.
2. A friend chooses **Join a group** and enters that code and their own nickname. Anyone with an account and the code can join and see past posts. Keep the code private.
3. Use **Share a win** for text, a photo, an earned badge or a combination. [Preview the post](docs/preview-win.png), check the audience and confirm. The author can delete their post. No workout is posted automatically.
4. Tap **Cheer**, **Love** or **Strong** under any win. Pick another to switch, or tap the selected reaction to remove it. Current members can see reactions. Counts refresh on focus, manual refresh and every 30 seconds while the feed is visible. Deleting the win removes its reactions.
5. Guest badges work locally. To share them, import the matching results from **History** after signing in. The database checks badges against that account’s synced workout log.

## Optional reminders

Open the Home bell, choose workout days and local time, then **Turn on reminders** and grant browser permission. Use the same bell to change or disable them. New workout days require a fresh selection. Each browser opts in separately.

Web Push needs a supported browser on localhost or HTTPS, a running Node server and access to the push provider. The scheduler checks every 15 seconds and attempts delivery once during the selected local minute. It skips missed times. Delivery can be delayed or blocked by the device. The local server stores signing keys and subscriptions in the ignored `.keepone` directory. Keep it private and persistent. This implementation assumes one server process.

## How it works

- **React and Tailwind** provide a phone-sized interface. The workout player uses elapsed time and pauses when hidden. Active time excludes rests. The app tracks timer intervals and assumes the user follows the exercise.
- **Node and Express** request [structured output from Gemini](https://ai.google.dev/gemini-api/docs/structured-output). To enable it, put `GEMINI_API_KEY` in the root `.env.local` file. Node reads local changes on each request. An exported environment variable takes priority. Use a [Google AI Studio key](https://aistudio.google.com/apikey). The model defaults to `gemini-3.5-flash-lite` and can be set through `GEMINI_MODEL`. Keep both server-side. For planning, only the goal, gear, day offsets, daily time budgets and preset catalog go to Gemini. The [planner](backend/src/planning/planner.js) validates the ranking and enforces availability, duration and equipment. A missing key, timeout or invalid response gives a labelled preset plan.
- **Supabase Auth and PostgreSQL** are optional. On a new project apply [the account schema](backend/supabase/schema.sql) followed by [groups](backend/supabase/groups.sql) and [reactions](backend/supabase/reactions.sql), in that order. Installations already running Groups need only the reactions script, applied once. The Keep One project has this change. Use `.env.example` as a template for `.env.local`, supply the project URL and browser publishable key, and restart or rebuild. Configure email delivery and redirects before inviting testers. Row-level security scopes results to their owner.
- **Guest data** stays in this browser and is lost if site data is cleared. After signing in, choose **History → Move to my account** to transfer results. Account writes retry after reconnecting. History pages through the account’s results to preserve older badges.

## Project layout

| Path | Responsibility |
| --- | --- |
| [frontend/src/features](frontend/src/features) | Account, plan, home, workout, coach, progress and group screens |
| [frontend/src/components](frontend/src/components) and [lib](frontend/src/lib) | Shared controls, Supabase client and local storage helpers |
| [frontend/public](frontend/public) | Images, icon and push service worker |
| [backend/src](backend/src) | Express entry point, Gemini client, coach, planning and reminder scheduler |
| [backend/supabase](backend/supabase) | PostgreSQL schemas, membership rules and transaction checks |
| [shared](shared) | Calendar, streaks, workout rules and plan validation shared across the app |
| [tests](tests) | Node unit tests and Playwright journeys |

One root dependency lockfile and npm scripts serve both parts. Only the client build is served from `dist`.

## Check the build

Run `npm test`. The Gemini transport is simulated in unit tests. The browser suite uses preset fixtures for plan generation and simulated responses for open-ended Coach questions, so it can run with a configured key. See the [live regression notes](docs/gemini-checks.md) for the separate Gemini checks. With the app running, use `npm run test:browser` for Playwright in Edge, or set `BROWSER_CHANNEL=chrome`. Browser tests simulate account, group and push-provider responses. The account-only cases skip when Supabase is unconfigured. [Database checks](backend/supabase/check-groups.sql) use temporary identities in a transaction that rolls back. The app uses Anton and Manrope from Fontsource and original AI-generated workout artwork.
