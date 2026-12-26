import {ExternalLink} from 'lucide-react'
import {moves} from '../../../../shared/week'

const help={
  wide:['Take a slightly wider stance and let your toes turn out comfortably.', 'Follow the direction of your toes with your knees. Keep the bend shallow.'],
  wall:['Use a clear wall and a non-slip floor. Step both feet a little forward.', 'Keep both heels down. Only slide as far as you can comfortably return.'],
  side:['Stand tall with a hand on a stable surface.', 'Face your toes forward. Move your leg without tipping your body sideways.'],
  balance:['Use a wall or counter for support and clear the floor around you.', 'Start with the toes of the lifted foot touching the floor. Keep your eyes on a fixed point.'],
  knees:['Leave room for a step on either side.', 'Start with a small knee lift. Keep one foot on the floor at all times.'],
  jack:['Stand with feet together and arms relaxed.', 'Use a small side step. Keep your arms low if that feels easier.'],
  line:['Choose a clear, short path beside a steady handhold.', 'If a straight line feels difficult, leave some space between your feet. Pause before turning.'],
  shrug:['Relax your hands and look straight ahead.', 'Keep your head still and breathe out as your shoulders relax.'],
  neck:['Sit or stand upright. Relax your shoulders.', 'Use a small, easy range. Do not pull your head with your hands.'],
  arms:['Leave enough room to stretch out both arms.', 'Reverse direction halfway. Keep your elbows soft and shoulders relaxed.'],
  warm:['Stand comfortably with space to step in either direction.', 'Start with small steps. Let your arms swing, then add slow shoulder circles.'],
  cool:['Give yourself space to take a few easy steps.', 'Make each step a little smaller. Let your arms hang loose as your breathing settles.'],
  steps:['Start with your feet under your hips.', 'Try two slow steps in each direction. Keep both knees soft as your feet meet.'],
  march:['Stand tall and relax your hands.', 'Lift your opposite arm with each knee. Keep the steps small enough to land quietly.'],
  heels:['Stand with your feet a little apart.', 'Keep the toes of the tapping foot up. Bring it back under your hip before changing sides.'],
  walk:['Pick a clear path or stay on the spot.', 'Let your arms swing loosely. Choose a pace at which you can talk.'],
  curl:['Stand tall near a wall you can touch for balance.', 'Keep your knees beside each other as you lift your heel. Lower slowly before switching.'],
  box:['Stand with one foot slightly forward and hands near your chest.', 'Reach at shoulder height and bring your hand back before switching. Keep a little bend in the elbow.'],
  toe:['Stand with your feet comfortably apart.', 'Keep most of your weight on the standing foot. Return to centre before switching sides.'],
  sit:['Stand with your feet hip-width apart, near a stable support.', 'Keep your knees in line with your toes. A small bend is enough to begin.'],
  raise:['Stand tall near a stable support, feet parallel.', 'Rise onto the balls of your feet, pause briefly, then lower both heels together.'],
  hinge:['Stand with your feet under your hips and hands on your thighs.', 'Imagine closing a drawer behind you with your hips. Slide your hands down a little, then stand tall.'],
  push:['Stand facing a wall about an arm’s length away, hands at shoulder height.', 'Keep your body in a straight line. Step closer to the wall to make the move easier.'],
  squeeze:['Sit or stand tall with your arms by your sides.', 'Imagine holding a pencil between your shoulder blades. Keep your shoulders away from your ears.'],
  circle:['Relax your arms at your sides.', 'Lift, roll back and lower your shoulders together. Keep the circles small and even.'],
  reach:['Stand or sit upright with your ribs relaxed.', 'Lower the first arm before lifting the other. Stop the reach before your back starts to arch.'],
  open:['Stand tall with your palms facing each other.', 'Keep a little bend in your elbows. Bring your arms back together slowly.'],
  bend:['Stand with both feet planted a little wider than your hips.', 'Keep your chest facing forward and move sideways without twisting.'],
  turn:['Stand with feet apart and hands crossed loosely over your chest.', 'Turn your ribs gently and return to centre before turning to the other side.'],
  bridge:['Lie on a mat with your feet flat and arms by your sides.', 'Lift until your shoulders, hips and knees line up comfortably. Keep the movement small and lower slowly.'],
  cat:['On a mat, put hands under shoulders and knees under hips.', 'Let your head follow the movement of your spine. Keep the arch small and breathe steadily.'],
  db:['Hold a light weight in each hand, palms facing forward.', 'Bend only your elbows. Keep wrists straight and lower slowly without swinging.'],
  carry:['Set up with your feet hip-width apart and weights by your sides.', 'Keep your shoulders level. Put the weights down gently whenever you need a break.'],
  pull:['Take a wide grip on a light band at chest height.', 'Keep elbows soft. Start with a small pull and bring your hands back slowly.'],
  rotate:['Stand with elbows bent to a right angle and forearms pointing forward.', 'Keep your elbows against your sides. Rotate your forearms out a short way and return with control.']
}

const nhs='https://www.nhs.uk/live-well/exercise/'
export const videoLibrary=nhs+'strength-and-flex-exercise-plan-how-to-videos/'
const sources=[
  [['warm','push','sit'],videoLibrary,'NHS exercise videos'],
  [['march','heels','circle'],nhs+'how-to-warm-up-before-exercising/','NHS warm-up demos'],
  [['raise','db'],nhs+'strength-exercises/','NHS illustrated guide'],
  [['bend'],nhs+'flexibility-exercises/','NHS illustrated guide'],
  [['cool'],nhs+'how-to-stretch-after-exercising/','NHS cool-down guide']
]
export function Guide({id,cue}){
  const steps=help[id]
  const source=sources.find(([ids])=>ids.includes(id))
  return <div className="move-guide">
    <p><strong>Get ready. </strong>{steps[0]}</p>
    <p><strong>Move. </strong>{cue||moves[id][1]}</p>
    <p><strong>Try this. </strong>{steps[1]}</p>
    {source && <a href={source[1]} target="_blank" rel="noreferrer">{source[2]} <ExternalLink size={15}/></a>}
  </div>
}
