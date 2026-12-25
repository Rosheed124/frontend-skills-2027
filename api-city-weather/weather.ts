export type Day = { date: string; max: number; min: number; rain: number }; // One day's forecast
export type Forecast = { now: number; days: Day[] }; // What the page needs
export const cities = { Ibadan: [7.38, 3.94], Lagos: [6.52, 3.38], Abuja: [9.06, 7.49], Kano: [12.0, 8.52], "Port Harcourt": [4.82, 7.03], Enugu: [6.45, 7.51] } as const; // Latitude and longitude
export type City = keyof typeof cities; // Only the names above

const isNumbers = (v: unknown): v is number[] => Array.isArray(v) && v.every((n) => typeof n === "number"); // Checks a list of numbers

export function parse(raw: unknown): Forecast { // Never trust data from outside: check it first
  const r = raw as { current?: { temperature_2m?: unknown }; daily?: Record<string, unknown> }; // The shape we hope for
  const d = r?.daily; // Daily part
  const now = r?.current?.temperature_2m; // Temperature now
  if (typeof now !== "number" || !d || !Array.isArray(d.time) || !isNumbers(d.temperature_2m_max) || !isNumbers(d.temperature_2m_min) || !isNumbers(d.precipitation_probability_max)) // Is anything missing?
    throw new Error("The weather service sent something unexpected."); // Say so clearly
  const { temperature_2m_max: max, temperature_2m_min: min, precipitation_probability_max: rain } = d as Record<string, number[]>; // Short names
  return { now, days: d.time.map((date: string, i: number) => ({ date, max: max![i]!, min: min![i]!, rain: rain![i]! })) }; // Tidy result
} // End of parse

const saved = new Map<City, { at: number; data: Forecast }>(); // Answers kept while the page is open
export async function getWeather(city: City, signal: AbortSignal, fetcher: typeof fetch = fetch, wait = 600, limit = 20000): Promise<Forecast> { // Asks the weather service
  const hit = saved.get(city); // Asked recently?
  if (hit && Date.now() - hit.at < 600000) return hit.data; // Reuse answers under ten minutes old
  const [lat, lon] = cities[city]; // Where the city is
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Africa%2FLagos&forecast_days=5`; // The request
  for (let attempt = 1; ; attempt++) { // Try up to three times
    try { // Something may go wrong
      const res = await fetcher(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(limit)]) }); // Send it; stop if the city changes or twenty seconds pass
      if (!res.ok) throw new Error(`The weather service answered with error ${res.status}.`); // Bad answers count as failures
      const data = parse(await res.json()); // Check the answer
      saved.set(city, { at: Date.now(), data }); // Keep it for later
      return data; // Hand it back
    } catch (error) { // It failed
      if (signal.aborted) throw error; // The city changed, so stop
      if (attempt === 3) throw (error as Error).name === "TimeoutError" ? new Error("The weather service took too long to answer.") : error; // Out of tries, so explain why
      await new Promise((done) => setTimeout(done, wait * attempt)); // Wait a little longer each time
    } // End of failure
  } // End of tries
} // End of getWeather
