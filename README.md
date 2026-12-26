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

## Try a week

1. Choose **Start as a guest**, pick a goal and select workout days. Set a daily total of 5, 10, 15 or 20 minutes. **Set time by day** lets each day differ. Warm-up, rests and cool-down are included.
2. Choose equipment, then **See my week**. Check the explanation and open a routine. **Adjust plan** lets you preview changes or keep the original. **Use this plan** saves the week and opens Home.
3. Tap **Start today’s workout** or **View exercises**. During training, **How to do it** pauses the clock for step-by-step guidance. Some movements include [NHS videos](https://www.nhs.uk/live-well/exercise/strength-and-flex-exercise-plan-how-to-videos/) or illustrated guides.
4. Use the exit button to **Save for later**, finish early with a partial result or discard. **Resume workout** continues a saved timer on this browser. Finishing saves automatically. **History** shows exercise times, completed sets and optional effort ratings.
5. **My week** shows the repeating seven-day plan. Full sets earn one check per scheduled session. Partial workouts stay in History. Rest days show the next date. Missed workouts never stack up. After a week away, Home offers a five-minute restart.

[Daily totals](docs/totals.png) · [Exercise guide](docs/guide.png) · [Timer](docs/training.png) · [Result](docs/result.png) · [Reminder settings](docs/reminders.png)

## Streaks and friends

Tap the flame on **Home** or **History** to view your streak and collection. A completed workout starts the streak. Each new completed training day within seven days extends it. More than seven days between completions starts a fresh streak. The count measures elapsed days between the first and latest completion. Rest days, partial results and same-day repeats never add extra credit. Badges earned for a first workout, a week, one month, three months, six months and one year stay in the collection.

1. Sign in and open [Groups](docs/groups.png). Choose **Create a group**, enter a name and nickname, then **Invite friends** to copy the code.
2. A friend chooses **Join a group** and enters that code and their own nickname. Anyone with an account and the code can join and see past posts. Keep the code private.
3. Use **Share a win** for text, a photo, an earned badge or a combination. [Preview the post](docs/preview-win.png), check the audience and confirm. The author can delete their post. No workout is posted automatically.
4. Guest badges work locally. To share them, import the matching results from **History** after signing in. The database checks badges against that account’s synced workout log.

## Optional reminders

Open the Home bell, choose workout days and local time, then **Turn on reminders** and grant browser permission. Use the same bell to change or disable them. New workout days require a fresh selection. Each browser opts in separately.

Web Push needs a supported browser on localhost or HTTPS, a running Node server and access to the push provider. The scheduler checks every 15 seconds and attempts delivery once during the selected local minute. It skips missed times. Delivery can be delayed or blocked by the device. The local server stores signing keys and subscriptions in the ignored `.keepone` directory. Keep it private and persistent. This implementation assumes one server process.

## How it works

- **React and Tailwind** provide a phone-sized interface. The workout player uses elapsed time and pauses when hidden. Active time excludes rests. The app tracks timer intervals and assumes the user follows the exercise.
- **Node and Express** request [structured output from Gemini](https://ai.google.dev/gemini-api/docs/structured-output). To enable it, put `GEMINI_API_KEY` in the root `.env.local` file and restart Node. Use a [Google AI Studio key](https://aistudio.google.com/apikey). The model defaults to `gemini-3.5-flash-lite` and can be set through `GEMINI_MODEL`. Keep both server-side. Only the goal, gear, daily time budgets and preset catalog go to Gemini. The [planner](backend/src/planning/planner.js) validates the ranking and enforces availability, duration and equipment. A missing key, timeout or invalid response gives a labelled preset plan.
- **Supabase Auth and PostgreSQL** are optional. On a new project apply [the account schema](backend/supabase/schema.sql) followed by [groups](backend/supabase/groups.sql). Existing installations with plans and results need only the second script. Use `.env.example` as a template for `.env.local`, supply the project URL and browser publishable key, and restart or rebuild. Configure email delivery and redirects before inviting testers. Row-level security scopes results to their owner.
- **Guest data** stays in this browser and is lost if site data is cleared. After signing in, choose **History → Move to my account** to transfer results. Account writes retry after reconnecting. History pages through the account’s results to preserve older badges.

## Project layout

| Path | Responsibility |
| --- | --- |
| [frontend/src/features](frontend/src/features) | Account, plan, home, workout, progress and group screens |
| [frontend/src/components](frontend/src/components) and [lib](frontend/src/lib) | Shared controls, Supabase client and local storage helpers |
| [frontend/public](frontend/public) | Images, icon and push service worker |
| [backend/src](backend/src) | Express entry point, Gemini planning and reminder scheduler |
| [backend/supabase](backend/supabase) | PostgreSQL schemas, membership rules and transaction checks |
| [shared](shared) | Calendar, streaks, workout rules and plan validation shared across the app |
| [tests](tests) | Node unit tests and Playwright journeys |

One root dependency lockfile and npm scripts serve both parts. Only the client build is served from `dist`.

## Check the build

Run `npm test`. The Gemini transport is simulated. With the app running, use `npm run test:browser` for Playwright in Edge, or set `BROWSER_CHANNEL=chrome`. Browser tests simulate account, group and push-provider responses. The account-only cases skip when Supabase is unconfigured. [Database checks](backend/supabase/check-groups.sql) use temporary identities in a transaction that rolls back. The app uses Anton and Manrope from Fontsource and original AI-generated workout artwork.
