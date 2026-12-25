import { useEffect, useState } from "react"; // React tools
import { Button, Note, Page, start } from "../ui"; // Shared design system
import { cities, getWeather, type City, type Forecast } from "./weather"; // The API code

type View = { kind: "loading" } | { kind: "error"; message: string } | { kind: "ready"; data: Forecast }; // The three things a page can show
const dayName = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "short" }); // Friday, 25 Dec

function App() { // The whole page
  const [city, setCity] = useState<City>("Ibadan"); // Chosen city
  const [again, setAgain] = useState(0); // Goes up when someone presses Try again
  const [view, setView] = useState<View>({ kind: "loading" }); // What to show
  useEffect(() => { // Runs when the city changes or on Try again
    const control = new AbortController(); // Lets us cancel the request
    setView({ kind: "loading" }); // Show that we are working
    getWeather(city, control.signal) // Ask for the forecast
      .then((data) => { if (!control.signal.aborted) setView({ kind: "ready", data }); }) // Show it, unless the city has changed
      .catch((e: Error) => { if (!control.signal.aborted) setView({ kind: "error", message: e.message }); }); // Show the problem
    return () => control.abort(); // Cancel the old request, so a slow answer cannot replace a newer one
  }, [city, again]); // The two triggers
  return ( // What appears on screen
    <Page title="City weather" lead="Five-day forecasts from the free Open-Meteo API. It handles slow networks, failed requests and quick changes of city.">
      <div className="field" style={{ maxWidth: "18rem" }}><label htmlFor="city">City</label>{/* Joined to the menu */}
        <select id="city" value={city} onChange={(e) => setCity(e.target.value as City)}>{Object.keys(cities).map((c) => <option key={c}>{c}</option>)}</select>{/* City menu */}
      </div>{/* End of the menu */}
      <div aria-live="polite" aria-busy={view.kind === "loading"}>{/* Screen readers hear changes */}
        {view.kind === "loading" && <p>Loading the forecast for {city}…</p>}{/* Working */}
        {view.kind === "error" && <div className="stack"><Note tone="warn">Couldn't load the weather. {view.message}</Note><div><Button onClick={() => setAgain((n) => n + 1)}>Try again</Button></div></div>}{/* Problem, with a way out */}
        {view.kind === "ready" && <><h2>{city} now: {Math.round(view.data.now)}°C</h2>{/* Current temperature */}
          <div className="grid">{view.data.days.map((d) => <section className="card" key={d.date}><h3>{dayName(d.date)}</h3><p className="num">{Math.round(d.min)}° to {Math.round(d.max)}°</p><p>Chance of rain: {d.rain}%</p></section>)}</div></>}{/* One card per day */}
      </div>{/* End of results */}
      <p className="hint">Weather data by <a href="https://open-meteo.com/">Open-Meteo.com</a>.</p>{/* Credit the source */}
    </Page> // End of the frame
  ); // End of what appears
} // End of App

start(<App />); // Put it on the page
