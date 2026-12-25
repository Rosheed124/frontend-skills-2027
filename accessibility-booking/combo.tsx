import { useId, useState, type KeyboardEvent } from "react"; // React tools

type Props = { label: string; options: string[]; value: string; onPick: (v: string) => void; error?: string }; // What the parent gives us
export function Combo({ label, options, value, onPick, error }: Props) { // A text box with suggestions, following the W3C combobox pattern
  const id = useId(); // Joins the parts together
  const [text, setText] = useState(value); // What is typed
  const [open, setOpen] = useState(false); // Is the list showing?
  const [at, setAt] = useState(-1); // Highlighted option; -1 means none
  const found = options.filter((o) => o.toLowerCase().includes(text.trim().toLowerCase())); // Matching options
  const pick = (v: string) => { setText(v); onPick(v); setOpen(false); setAt(-1); }; // Choose one and close
  const keys = (e: KeyboardEvent) => { // Keyboard control
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { // Move through the list
      e.preventDefault(); // Keep the text cursor still
      const step = e.key === "ArrowDown" ? 1 : -1; // Direction
      setAt(!open || at < 0 ? (step === 1 ? 0 : found.length - 1) : (at + step + found.length) % Math.max(1, found.length)); // Wrap around at the ends
      setOpen(true); // Show the list
    } else if (e.key === "Enter" && open && found[at]) { e.preventDefault(); pick(found[at]); } // Choose without sending the form
    else if (e.key === "Escape") { if (open) setOpen(false); else { setText(""); onPick(""); } setAt(-1); } // Close, then clear
  }; // End of keys
  const show = open && found.length > 0; // Only show a list that has something in it
  return ( // What appears on screen
    <div className="field" style={{ position: "relative" }}>{/* The list is placed inside this box */}
      <label htmlFor={id}>{label}</label>{/* Joined to the input */}
      <input id={id} role="combobox" autoComplete="off" aria-autocomplete="list" aria-expanded={show} aria-controls={`${id}-list`} aria-activedescendant={show && at >= 0 ? `${id}-${at}` : undefined} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} value={text} onKeyDown={keys} onFocus={() => setOpen(true)} onBlur={() => { setOpen(false); setAt(-1); }} onChange={(e) => { setText(e.target.value); onPick(options.find((o) => o.toLowerCase() === e.target.value.trim().toLowerCase()) ?? ""); setOpen(true); setAt(-1); }} />{/* Focus stays here; the highlighted option is announced */}
      <ul id={`${id}-list`} role="listbox" aria-label={label} hidden={!show} className="card" style={{ position: "absolute", top: "100%", insetInline: 0, zIndex: 1, margin: 0, padding: 0, listStyle: "none" }}>{/* Suggestions */}
        {found.map((o, i) => <li key={o} id={`${id}-${i}`} role="option" aria-selected={i === at} onMouseDown={(e) => { e.preventDefault(); pick(o); }} style={{ padding: "0.7rem", cursor: "pointer", background: i === at ? "var(--good-ground)" : undefined }}>{o}</li>)}{/* mousedown runs before the input loses focus */}
      </ul>{/* End of suggestions */}
      {error && <span id={`${id}-error`} className="error">{error}</span>}{/* What to fix */}
    </div> // End of the box
  ); // End of what appears
} // End of Combo
