import { describe, expect, it, vi } from "vitest"; // Test tools
import { rank } from "../../ai-meaning-search/rank"; // AI ranking
import { getWeather, parse } from "../../api-city-weather/weather"; // Weather code
import { contrast } from "../../design-system/contrast"; // Contrast maths
import { show } from "../../javascript-study-timer/clock.js"; // Clock text
import { find, terms } from "../../nextjs-law-terms/lib/terms"; // Law dictionary
import { make, search, visible } from "../../performance-big-list/rows"; // Big list
import { empty, reducer, type State } from "../../react-ajo-planner/ajo"; // Savings circle
import { check, read, type Job } from "../../testing-job-tracker/jobs"; // Job tracker
import { plan, work } from "../../typescript-cgpa-planner/cgpa"; // CGPA

describe("Ajo planner", () => { // Savings circle rules
  const two: State = { ...empty, members: [{ id: "a", name: "Ada" }, { id: "b", name: "Bola" }] }; // Two members
  it("ignores blank and repeated names", () => { // Bad names
    expect(reducer(two, { type: "add", id: "c", name: "  " })).toBe(two); // Blank changes nothing
    expect(reducer(two, { type: "add", id: "c", name: "ada" })).toBe(two); // Repeat changes nothing
  }); // End of test
  it("gives out the pot only when everyone has paid", () => { // Main rule
    const one = reducer(two, { type: "paid", id: "a" }); // One person pays
    expect(reducer(one, { type: "next" }).round).toBe(0); // Not yet
    const both = reducer(one, { type: "paid", id: "b" }); // The other pays
    expect(reducer(both, { type: "next" })).toMatchObject({ round: 1, paid: {} }); // Next round starts clean
  }); // End of test
  it("changes the order without editing the old list", () => { // React needs this
    expect(reducer(two, { type: "move", id: "b", by: -1 }).members.map((m) => m.id)).toEqual(["b", "a"]); // New order
    expect(two.members[0]!.id).toBe("a"); // Old list is untouched
  }); // End of test
}); // End of Ajo planner

describe("CGPA planner", () => { // Grade maths
  it("weights grades by units", () => expect(work("5", [{ name: "x", units: 3, grade: "A" }, { name: "y", units: 2, grade: "C" }])).toMatchObject({ cgpa: 4.2, units: 5 })); // (15 + 6) / 5
  it("handles no courses", () => expect(work("4", [])).toEqual({ kind: "empty" })); // No division by zero
  it("says what is needed, done or impossible", () => { // Every answer
    expect(plan("4", { cgpa: 3, units: 60 }, 3.5, 60)).toEqual({ kind: "needs", average: 4 }); // Straight As
    expect(plan("4", { cgpa: 3, units: 60 }, 3.9, 60)).toEqual({ kind: "impossible", best: 3.5 }); // Out of reach
    expect(plan("4", { cgpa: 4, units: 60 }, 2, 60)).toEqual({ kind: "done" }); // Safe already
  }); // End of test
}); // End of CGPA planner

it("writes the time as minutes and seconds", () => { expect(show(1500000)).toBe("25:00"); expect(show(-5)).toBe("00:00"); }); // Study timer

describe("Weather", () => { // API code
  const good = { current: { temperature_2m: 30 }, daily: { time: ["2026-12-25"], temperature_2m_max: [33], temperature_2m_min: [22], precipitation_probability_max: [5] } }; // A healthy answer
  it("rejects a broken answer", () => expect(() => parse({ current: {} })).toThrow("unexpected")); // Checked at the door
  it("retries after failures, then remembers the answer", async () => { // Poor network
    const net = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(new Response("", { status: 500 })).mockResolvedValue(Response.json(good)); // Fails twice, then works
    const ask = () => getWeather("Kano", new AbortController().signal, net, 0); // One request
    expect((await ask()).now).toBe(30); // Works on the third try
    await ask(); // Ask again
    expect(net).toHaveBeenCalledTimes(3); // The second ask used the saved answer
  }); // End of test
  it("stops retrying when cancelled", async () => { // City changed
    const control = new AbortController(); // Our cancel switch
    const net = vi.fn(async () => { control.abort(); throw new Error("cancelled"); }); // Cancelled halfway
    await expect(getWeather("Lagos", control.signal, net, 0)).rejects.toThrow(); // It fails
    expect(net).toHaveBeenCalledTimes(1); // And doesn't try again
  }); // End of test
  it("gives up on a service that never answers", async () => { // Frozen network
    const net = vi.fn((_: unknown, o?: RequestInit) => new Promise<Response>((_ok, fail) => o!.signal!.addEventListener("abort", () => fail(o!.signal!.reason)))); // Waits until it is stopped
    await expect(getWeather("Enugu", new AbortController().signal, net as typeof fetch, 0, 5)).rejects.toThrow("took too long"); // A clear message
    expect(net).toHaveBeenCalledTimes(3); // After three tries
  }); // End of test
}); // End of Weather

it("gives black on white the full contrast of 21", () => { expect(contrast("#000000", "#ffffff")).toBeCloseTo(21); expect(contrast("rgb(255, 255, 255)", "#ffffff")).toBe(1); }); // Design system

it("has no broken links between law terms", () => { // Law dictionary
  expect(new Set(terms.map((t) => t.slug)).size).toBe(terms.length); // No repeated addresses
  for (const t of terms) for (const s of t.see) expect(find(s), `${t.slug} links to ${s}`).toBeDefined(); // Every related term exists
}); // End of test

describe("Job tracker", () => { // Rules for saving
  const job: Job = { id: "1", company: "Acme", role: "Intern", step: "Applied", date: "1/1/2027" }; // Example
  it("finds missing and repeated applications", () => { // Checks before saving
    expect(check("", "Intern", [])).toMatch("Enter both"); // Missing
    expect(check(" acme ", "INTERN", [job])).toMatch("already"); // Repeat
    expect(check("Acme", "Designer", [job])).toBeNull(); // Different role is fine
  }); // End of test
  it("survives damaged saved data", () => { // Safe reading
    expect(read("{oops")).toEqual([]); // Not data at all
    expect(read(JSON.stringify([job, null, { id: 5 }, { ...job, step: "Unknown" }]))).toEqual([job]); // Keeps healthy entries only
  }); // End of test
}); // End of Job tracker

describe("Big list", () => { // Fast list
  it("matches every word", () => { const found = search(make(2000), "AMINA lagos"); expect(found.length).toBeGreaterThan(0); expect(found.every((r) => r.name.startsWith("Amina") && r.state === "Lagos")).toBe(true); }); // Capitals don't matter
  it("draws a small slice, even at the end", () => { // Visible rows
    expect(visible(0, 440, 44, 50000)).toEqual({ from: 0, to: 16 }); // Top
    expect(visible(2199560, 440, 44, 50000)).toEqual({ from: 49984, to: 50000 }); // Bottom
    expect(visible(0, 440, 44, 0)).toEqual({ from: 0, to: 0 }); // Empty
  }); // End of test
}); // End of Big list

it("puts the closest meaning first", () => expect(rank([1, 0], [{ item: "far", meaning: [0, 1] }, { item: "near", meaning: [1, 0] }], 1)).toEqual([{ item: "near", score: 1 }])); // AI search
