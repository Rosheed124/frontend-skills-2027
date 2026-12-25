export const show = (ms) => { // Turns milliseconds into 25:00
  const s = Math.max(0, Math.ceil(ms / 1000)); // Whole seconds, never below zero
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; // Two digits each side
}; // End of show
export const dayKey = (d = new Date()) => `study-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; // One saved total per local day
