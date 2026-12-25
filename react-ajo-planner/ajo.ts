export type Member = { id: string; name: string }; // One person in the circle
export type State = { amount: number; members: Member[]; paid: Record<string, boolean>; round: number }; // Everything the planner remembers
export type Action = // Every change that is allowed
  | { type: "amount"; value: number } // Change the contribution
  | { type: "add"; id: string; name: string } // Add a person
  | { type: "remove"; id: string } // Remove a person
  | { type: "move"; id: string; by: -1 | 1 } // Move a person earlier or later
  | { type: "paid"; id: string } // Tick or untick a payment
  | { type: "next" }; // Finish this round

export const empty: State = { amount: 10000, members: [], paid: {}, round: 0 }; // A new, empty circle

export const everyonePaid = (s: State) => s.members.length > 1 && s.members.every((m) => s.paid[m.id]); // True when nobody owes

export function reducer(s: State, a: Action): State { // Works out the next state from the current one
  switch (a.type) { // Choose by the kind of change
    case "amount": // New contribution
      return { ...s, amount: Math.max(0, Math.round(a.value) || 0) }; // Never negative, never "not a number"
    case "add": { // New person
      const name = a.name.trim(); // Remove stray spaces
      const taken = s.members.some((m) => m.name.toLowerCase() === name.toLowerCase()); // Is the name used already?
      if (!name || taken || s.round > 0) return s; // Ignore blanks, repeats and late joiners
      return { ...s, members: [...s.members, { id: a.id, name }] }; // Add to the end of the queue
    } // End of add
    case "remove": // Person leaves
      return s.round > 0 ? s : { ...s, members: s.members.filter((m) => m.id !== a.id) }; // Only before the circle starts
    case "move": { // Change the order
      const from = s.members.findIndex((m) => m.id === a.id); // Where they are now
      const to = from + a.by; // Where they want to be
      if (s.round > 0 || from < 0 || to < 0 || to >= s.members.length) return s; // Refuse impossible moves
      const members = [...s.members]; // Copy the list, because React state must not be edited in place
      const [person] = members.splice(from, 1); // Lift the person out
      members.splice(to, 0, person!); // Drop them into the new place
      return { ...s, members }; // Save the new order
    } // End of move
    case "paid": // Payment ticked
      return { ...s, paid: { ...s.paid, [a.id]: !s.paid[a.id] } }; // Flip that person's tick
    case "next": // Round finished
      return everyonePaid(s) && s.round < s.members.length ? { ...s, paid: {}, round: s.round + 1 } : s; // Only when all have paid
  } // End of the choices
} // End of reducer
