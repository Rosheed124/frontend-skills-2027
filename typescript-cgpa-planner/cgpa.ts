export const scales = { // Points for each grade; "as const" makes TypeScript remember the exact values
  "4": { A: 4, B: 3, C: 2, D: 1, F: 0 }, // Four-point scale
  "5": { A: 5, B: 4, C: 3, D: 2, E: 1, F: 0 }, // Five-point scale
} as const; // End of scales

export type Scale = keyof typeof scales; // Only "4" or "5" is allowed
export type Grade<S extends Scale> = keyof (typeof scales)[S]; // Allowed grades depend on the scale: "E" fails on "4"
export type Course<S extends Scale> = { name: string; units: number; grade: Grade<S> }; // One course
export type Result = // Every possible answer, so no screen can forget one
  | { kind: "empty" } // No courses yet
  | { kind: "ok"; cgpa: number; units: number; points: number }; // A real answer
export type Target = // Every answer to "can I reach my target?"
  | { kind: "done" } // Already there, even with zero from now on
  | { kind: "needs"; average: number } // Reachable with this average
  | { kind: "impossible"; best: number }; // Not reachable; this is the best possible

export function work<S extends Scale>(scale: S, courses: readonly Course<S>[]): Result { // Calculates the CGPA
  const table = scales[scale] as Record<Grade<S>, number>; // Points for the chosen scale
  let units = 0; // Units so far
  let points = 0; // Unit × grade points so far
  for (const c of courses) { units += c.units; points += c.units * table[c.grade]; } // Add each course
  return units === 0 ? { kind: "empty" } : { kind: "ok", cgpa: points / units, units, points }; // Never divide by zero
} // End of work

export function plan(scale: Scale, now: { cgpa: number; units: number }, target: number, unitsLeft: number): Target { // Works out what is needed
  const max = Number(scale); // Highest possible grade point
  const have = now.cgpa * now.units; // Points earned already
  const total = now.units + unitsLeft; // Units at graduation
  const average = unitsLeft > 0 ? (target * total - have) / unitsLeft : now.cgpa >= target ? 0 : Infinity; // Average needed from now on
  if (average <= 0) return { kind: "done" }; // Nothing more is needed
  if (average > max + 1e-9) return { kind: "impossible", best: total > 0 ? (have + max * unitsLeft) / total : 0 }; // Even straight As miss it
  return { kind: "needs", average }; // Reachable
} // End of plan
