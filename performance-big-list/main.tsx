import { useDeferredValue, useMemo, useRef, useState } from "react"; // React tools
import { Field, Page, start } from "../ui"; // Shared design system
import { make, search, visible } from "./rows"; // Fast helpers

const ROW = 44; // Height of a row in pixels
const VIEW = 440; // Height of the scrolling box
const all = make(50000); // Fifty thousand made-up orders
const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }); // Made once, because making one is slow

function App() { // The whole page
  const [text, setText] = useState(""); // What is typed
  const wanted = useDeferredValue(text); // Lets typing stay smooth while the list catches up
  const [scroll, setScroll] = useState(0); // How far down the box is
  const box = useRef<HTMLDivElement>(null); // The scrolling box
  const { rows, ms } = useMemo(() => { const t = performance.now(); const found = search(all, wanted); return { rows: found, ms: performance.now() - t }; }, [wanted]); // Search only when the words change, and time it
  const { from, to } = visible(scroll, VIEW, ROW, rows.length); // The few rows to draw
  const type = (value: string) => { setText(value); setScroll(0); box.current?.scrollTo(0, 0); }; // New search starts at the top
  return ( // What appears on screen
    <Page title="50,000 rows, fast" lead="Search and scroll fifty thousand made-up orders. Only the rows you can see are drawn.">
      <Field label="Search by name or state" value={text} onChange={(e) => type(e.target.value)} placeholder="Try: amina lagos" />{/* Search box */}
      <p role="status">{rows.length.toLocaleString("en-NG")} orders found.</p>{/* Result count */}
      <p className="hint num">In your browser: search took {ms.toFixed(1)} ms, and {Math.max(0, to - from)} rows are drawn.</p>{/* Real measurement, not a fixed claim */}
      <div ref={box} className="card" role="region" tabIndex={0} aria-label="Orders" onScroll={(e) => setScroll(e.currentTarget.scrollTop)} style={{ height: VIEW, overflow: "auto", padding: 0 }}>{/* The scrolling box; arrow keys work too */}
        <div role="list" style={{ height: rows.length * ROW, position: "relative" }}>{/* Full height keeps the scrollbar honest */}
          {rows.slice(from, to).map((r, i) => ( // Draw only the visible slice
            <div role="listitem" aria-setsize={rows.length} aria-posinset={from + i + 1} key={r.id} style={{ position: "absolute", insetInline: 0, height: ROW, transform: `translateY(${(from + i) * ROW}px)`, display: "grid", gridTemplateColumns: "2fr 1fr 1fr", alignItems: "center", paddingInline: "1rem", borderBottom: "1px solid var(--line)" }}>{/* Placed by its number */}
              <span>{r.name}</span><span>{r.state}</span><span className="num">{naira.format(r.amount)}</span>{/* The three columns */}
            </div> // End of the row
          ))}{/* End of the slice */}
        </div>{/* End of the full height */}
      </div>{/* End of the box */}
    </Page> // End of the frame
  ); // End of what appears
} // End of App

start(<App />); // Put it on the page
