import { terms } from "../lib/terms"; // The dictionary
import { TermList } from "./term-list"; // The interactive list

export default function Home() { // The first page, built ahead of time on the server
  return ( // What appears on screen
    <>{/* Groups the parts */}
      <h1>Law terms in plain English</h1>{/* Page title */}
      <p className="lead">Short, simple meanings of common legal words.</p>{/* What it is */}
      <TermList terms={terms.map(({ slug, word, short }) => ({ slug, word, short })).sort((a, b) => a.word.localeCompare(b.word))} />{/* Send the browser only what the list needs */}
    </> // End of the group
  ); // End of what appears
} // End of Home
