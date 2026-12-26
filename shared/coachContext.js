// Project only the training data that can help answer a question. No account
// identifiers, names, full local dates, chat photos, group data or free-text titles.
export function coachContext(schedule,results,today,includeLog){
  const relative=date=>Math.round((Date.parse(date)-Date.parse(today))/86400000)
  const target=schedule.current&&!schedule.current.done?schedule.current:schedule.next
  const project=({workout})=>({
    day:workout.session.day,inDays:relative(workout.scheduled),
    minutes:workout.minutes,moves:workout.session.moves,restart:!!workout.gentle
  })
  const training={week:schedule.slots.map(project),next:project(target)}
  if(includeLog){
    training.recent=results.filter(r=>r.performed_on<=today).slice(0,3).map(r=>({
      daysAgo:-relative(r.performed_on),minutes:r.planned_seconds/60,
      effort:r.effort,activeSeconds:r.active_seconds,
      exercises:r.exercises.map(({move,sets,seconds})=>({move,sets,seconds}))
    }))
  }
  return training
}
