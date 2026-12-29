// Turn anything typed into a whole number from 0 to 9999.
export function toCount(value) {
  return Math.min(9999, Math.max(0, Math.floor(Number(value) || 0)))
}
