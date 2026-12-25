# Keep One

A beginner workout planner that fits the time you have each day. Try it as a guest, follow a timer and keep your progress between visits.

[Product note (PDF)](docs/product-note.pdf) · [Product decisions](product-decision.md) · [User flows](user-flows.md) · [Growth plan](growth-strategy.md) · [AI use](ai-research-notes.md)

<p>
  <img src="docs/home.png" width="30%" alt="Home on a training day">
  <img src="docs/rest-day.png" width="30%" alt="Rest day and the next planned workout">
  <img src="docs/restart.png" width="30%" alt="A five-minute return after time away">
</p>

## Run locally

Install Node.js 22.13+ and run these commands from the project root.

```sh
npm ci
npm run model
npm run dev
```

Open [localhost:3000](http://localhost:3000/). The first model download needs internet access. No AI key or account is required. If the model is unavailable, skip the download and use the labelled preset plan. For a production build, stop the dev server and run `npm run build` followed by `npm start`.

## Try a week

1. Choose **Start as a guest**, pick a goal and select workout days. Set a daily total of 5, 10, 15 or 20 minutes. **Set time by day** lets each day differ. Warm-up, rests and cool-down are included.
2. Choose equipment, then **See my week**. Check the explanation and open a routine. **Adjust plan** lets you preview changes or keep the original. **Use this plan** saves the week and opens Home.
3. Tap **Start today’s workout** or **View exercises**. During training, **How to do it** pauses the clock for step-by-step guidance. Some movements include [NHS videos](https://www.nhs.uk/live-well/exercise/strength-and-flex-exercise-plan-how-to-videos/) or illustrated guides.
4. Use the exit button to **Save for later**, finish early with a partial result or discard. **Resume workout** continues a saved timer on this browser. Finishing saves automatically. **History** shows exercise times, completed sets and optional effort ratings.
5. **My week** shows the repeating seven-day plan. Full sets earn one check per scheduled session. Partial workouts stay in History. Rest days show the next date. Missed workouts never stack up. After a week away, Home offers a five-minute restart.

[Daily totals](docs/totals.png) · [Exercise guide](docs/guide.png) · [Timer](docs/training.png) · [Result](docs/result.png) · [Reminder settings](docs/reminders.png)

## Optional reminders

Open the Home bell, choose workout days and local time, then **Turn on reminders** and grant browser permission. Use the same bell to change or disable them. New workout days require a fresh selection. Each browser opts in separately.

Web Push needs a supported browser on localhost or HTTPS, a running Node server and access to the push provider. The scheduler checks every 15 seconds and attempts delivery once during the selected local minute. It skips missed times. Delivery can be delayed or blocked by the device. The local server stores signing keys and subscriptions in the ignored `.keepone` directory. Keep it private and persistent. This implementation assumes one server process.

## How it works

- **React and Tailwind** provide a phone-sized interface. The workout player uses elapsed time and pauses when hidden. Active time excludes rests. The app tracks timer intervals and assumes the user follows the exercise.
- **Node and Express** rank a small exercise library with [MiniLM](https://huggingface.co/Xenova/all-MiniLM-L6-v2) on the server via Transformers.js. The [planner](server/planner.js) enforces availability, duration and equipment. The routines are general examples.
- **Supabase Auth and PostgreSQL** are optional. Apply [the schema](supabase/schema.sql) to a new project. Copy `.env.example` to `.env.local`, supply the project URL and browser publishable key, and restart or rebuild. Configure email delivery and redirects before inviting testers. Row-level security scopes results to their owner.
- **Guest data** stays in this browser and is lost if site data is cleared. After signing in, choose **History → Move to my account** to transfer results. Account writes retry after reconnecting. History loads the latest 100 cloud results.

## Check the build

Run `npm test` with the model cached. With the app running, use `npm run test:browser` for Playwright in Edge, or set `BROWSER_CHANNEL=chrome`. Browser tests simulate account and push-provider responses. The app uses Anton and Manrope from Fontsource and original AI-generated workout artwork.
