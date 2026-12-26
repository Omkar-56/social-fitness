# Keep One

<!-- impeccable:product-schema 1 -->

[One-page PDF](docs/product-note.pdf) · [Try the app](README.md) · [Decision log](product-decision.md)

## Who it helps

A college student can spare ten minutes today, five on Friday and twenty on Sunday. They want to move but do not know what fits, how to perform each exercise or where to pick up after exams. The first audience to test is Indian students aged 18–24 who are new to exercise.

## What the product does

Keep One turns that 35-minute week into three guided workouts. Each day’s budget includes warm-up, movement, rests and cool-down. Home opens the right session in one tap. If the student needs a break, they can pause for instructions, save their place or finish early and keep what they did.

## Decisions

- **Let people try it first.** Three questions cover goals, availability and equipment. The preview explains why the week fits. Changes can be reversed before saving. Guests can keep their results in the browser or choose to transfer them later.
- **Keep time predictable.** Gemini ranks 24 routines when configured. The app enforces days, gear and total minutes even when using a preset. All 34 movements have a cue and a [video demonstration](shared/demos.js).
- **Offer help in context.** Astra can explain upcoming exercises and suggest a timed session. Recent workout history is optional. A food photo can give a rough calorie and protein range that changes when the student clarifies the portion.
- **Make returning simple.** Home shows progress such as “1 of 3 workouts done.” On rest days, it names the next session. A missed day adds no extra work. After a week away, the next session can become a five-minute, equipment-free restart. A regular once-weekly appointment keeps its normal duration.
- **Leave reminders to the student.** The bell lets them choose workout days and a local time. Notifications start only after explicit opt-in and browser permission.
- **Recognize consistency.** A completed workout at least every seven days keeps a streak active. Six permanent badges mark milestones from the first workout through one year.
- **Give friends a shared goal.** Five friends can aim for 15 workouts by Sunday. Each person opts in and follows their own plan. A finished five-minute routine helps just as much as a twenty-minute one. Everyone sees the [shared total](docs/weekly-goal.png) and earns a [team trophy](docs/goal-won.png) together. The app shows each member their own contribution and keeps exercise details private.
- **Keep sharing optional.** Signed-in friends can preview a personal win, badge or progress photo before sharing with a private group. Each member can add, switch or remove a reaction. Group posts never include the workout log automatically.

## What to learn next

Watch beginners set different daily totals, find help mid-exercise and resume after an interruption. Follow up after a week to learn whether the restart was welcome and whether the reminders stayed useful. Test a real phone delivery before a pilot. Ask friends who join by code to explain what counts, what the group sees and whether a shared goal feels encouraging when someone takes a break.

**Platform** · Mobile-first web app built with React, Tailwind, Node.js and optional Supabase PostgreSQL sync. The interface uses Anton, Manrope, charcoal, lime and off-white.
