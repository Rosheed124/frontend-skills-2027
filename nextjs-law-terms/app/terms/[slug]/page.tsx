import type { Metadata } from "next"; // Type for page information
import Link from "next/link"; // Fast links between pages
import { notFound } from "next/navigation"; // Shows the "not found" page
import { find, terms } from "../../../lib/terms"; // The dictionary

type Props = { params: Promise<{ slug: string }> }; // Next.js gives us the last part of the web address
export const dynamicParams = false; // Only the terms we know exist
export const generateStaticParams = () => terms.map(({ slug }) => ({ slug })); // Build one page for each term
export async function generateMetadata({ params }: Props): Promise<Metadata> { // Each page gets its own title
  const term = find((await params).slug); // Look it up
  return { title: term?.word, description: term?.short }; // Used by search engines
} // End of generateMetadata

export default async function TermPage({ params }: Props) { // One term's page
  const term = find((await params).slug); // Look it up
  if (!term) notFound(); // Stop when it doesn't exist
  return ( // What appears on screen
    <article>{/* One complete entry */}
      <p><Link href="/">All terms</Link></p>{/* Back to the list */}
      <h1>{term.word}</h1>{/* The term */}
      <p className="lead">{term.short}</p>{/* Short meaning */}
      <p>{term.more}</p>{/* Longer meaning */}
      <h2>Related terms</h2>{/* Section title */}
      <ul>{term.see.map((s) => <li key={s}><Link href={`/terms/${s}/`}>{find(s)?.word}</Link></li>)}</ul>{/* Links to similar entries */}
    </article> // End of the entry
  ); // End of what appears
} // End of TermPage
