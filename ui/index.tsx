import { useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react"; // React pieces and types
import { createRoot } from "react-dom/client"; // Puts React onto the page
import "./tokens.css"; // Shared colours and spacing

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { look?: "main" | "quiet" }; // A normal button plus our two looks
export function Button({ look = "main", type = "button", ...rest }: ButtonProps) { // Shared button
  return <button type={type} className={`btn btn-${look}`} {...rest} />; // Pass every other setting straight through
} // End of Button

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string }; // An input with its words
export function Field({ label, hint, error, ...rest }: FieldProps) { // Shared labelled input
  const id = useId(); // A unique name that joins the label to the input
  const note = error ?? hint; // Show the error first, or the hint when all is well
  return ( // What appears on screen
    <div className="field">{/* Keeps label, input and note together */}
      <label htmlFor={id}>{label}</label>{/* Clicking the label focuses the input */}
      <input id={id} aria-invalid={Boolean(error)} aria-describedby={note ? `${id}-note` : undefined} {...rest} />{/* Screen readers read the note too */}
      {note && <span id={`${id}-note`} className={error ? "error" : "hint"}>{note}</span>}{/* Only shown when there is a note */}
    </div> // End of the field
  ); // End of what appears
} // End of Field

export function Note({ tone = "good", children }: { tone?: "good" | "warn"; children: ReactNode }) { // Shared message strip
  return <p role="status" className={`note note-${tone}`}>{children}</p>; // role="status" announces changes politely
} // End of Note

export function Page({ title, lead, children }: { title: string; lead: string; children: ReactNode }) { // The frame every project uses
  return ( // What appears on screen
    <>{/* Groups the parts without an extra box */}
      <nav className="top" aria-label="Site"><a href="../index.html">All ten projects</a></nav>{/* The way back */}
      <main>{/* The page's main content */}
        <h1>{title}</h1>{/* One main heading per page */}
        <p className="lead">{lead}</p>{/* What this page does */}
        {children}{/* The project itself */}
      </main>{/* End of main content */}
    </> // End of the group
  ); // End of what appears
} // End of Page

export function start(app: ReactNode) { // Starts a project
  createRoot(document.getElementById("root")!).render(app); // Draw it inside the #root box in index.html
} // End of start
