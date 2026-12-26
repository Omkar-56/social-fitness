// A Gemini response can identify a move. Only this catalogue supplies a URL.
// Where a source demonstrates a variation, name it so the in-app cue stays clear.
const nhs='https://www.nhs.uk/live-well/exercise/'
const strength=nhs+'strength-and-flex-exercise-plan-how-to-videos/'
const knee='https://www.torbayandsouthdevon.nhs.uk/services/physiotherapy/support-videos/knee-exercise-programme/'
const video=(label,url)=>({label,url})
const youtube=(label,id)=>video(label+' · YouTube','https://www.youtube.com/watch?v='+id)
const hinge=slug=>video('Hinge Health','https://www.hingehealth.com/resources/articles/'+slug+'/')
const swork=(slug,label='Sworkit')=>video(label,'https://sworkit.com/exercise/'+slug)
const torbay=(number,title)=>video('Torbay NHS · '+title+' (#'+number+')',knee+'#:~:text='+encodeURIComponent(title))
export const demos={
  warm:video('NHS warm-up',nhs+'strength-and-resistance/body-blast-warm-up/'),
  cool:video('NHS cool-down',nhs+'strength-and-resistance/body-blast-cool-down/'),
  wide:video('NHS · Wide squat',strength+'#:~:text=wide%20squat'),
  wall:torbay(12,'Wall squats'),
  side:youtube('American Heart Association','6z2BSlkkwgg'),
  balance:youtube('Sussex Physio','dlORaB6OrkA'),
  knees:swork('side-to-side-knee-lifts'),
  jack:youtube('Step jack tutorial','uft6Ke3xFEY'),
  line:youtube('Heel-to-toe walk','wAuDzvvX7GU'),
  shrug:youtube('Ask Doctor Jo','ja_P3YhmAlE'),
  neck:youtube('CCGI · Seated turn','TWE4jZXtFcY'),
  arms:swork('arm-circles'),
  steps:swork('step-touch'),
  march:youtube('Margaret Martin, PT','u1gmWFvEluM'),
  heels:youtube('QSWC · Heel digs','ZwbSU5ruGcc'),
  walk:swork('march-in-place','Sworkit · Walking in place'),
  curl:torbay(15,'Hamstring curls'),
  box:youtube('Joanna Soh · Straight punches','-0pimxQEk9Q'),
  toe:youtube('Foundation Sports Therapy','4QRF9t8POKY'),
  sit:video('Mayo Clinic · Squat technique','https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/squat/vid-20084663'),
  raise:torbay(10,'Calf raises'),
  hinge:hinge('hip-hinge'),
  push:hinge('wall-push-ups'),
  squeeze:hinge('scapular-squeezes'),
  circle:swork('shoulder-roll'),
  reach:swork('apple-picker','Sworkit · Overhead reach'),
  open:youtube('Standing chest opener','My9pd6WRNCo'),
  bend:swork('side-bend','Sworkit · Overhead variation'),
  turn:swork('twist','Sworkit · Seated variation'),
  bridge:hinge('bridge-exercise'),
  cat:hinge('cat-cow'),
  db:video('Mayo Clinic','https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/biceps-curl/vid-20084675'),
  carry:youtube('Dumbbell farmer’s hold','_69HX08E1aI'),
  pull:hinge('band-pull-aparts'),
  rotate:youtube('Zion Physical Therapy','VGuAdEKa37Q')
}
