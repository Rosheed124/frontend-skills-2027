import { cpSync, existsSync } from "node:fs"; // Tools for copying folders and checking they exist
const from = "nextjs-law-terms/out"; // Where Next.js puts its finished static pages
const to = "dist/nextjs-law-terms"; // Where the website expects to find them
if (!existsSync(from)) throw new Error("Build the Next.js project first."); // Stop with a clear message if that build is missing
cpSync(from, to, { recursive: true }); // Copy every page and file across
console.log(`Copied ${from} to ${to}`); // Say what happened
