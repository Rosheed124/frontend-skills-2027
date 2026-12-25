import { defineConfig } from "vitest/config"; // Lets one file set up both Vite and the unit tests
import react from "@vitejs/plugin-react"; // Teaches Vite to read React files
import { resolve } from "node:path"; // Builds full file paths safely

const pages = [ // Every project that Vite builds; the Next.js one builds itself
  "react-ajo-planner", // Skill 1
  "typescript-cgpa-planner", // Skill 2
  "javascript-study-timer", // Skill 3
  "api-city-weather", // Skill 4
  "design-system", // Skill 6
  "testing-job-tracker", // Skill 7
  "performance-big-list", // Skill 8
  "accessibility-booking", // Skill 9
  "ai-meaning-search", // Skill 10
]; // End of the list

export default defineConfig({ // The settings themselves
  base: "./", // Use relative links so the site works in any folder, including GitHub Pages
  plugins: [react()], // Turn React support on
  resolve: { alias: { "onnxruntime-web/webgpu": "onnxruntime-web/wasm" } }, // Use the AI engine's smaller version: 14 MB instead of 27 MB
  build: { // Settings for the finished website
    rollupOptions: { // Tell the bundler where to start
      input: { // One entry for each web page
        home: resolve(import.meta.dirname, "index.html"), // The list of projects
        ...Object.fromEntries(pages.map((p) => [p, resolve(import.meta.dirname, p, "index.html")])), // One entry per project
      }, // End of entries
    }, // End of bundler settings
  }, // End of build settings
  test: { include: ["tests/unit/**/*.test.ts"] }, // Unit tests live here; browser tests run separately
}); // End of settings
