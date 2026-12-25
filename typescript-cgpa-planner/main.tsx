import { useState } from "react"; // Remembers values between redraws
import { Button, Field, Note, Page, start } from "../ui"; // Shared design system
import { plan, scales, work, type Course, type Grade, type Scale, type Target } from "./cgpa"; // The typed calculator

type Row = Course<"5"> & { id: number }; // Widest set of grades, plus an id for React
let nextId = 3; // The next row's id
const say = (t: Target): string => { // Turns an answer into a sentence
  switch (t.kind) { // TypeScript checks that every kind is handled
    case "done": return "You will finish on or above this target whatever happens next."; // Safe
    case "needs": return `You need an average of ${t.average.toFixed(2)} from now on.`; // Reachable
    case "impossible": return `This target is out of reach. The best you can finish with is ${t.best.toFixed(2)}.`; // Not reachable
  } // End of kinds
}; // End of say

function App() { // The whole planner
  const [scale, setScale] = useState<Scale>("4"); // Chosen scale
  const [rows, setRows] = useState<Row[]>([{ id: 1, name: "Course 1", units: 3, grade: "A" }, { id: 2, name: "Course 2", units: 2, grade: "B" }]); // Two example courses
  const [target, setTarget] = useState(3.5); // Target CGPA
  const [left, setLeft] = useState(30); // Units still to take
  const grades = Object.keys(scales[scale]) as Grade<"5">[]; // Grades on this scale
  const result = work(scale, rows as Course<typeof scale>[]); // Current CGPA
  const edit = (id: number, change: Partial<Row>) => setRows((all) => all.map((r) => (r.id === id ? { ...r, ...change } : r))); // Change one row
  const pick = (s: Scale) => { setScale(s); setRows((all) => all.map((r) => (r.grade in scales[s] ? r : { ...r, grade: "F" }))); }; // E does not exist on scale 4
  return ( // What appears on screen
    <Page title="CGPA planner" lead="Work out your CGPA and the average you need to reach a target. Grade scales differ between schools, so check your own handbook.">
      <fieldset className="row card">{/* Groups the two choices */}
        <legend>Scale</legend>{/* Name of the group */}
        {(["4", "5"] as const).map((s) => <label key={s}><input type="radio" name="scale" checked={scale === s} onChange={() => pick(s)} /> {s}.0 scale</label>)}{/* One choice per scale */}
      </fieldset>{/* End of the group */}
      <h2>Courses</h2>{/* Section title */}
      <div className="stack">{/* One line per course */}
        {rows.map((r) => ( // Draw each course
          <div className="row" key={r.id}>{/* Keeps the course together */}
            <Field label="Course" value={r.name} onChange={(e) => edit(r.id, { name: e.target.value })} />{/* Name */}
            <Field label="Units" type="number" min={0} max={12} value={r.units} onChange={(e) => edit(r.id, { units: Math.max(0, Number(e.target.value)) })} />{/* Units */}
            <div className="field"><label htmlFor={`g${r.id}`}>Grade</label>{/* Joined to the menu by its id */}
              <select id={`g${r.id}`} value={r.grade} onChange={(e) => edit(r.id, { grade: e.target.value as Grade<"5"> })}>{grades.map((g) => <option key={g}>{g}</option>)}</select>{/* Only grades that exist */}
            </div>{/* End of grade */}
            <Button look="quiet" aria-label={`Remove ${r.name}`} onClick={() => setRows((all) => all.filter((x) => x.id !== r.id))}>Remove</Button>{/* Delete the row */}
          </div> // End of this course
        ))}{/* End of courses */}
      </div>{/* End of the list */}
      <p><Button look="quiet" onClick={() => setRows((all) => [...all, { id: nextId, name: `Course ${nextId++}`, units: 3, grade: "B" }])}>Add a course</Button></p>{/* New row */}
      {result.kind === "empty" ? <Note tone="warn">Add a course with at least one unit.</Note> : <Note>Your CGPA is <strong>{result.cgpa.toFixed(2)}</strong> over {result.units} units.</Note>}{/* The answer */}
      <h2>Reach a target</h2>{/* Section title */}
      <div className="row">{/* Two inputs together */}
        <Field label="Target CGPA" type="number" step={0.1} min={0} max={Number(scale)} value={target} onChange={(e) => setTarget(Number(e.target.value))} />{/* Goal */}
        <Field label="Units still to take" type="number" min={0} value={left} onChange={(e) => setLeft(Math.max(0, Number(e.target.value)))} />{/* What remains */}
      </div>{/* End of inputs */}
      {result.kind === "ok" && <p><strong>{say(plan(scale, result, target, left))}</strong></p>}{/* The advice */}
    </Page> // End of the frame
  ); // End of what appears
} // End of App

start(<App />); // Put it on the page
