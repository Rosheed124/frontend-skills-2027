import type { Metadata } from "next"; // Type for page information
import type { ReactNode } from "react"; // Type for anything React can draw
import "../../ui/tokens.css"; // The same design tokens as the other projects

export const metadata: Metadata = { title: { default: "Law terms in plain English", template: "%s | Law terms in plain English" }, description: "Short, simple meanings of common legal words." }; // Title and text for search engines

export default function Layout({ children }: { children: ReactNode }) { // The frame around every page
  return ( // What every page shares
    <html lang="en-NG">{/* Nigerian English */}
      <body>{/* What people see */}
        <nav className="top" aria-label="Site"><a href={`${process.env.SITE_BASE ?? ""}/index.html`}>All ten projects</a></nav>{/* A normal link, because home is outside Next.js */}
        <main>{children}</main>{/* The current page */}
        <footer className="top"><p className="hint">General meanings for learning, not legal advice.</p></footer>{/* Honest limit */}
      </body>{/* End of what people see */}
    </html> // End of the page
  ); // End of the frame
} // End of Layout
