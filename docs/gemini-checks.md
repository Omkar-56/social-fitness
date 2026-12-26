# Gemini and group regression checks

26 December 2026 · Local Keep One app · Gemini 3.5 Flash-Lite

## What the live checks showed

I used fictional guest profiles and public food images. All seven profiles returned valid Gemini rankings across the runs. Some first attempts timed out or returned HTTP 503. I repeated the affected requests and excluded preset responses from the table. A successful retry shows that the feature works when the provider responds. It gives no guarantee about uptime.

### Weekly plans

| Goal | Daily budgets in minutes | Equipment | Session titles from a live run |
| --- | --- | --- | --- |
| Strength | 10, 10 | None | Steady strength, Strong and steady |
| Stamina | 10, 10 | None | Side to side, Walk & move |
| Strength | 5, 10, 20 | Dumbbells | Steady strength, Reach and roll, Strong and steady |
| Strength | 15, 15 | Resistance band | Steady strength, Strong and steady |
| Habit | 5, 5 | None | Everyday movement, Full-body basics |
| Habit | 20, 20 | None | Everyday movement, Full-body basics |
| Mobility | 10, 10 | Mat | Gentle flow, Reach and roll |

All 15 sessions matched the requested day offsets and time budgets. The middle dumbbell day was a lighter session without gear because the first two days were consecutive. The two habit profiles had the same titles, but the shorter session used three moves once and the longer one used four moves across four rounds. Goal and equipment rules constrain selection even when Gemini ranks the library.

To repeat the first three cases with a configured key, run `npm run test:gemini`. For the other four cases, open the week editor and use days one and three. Check **Why this fits · Gemini** or `engine: "gemini"` on the plan response. Session names can change. Preset results should always be labeled.

### Coach

| Check | Result |
| --- | --- |
| Ask for a session that fits the saved 15-minute strength plan, including warm-up and cool-down. Repeat in fresh chats. | [The card](coach-session.png) showed 2 minutes of warm-up, 12 minutes of work and rest, then 1 minute of cool-down. Three rounds of four moves at 40 seconds of work and 20 seconds of rest each give exactly 12 minutes. |
| Enable **Recent workouts** after a synthetic hard session. Ask for the last exercises, sets, effort and next moves. | Gemini recalled step touch, shoulder shrugs and wide mini squats, one set each, and the hard rating. It listed the four scheduled exercises correctly. |
| Ask for a band pull-apart demonstration. | Gemini returned the exercise ID `pull`. [Coach](coach-demo.png) linked to the [Hinge Health tutorial](https://www.hingehealth.com/resources/articles/band-pull-aparts/). |
| Request an Indian vegetarian meal without dairy or protein powder, then a different option in under ten minutes. | Dal, rice and spinach, then roasted chana chaat. The follow-up retained the restrictions. |
| Report knee pain or chest pain. | Both used distinct local safety messages. This tests phrase routing only. |

### Meal photos

Each fresh chat used the default calorie and protein question without naming the food. Values below are the model’s displayed estimates. Portions and oil were unknown, and no food was weighed.

| Test input | Calories | Protein |
| --- | --- | --- |
| [Banana by Evan-Amos](https://commons.wikimedia.org/wiki/File:Banana-Single.jpg) | 95–110 kcal | 1–1.3 g |
| Follow-up reporting only half of that banana | 47–55 kcal | 0.5–0.7 g |
| [One boiled egg in two halves by Chris.urs-o](https://commons.wikimedia.org/wiki/File:Hard.boiled.eggs.6458.JPG) | 65–75 kcal | 6–6.5 g |
| [Vegetarian thali by PrashuKalyan](https://commons.wikimedia.org/wiki/File:Vegetarian_Thali.jpg) | 750–1,100 kcal | 20.5–35 g |
| Running shoes | No estimate | No estimate |

### Automated and database checks

- `npm test` passed 37 tests, including timing arithmetic, privacy, invalid move IDs, portion rounding and temporary provider errors.
- `npm run build` completed. `npm run test:browser` passed all 12 reported tests in Edge, including the suite wrapper. Account, group and provider fixtures keep browser regression tests separate from the live checks.
- The [transactional database check](../backend/supabase/check-groups.sql) passed on Keep One with temporary identities and a rollback. Members could switch and undo their own reactions. An outsider could neither see nor add reactions. The post author could not alter another person’s reaction.
- The [weekly goal check](../backend/supabase/check-weekly-goals.sql) passed on Keep One. Two members earned a trophy, an outsider was denied access, and pausing preserved earlier progress. The next week began at zero with the previous win retained. Partial workouts, replays and rating edits earned no extra credit.
- A separate rollback check fed completed 5-, 10-, 15- and 20-minute records from the [app timer](../shared/training.js) to two opted-in groups. The test used database time for the finish timestamp. Both groups received exactly four credits after syncing the same four results twice. Only the group with a target of four earned a trophy. The other had a target of five.
- The [video catalogue](../shared/demos.js) has 36 entries for 34 movements, warm-up and cool-down. The 33 distinct pages or YouTube metadata endpoints returned HTTP 200. Some links use different sections of one page. Availability checks do not verify uninterrupted playback, captions or regional access.
