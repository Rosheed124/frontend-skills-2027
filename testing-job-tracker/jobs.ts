export const steps = ["Applied", "Interview", "Offer", "Closed"] as const; // Every stage, in order
export type Step = (typeof steps)[number]; // Only the names above
export type Job = { id: string; company: string; role: string; step: Step; date: string }; // One application

export function check(company: string, role: string, jobs: Job[]): string | null { // Finds a problem before saving
  if (!company.trim() || !role.trim()) return "Enter both a company and a role."; // Something is missing
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase(); // Ignore capitals and spaces
  return jobs.some((j) => same(j.company, company) && same(j.role, role)) ? "You already added this application." : null; // Repeats are not allowed
} // End of check

export function read(text: string | null): Job[] { // Reads saved data safely
  try { // The data may be damaged
    const list: unknown = JSON.parse(text ?? "[]"); // Turn text into data
    return Array.isArray(list) ? list.filter((j): j is Job => Boolean(j) && typeof j.id === "string" && typeof j.company === "string" && typeof j.role === "string" && typeof j.date === "string" && steps.includes(j.step)) : []; // Keep only healthy entries
  } catch { return []; } // Damaged data becomes an empty list
} // End of read

export const count = (jobs: Job[]) => steps.map((step) => ({ step, total: jobs.filter((j) => j.step === step).length })); // How many are at each stage
