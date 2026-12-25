export const closeness = (a: ArrayLike<number>, b: ArrayLike<number>) => { let sum = 0; for (let i = 0; i < a.length; i++) sum += a[i]! * b[i]!; return sum; }; // How alike two meanings are; both lists already have length 1
export function rank<T>(question: ArrayLike<number>, items: { item: T; meaning: ArrayLike<number> }[], top = 3) { // Finds the best matches
  return items.map((x) => ({ item: x.item, score: closeness(question, x.meaning) })).sort((a, b) => b.score - a.score).slice(0, top); // Highest score first
} // End of rank
