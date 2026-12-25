"use client"; // This part runs in the browser because it reacts to typing
import Link from "next/link"; // Fast links between pages
import { useState } from "react"; // Remembers what is typed

type Item = { slug: string; word: string; short: string }; // The small version of an entry
export function TermList({ terms }: { terms: Item[] }) { // A list you can filter
  const [text, setText] = useState(""); // What is typed
  const found = terms.filter((t) => `${t.word} ${t.short}`.toLowerCase().includes(text.trim().toLowerCase())); // Matching entries
  return ( // What appears on screen
    <>{/* Groups the parts */}
      <div className="field"><label htmlFor="find">Find a term</label><input id="find" type="search" value={text} onChange={(e) => setText(e.target.value)} /></div>{/* Search box */}
      <p role="status">{found.length === 0 ? "No term matches. Try a shorter word." : `${found.length} terms`}</p>{/* Result count */}
      <div className="grid">{found.map((t) => <article className="card" key={t.slug}><h2 style={{ marginTop: 0 }}><Link href={`/terms/${t.slug}/`}>{t.word}</Link></h2><p>{t.short}</p></article>)}</div>{/* One card per term */}
    </> // End of the group
  ); // End of what appears
} // End of TermList
