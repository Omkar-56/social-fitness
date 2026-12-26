export function readStored(key) {
  try {return JSON.parse(localStorage.getItem(key))} catch {return null}
}
export function writeStored(key,value) {
  try {
    if(value===null)localStorage.removeItem(key)
    else localStorage.setItem(key,JSON.stringify(value))
    return true
  } catch {return false}
}
