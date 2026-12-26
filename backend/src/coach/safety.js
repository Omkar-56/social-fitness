// Fixed general safety information is available even when the provider is down.
// These patterns are a precaution, not a clinical assessment or diagnosis.
const chest='https://www.nhs.uk/symptoms/chest-pain/'
const injury='https://www.nhs.uk/conditions/sprains-and-strains/'
const breathing='https://www.nhs.uk/symptoms/shortness-of-breath/'
const local=(message,link)=>({source:'safety',message,link})
const emergency=/\b(chest.{0,24}(pains?|pressure|tight(?:ness)?|hurts?|heavy|squeezing|burning)|(?:pain|pressure|tightness|hurts?).{0,24}chest|(?:can[’']?t|cannot|can not|struggl\w* to|hard to) breathe|(?:trouble|difficulty|severe|labou?red) breathing|short(ness)? of breath|passed out|faint(ed|ing)?|lost consciousness|blue lips|anaphyla\w*|throat.{0,10}(clos|swell)|face droop|slurred speech|coughing up blood)\b/i
const pain=/\b(pains?|painful|hurts?|hurting|hurtful|aches?|aching|sore(?:ness)?|injur\w*|sprain\w*|swoll\w*|swelling|sharp twinge|strains?|strained|cramps?|numb\w*|tingl\w*|dizz\w*|lightheaded|light.headed|popped|torn|bleed\w*|backache|headache|knee problems?|dard|painfull|discomfort|limping)\b/i
const health=/\b(diagnos\w*|prescri\w*|medicin\w*|medicati\w*|dosage|diabet\w*|dislocat\w*|fractur\w*|allerg\w*|pregnan\w*|breastfeed\w*|eating disorder|anorexi\w*|bulimi\w*|blood (pressure|sugar)|surgery|rehab\w*|kidney disease|asthma|fever|vomit\w*)\b/i

export function safetyReply(message){
  if(emergency.test(message))return local(
    'Stop exercising now. If this is happening now, call your local emergency number immediately. Ask someone nearby to stay with you. Do not drive yourself or wait for a chat reply. If the symptoms have passed, get prompt medical advice before returning to exercise.',
    /breath/i.test(message)?breathing:chest)
  if(pain.test(message))return local(
    'Stop the movement that hurts. Don’t push through pain or test it with more reps. I can’t assess an injury here.\n\nGet urgent medical help for severe or worsening pain, major swelling, or trouble bearing weight. For numbness, a cold or discoloured limb, or a visible deformity after injury, seek emergency care.\n\nAsk a clinician or physiotherapist about persistent or recurring pain before you resume.',injury)
  if(health.test(message))return local(
    'I can help with general fitness and meals. For symptoms, medication, allergies or a diet tailored to a health condition, please check with a qualified clinician or registered dietitian. If this feels like an emergency, call your local emergency number.')
  return null
}
