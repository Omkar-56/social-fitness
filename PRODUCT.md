# Keep One

<!-- impeccable:product-schema 1 -->

[One-page PDF](docs/product-note.pdf) · [Try the app](README.md) · [Decision log](product-decision.md)

## Who it helps

A college student can spare ten minutes today, five on Friday and twenty on Sunday. They want to move but do not know what fits, how to perform each exercise or where to pick up after exams. The first audience to test is Indian students aged 18–24 who are new to exercise.

## What the product does

Keep One turns that 35-minute week into three guided workouts. Each day’s budget includes warm-up, movement, rests and cool-down. Home opens the right session in one tap. If the student needs a break, they can pause for instructions, save their place or finish early and keep what they did.

## Decisions

- **Let people try it first.** Three questions cover goals, availability and equipment. The preview explains why the week fits. Changes can be reversed before saving. Guests can keep their results in the browser or choose to transfer them later.
- **Keep time predictable.** Gemini ranks a curated library when configured. The app also has a preset plan. Code enforces the chosen days, gear and total minutes. Each move has a short explanation. Selected exercises link to [NHS demonstrations](https://www.nhs.uk/live-well/exercise/strength-and-flex-exercise-plan-how-to-videos/).
- **Make returning simple.** Home shows progress such as “1 of 3 workouts done.” On rest days, it names the next session. A missed day adds no extra work. After a week away, the next session can become a five-minute, equipment-free restart. A regular once-weekly appointment keeps its normal duration.
- **Leave reminders to the student.** The bell lets them choose workout days and a local time. Notifications start only after explicit opt-in and browser permission.

- **Recognize consistency.** A completed workout at least every seven days keeps a streak active. Six permanent badges mark milestones from the first workout through one year.
- **Keep sharing optional.** Signed-in friends form invite-only groups. Members can preview a personal win, badge or progress photo before sharing. Only their chosen post appears in the group.

## What to learn next

Watch beginners set different daily totals, find help mid-exercise and resume after an interruption. Follow up after a week to learn whether the restart was welcome and whether the reminders stayed useful. Test a real phone delivery before a pilot. Test whether friends can join by code and identify who will see a photo before they post it.

**Platform** · Mobile-first web app built with React, Tailwind, Node.js and optional Supabase PostgreSQL sync. The interface uses Anton, Manrope, charcoal, lime and off-white.
