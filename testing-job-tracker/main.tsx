import { useEffect, useState, type FormEvent } from "react"; // React tools
import { Button, Field, Note, Page, start } from "../ui"; // Shared design system
import { check, count, read, steps, type Job, type Step } from "./jobs"; // Rules that are tested on their own

const KEY = "job-tracker"; // Name used to save on this device
const load = () => { try { return read(localStorage.getItem(KEY)); } catch { return []; } }; // Saved list, or an empty one

function App() { // The whole tracker
  const [jobs, setJobs] = useState<Job[]>(load); // The applications
  const [company, setCompany] = useState(""); // Text in the company box
  const [role, setRole] = useState(""); // Text in the role box
  const [problem, setProblem] = useState<string | null>(null); // Message when something is wrong
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(jobs)); } catch { /* Saving is optional */ } }, [jobs]); // Save after each change
  const add = (e: FormEvent) => { // Runs on Add
    e.preventDefault(); // Don't reload the page
    const wrong = check(company, role, jobs); // Look for problems first
    setProblem(wrong); // Show or clear the message
    if (wrong) return; // Stop when there is one
    setJobs([{ id: crypto.randomUUID(), company: company.trim(), role: role.trim(), step: "Applied", date: new Date().toLocaleDateString("en-NG") }, ...jobs]); // Newest first
    setCompany(""); setRole(""); // Clear the boxes
  }; // End of add
  const move = (id: string, step: Step) => setJobs(jobs.map((j) => (j.id === id ? { ...j, step } : j))); // Change one stage
  return ( // What appears on screen
    <Page title="Job application tracker" lead="Keep every application and its status in one place. Your list stays on this device.">
      <form className="row" onSubmit={add} noValidate>{/* We show our own messages */}
        <Field label="Company" value={company} onChange={(e) => setCompany(e.target.value)} />{/* Company */}
        <Field label="Role" value={role} onChange={(e) => setRole(e.target.value)} />{/* Role */}
        <Button type="submit">Add application</Button>{/* Save it */}
      </form>{/* End of the form */}
      {problem && <Note tone="warn">{problem}</Note>}{/* What went wrong */}
      <h2>Your applications</h2>{/* Section title */}
      {jobs.length === 0 ? <p>Nothing here yet. Add your first application above.</p> : <>{/* Empty message, or the list */}
        <p>{count(jobs).map((c) => `${c.step}: ${c.total}`).join(" · ")}</p>{/* Totals */}
        <ul className="stack" style={{ padding: 0, listStyle: "none" }}>{jobs.map((j) => ( // One card per application
          <li className="card row" key={j.id}>{/* The card */}
            <div style={{ flex: "1 1 12rem" }}><strong>{j.role}</strong><br />{j.company}, added {j.date}</div>{/* What and when */}
            <select className="btn btn-quiet" aria-label={`Status for ${j.role} at ${j.company}`} value={j.step} onChange={(e) => move(j.id, e.target.value as Step)}>{steps.map((s) => <option key={s}>{s}</option>)}</select>{/* Stage */}
            <Button look="quiet" aria-label={`Delete ${j.role} at ${j.company}`} onClick={() => setJobs(jobs.filter((x) => x.id !== j.id))}>Delete</Button>{/* Remove */}
          </li> // End of the card
        ))}</ul></>}{/* End of the list */}
    </Page> // End of the frame
  ); // End of what appears
} // End of App

start(<App />); // Put it on the page
