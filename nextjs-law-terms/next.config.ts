import type { NextConfig } from "next"; // Type that checks the settings
import { join } from "node:path"; // Joins folder names safely
const base = process.env.SITE_BASE ?? ""; // Folder the whole site lives in, for example /frontend-skills-2027
const config: NextConfig = { // The settings
  output: "export", // Build plain files that any host can serve
  basePath: `${base}/nextjs-law-terms`, // This project's own folder
  trailingSlash: true, // Make each page a folder with index.html inside
  turbopack: { root: join(import.meta.dirname, "..") }, // Let it use the shared styles in the ui folder next door
}; // End of settings
export default config; // Give them to Next.js
