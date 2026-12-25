export type Row = { id: number; name: string; state: string; amount: number; key: string }; // One made-up order
const first = ["Amina", "Tunde", "Chioma", "Bola", "Emeka", "Halima", "Segun", "Ngozi", "Yusuf", "Kemi"]; // First names
const last = ["Bello", "Adeyemi", "Okafor", "Balogun", "Eze", "Musa", "Ojo", "Nwosu", "Lawal", "Ade"]; // Last names
const states = ["Lagos", "Oyo", "Kano", "Rivers", "Enugu", "Kaduna", "Ogun"]; // Some states

export function make(total: number): Row[] { // Builds the same made-up rows every time
  let seed = 7; // Starting number
  const pick = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n; }; // A repeatable "random" number
  return Array.from({ length: total }, (_, id) => { // Make each row
    const name = `${first[pick(10)]} ${last[pick(10)]}`; // Full name
    const state = states[pick(7)]!; // State
    return { id: id + 1, name, state, amount: 500 + pick(99500), key: `${name} ${state}`.toLowerCase() }; // Lower-case text is prepared once, so searching is quick
  }); // End of rows
} // End of make

export function search(rows: Row[], text: string): Row[] { // Finds matching rows
  const words = text.toLowerCase().split(/\s+/).filter(Boolean); // Split into words
  return words.length === 0 ? rows : rows.filter((r) => words.every((w) => r.key.includes(w))); // Every word must appear
} // End of search

export function visible(scroll: number, height: number, rowHeight: number, total: number, extra = 6) { // Which rows can be seen?
  const from = Math.min(Math.max(0, Math.floor(scroll / rowHeight) - extra), Math.max(0, total - 1)); // First row, with a few spare above
  const to = Math.min(total, Math.ceil((scroll + height) / rowHeight) + extra); // Last row, with a few spare below
  return { from, to }; // The slice to draw
} // End of visible
