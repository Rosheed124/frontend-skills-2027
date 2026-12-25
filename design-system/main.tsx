import { useEffect, useState } from "react"; // React tools
import { Button, Field, Note, Page, start } from "../ui"; // The design system itself
import { contrast } from "./contrast"; // WCAG contrast maths

const pairs = [["ink", "ground"], ["ink", "surface"], ["soft", "ground"], ["on-brand", "brand"], ["warn", "surface"], ["ink", "good-ground"], ["ink", "warn-ground"]] as const; // Text and background tokens used together

function App() { // The guide page
  const [email, setEmail] = useState(""); // Text in the example input
  const [scores, setScores] = useState<{ text: string; back: string; a: string; b: string; ratio: number }[]>([]); // Measured contrast
  useEffect(() => { // Measure after the page has its colours
    const dark = matchMedia("(prefers-color-scheme: dark)"); // Watches light and dark mode
    const measure = () => { const css = getComputedStyle(document.documentElement); const get = (n: string) => css.getPropertyValue(`--${n}`).trim(); setScores(pairs.map(([text, back]) => ({ text, back, a: get(text), b: get(back), ratio: contrast(get(text), get(back)) }))); }; // Read the live colours and score each pair
    measure(); // First measurement
    dark.addEventListener("change", measure); // Measure again when the mode changes
    return () => dark.removeEventListener("change", measure); // Tidy up
  }, []); // Set up once
  const bad = email !== "" && !/^\S+@\S+\.\S+$/.test(email); // Is the typed email incomplete?
  return ( // What appears on screen
    <Page title="The design system" lead="One set of colours, spacing and components, used by the other projects here. Change a token once and they all change.">
      <h2>Buttons</h2>{/* Section title */}
      <div className="row"><Button>Main action</Button><Button look="quiet">Quiet action</Button><Button disabled>Not available</Button></div>{/* Every look */}
      <h2>Input</h2>{/* Section title */}
      <Field label="Email" type="email" value={email} hint="Type half an email to see the error." error={bad ? "Enter a full email, like name@example.com" : undefined} onChange={(e) => setEmail(e.target.value)} />{/* Hint and error states */}
      <h2>Notes</h2>{/* Section title */}
      <div className="stack"><Note>Your changes are saved.</Note><Note tone="warn">Your changes could not be saved.</Note></div>{/* Both tones */}
      <h2>Colour contrast</h2>{/* Section title */}
      <p>Measured from the live page. Normal text needs at least 4.5 to meet WCAG AA.</p>{/* What the numbers mean */}
      <div className="scroll" tabIndex={0} role="region" aria-label="Colour contrast table"><table>{/* Scrolls on small phones, by keyboard too */}
        <thead><tr><th>Example</th><th>Text token</th><th>Background token</th><th>Contrast</th><th>Result</th></tr></thead>{/* Column names */}
        <tbody>{scores.map((s) => <tr key={s.text + s.back}><td><span style={{ color: s.a, background: s.b, padding: "0.3rem 0.6rem" }}>Aa ₦</span></td><td>{s.text}</td><td>{s.back}</td><td className="num">{s.ratio.toFixed(1)}</td><td>{s.ratio >= 4.5 ? "Pass" : "Fail"}</td></tr>)}</tbody>{/* One row per pair */}
      </table></div>{/* End of the table */}
    </Page> // End of the frame
  ); // End of what appears
} // End of App

start(<App />); // Put it on the page
