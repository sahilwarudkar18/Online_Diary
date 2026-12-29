// What to do when this device and the server both have a copy of the same entry.
//
// mine       = the copy on this device, or undefined
// theirs     = the copy from the server
// lastSynced = the `m` of the copy that both sides agreed on last time, or undefined
//
// Returns the entry to keep. If it is `mine`, nothing changes on this device.
export function merge(kind, mine, theirs, lastSynced) {
  if (!mine) return theirs
  if (theirs.m === mine.m || theirs.m === lastSynced) return mine // nothing new from the server

  const changedHere = mine.m !== lastSynced
  if (kind === 'n' && changedHere) return joinNotes(mine, theirs)

  return theirs.m > mine.m ? theirs : mine // the newest copy wins
}

// Notes written on two devices are joined, so no writing is lost.
function joinNotes(mine, theirs) {
  const a = mine.text ?? ''
  const b = theirs.text ?? ''
  if (a === b) return theirs.m > mine.m ? theirs : mine

  let text = `${a}\n\nFrom my other device:\n${b}`
  if (a.includes(b)) text = a
  else if (b.includes(a)) text = b
  return { text, m: Math.max(mine.m, theirs.m) + 1 }
}
