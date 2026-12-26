export const goals = {
  habit: ['Build a habit', 'Start small with a bit of everything.'],
  strength: ['Feel stronger', 'Practise simple strength exercises.'],
  cardio: ['Build stamina', 'Get moving with low-impact cardio.'],
  mobility: ['Move more easily', 'Loosen up with gentle stretches.']
}
export const equipment = {
  mat: 'Exercise mat', weights: 'Light dumbbells', band: 'Resistance band'
}
export const lengths = [5, 10, 15, 20]
export const initial = {goal:'habit', days:[0,2,4], minutes:10, gear:[]}

// Earlier plans contain only a shared daily allowance. Keep those plans usable.
export const minutesOn=(p,day)=>p.daily?.[day] ?? p.minutes
export const weekTotal=p=>p.days.reduce((total,d)=>total+minutesOn(p,d),0)

// Days are offsets from the local start date. Noon avoids DST and midnight shifts.
export function localDate(d = new Date()) {
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n => String(n).padStart(2,'0')).join('-')
}
export function weekDates(start) {
  return Array.from({length:7}, (_, i) => {
    const d = new Date(start+'T12:00:00')
    d.setDate(d.getDate()+i)
    return d
  })
}

export function validPreferences(p) {
  if (!p || typeof p.goal !== 'string' || !Object.hasOwn(goals,p.goal) || !lengths.includes(p.minutes)) return false
  if (p.daily!==undefined && (!p.daily || typeof p.daily!=='object' || Array.isArray(p.daily)
    || Object.entries(p.daily).some(([day,n])=>!(/^[0-6]$/.test(day)) || !lengths.includes(n)))) return false
  const set = (v,max) => Array.isArray(v) && v.length <= max && new Set(v).size === v.length
  return set(p.days,7) && p.days.length>0 && p.days.every((d,i) =>
    Number.isInteger(d) && d>=0 && d<=6 && (!i || d>p.days[i-1])) &&
    set(p.gear,3) && p.gear.every(id=>typeof id==='string' && Object.hasOwn(equipment,id))
}

// Each tuple describes a one-minute block: move, cue, optional gear.
export const moves = {
  wide: ['Wide mini squats', 'Place feet just beyond hip width. Bend your knees a little, then stand tall.'],
  wall: ['Wall squats', 'Rest your back against a wall. Slide down a little, then press up through both feet.'],
  side: ['Side leg lifts', 'Hold a steady support. Lift one leg a little to the side and lower. Alternate legs.'],
  balance: ['Single-leg balance', 'Near a wall, lift one foot just clear of the floor. Switch sides often.'],
  knees: ['Side knee lifts', 'Step sideways, lift the opposite knee gently, then switch directions.'],
  jack: ['Step jacks', 'Step one foot out and lift both arms to a comfortable height. Step back in and switch.'],
  line: ['Heel-to-toe walk', 'Walk beside a wall, placing one heel in front of the other foot’s toes.'],
  shrug: ['Shoulder shrugs', 'Lift both shoulders gently towards your ears, then slowly relax them.'],
  neck: ['Neck turns', 'Keep your chin level. Slowly look to one side, return to centre, then change sides.'],
  arms: ['Arm circles', 'Extend your arms to the sides at a comfortable height and draw small slow circles.'],
  steps: ['Step touch', 'Step to one side and bring your feet together. Switch sides.'],
  march: ['March in place', 'Lift one foot at a time. Let your arms swing naturally.'],
  heels: ['Heel taps', 'Tap one heel out in front, then change feet.'],
  walk: ['Easy walking', 'Walk around the room or on the spot at a comfortable pace.'],
  curl: ['Standing hamstring curls', 'Bend one knee to lift your heel behind you. Switch legs.'],
  box: ['Gentle air punches', 'Keep your knees soft. Reach forward with alternate fists.'],
  toe: ['Side toe taps', 'Shift your weight gently and tap the other foot to the side.'],
  sit: ['Mini squats', 'Keep your feet flat. Sit your hips back a little, then stand tall.'],
  raise: ['Heel raises', 'Slowly lift both heels and lower them together. Use a wall for support if needed.'],
  hinge: ['Hip hinges', 'Soften your knees, push your hips back with a long spine, then stand up.'],
  push: ['Wall presses', 'Place your palms against a stable wall. Bend your elbows, then push away.'],
  squeeze: ['Shoulder blade squeezes', 'Draw your shoulders back gently. Relax and repeat.'],
  circle: ['Shoulder rolls', 'Roll your shoulders up and back in small, slow circles.'],
  reach: ['Alternating reaches', 'Reach one arm up to a comfortable height, then switch.'],
  open: ['Chest openers', 'Stretch your arms out in front, then slowly open them wide.'],
  bend: ['Side bends', 'Stand tall and slide a hand down one leg. Return and switch.'],
  turn: ['Standing rotations', 'Keep hips facing forward. Gently turn your upper body from side to side.'],
  bridge: ['Glute bridges', 'Lie on your back with bent knees. Press through your feet to lift your hips, then lower.', 'mat'],
  cat: ['Cat and cow', 'On hands and knees, gently round your back, then relax it into a slight arch.', 'mat'],
  db: ['Light biceps curls', 'Keep elbows close to your sides. Slowly curl and lower your light weights.', 'weights'],
  carry: ['Standing dumbbell hold', 'Stand tall with a light weight in each hand. Relax your shoulders and breathe normally.', 'weights'],
  pull: ['Band pull-aparts', 'Hold a light band in front of your chest. Pull gently apart, then ease back in.', 'band'],
  rotate: ['Band rotations', 'Hold a light band with both hands. Keep elbows at your sides as you move your hands apart.', 'band']
}

export const format = {
  5:  { warm:1, rounds:1, count:3, cool:1 },
  10: { warm:1, rounds:2, count:4, cool:1 },
  15: { warm:2, rounds:3, count:4, cool:1 },
  20: { warm:2, rounds:4, count:4, cool:2 }
}

export function validPlan(plan) {
  const p=plan?.preferences
  return validPreferences(p) && typeof plan.start==='string' && /^\d{4}-\d{2}-\d{2}$/.test(plan.start)
    && localDate(weekDates(plan.start)[0])===plan.start && Array.isArray(plan.sessions)
    && plan.sessions.length===p.days.length && plan.sessions.every((s,i)=>
      s?.day===p.days[i] && typeof s.title==='string' && s.title.length>0 && s.title.length<=40
      && Array.isArray(s.moves) && s.moves.length===format[minutesOn(p,s.day)].count && new Set(s.moves).size===s.moves.length
      && s.moves.every(id=>typeof id==='string' && Object.hasOwn(moves,id) && (!moves[id][2] || p.gear.includes(moves[id][2]))))
}

export function why(plan) {
  const {days,goal}=plan.preferences
  const budgets=days.map(day=>minutesOn(plan.preferences,day))
  const minutes=budgets[0]
  const used = new Set(plan.sessions.flatMap(s=>s.moves.map(id=>moves[id][2])).filter(Boolean))
  const names = Array.from(used,k=>({mat:'a mat',weights:'light dumbbells',band:'a band'})[k])
  const kit = names.length ? 'using '+new Intl.ListFormat('en').format(names) : 'without equipment'
  const focus = {habit:'build a habit with simple moves',strength:'practise strength exercises',cardio:'build stamina with low-impact moves',mobility:'work on mobility with gentle stretches'}
  const count=plan.sessions.length
  const prefix = count===1 ? 'Your '+minutes+' minutes let you ' :
    new Set(budgets).size===1 ? 'You set aside '+minutes+' minutes a day. You’ll ' :
    'Your days range from '+Math.min(...budgets)+' to '+Math.max(...budgets)+' minutes. You’ll '
  const light = plan.sessions.some(s=>s.light) && goal!=='mobility'
  return prefix+focus[goal]+' '+kit+'.'+(light?' Back-to-back days include a lighter routine.':'')
}
