import { start } from "../ui"; // Puts the page on screen
import { projects } from "../ui/projects"; // The ten projects

start( // Draw the home page
  <main>{/* Main content */}
    <h1>Ten frontend projects, one for each skill</h1>{/* Page title */}
    <p className="lead">By Rosheed Fagbenro, a frontend developer in Ibadan, Nigeria. Each one is small, works, and shows one skill. Built with Claude Code, an AI coding tool.</p>{/* Who made it, and how */}
    <div className="grid">{projects.map((p) => ( // One card for each project
      <article className="card" key={p.slug}>{/* The card */}
        <p className="hint" style={{ margin: 0 }}>{p.skill}</p>{/* The skill it shows */}
        <h2 style={{ marginTop: "0.25rem" }}><a href={`./${p.slug}/index.html`}>{p.title}</a></h2>{/* Link to the project */}
        <p style={{ marginBottom: 0 }}>{p.about}</p>{/* What it does */}
      </article> // End of the card
    ))}</div>{/* End of cards */}
    <p><a href="https://github.com/Rosheed124/frontend-skills-2027">Read the code on GitHub</a></p>{/* Link to the code */}
  </main>, // End of main content
); // End of start
