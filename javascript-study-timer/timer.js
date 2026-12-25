import { dayKey, show } from "./clock.js"; // Small helpers that are tested on their own

const $ = (id) => document.getElementById(id); // Short way to find an element
const read = () => { try { return Number(localStorage.getItem(dayKey())) || 0; } catch { return 0; } }; // Today's total, or 0
const write = (n) => { try { localStorage.setItem(dayKey(), String(n)); } catch { /* Saving is optional */ } }; // Save today's total
const length = (mode) => { // Session length in milliseconds
  const box = $(mode); // The matching input
  return (box.checkValidity() ? box.valueAsNumber : Number(box.defaultValue)) * 60000; // Fall back to the default if the number is invalid
}; // End of length

let mode = "study"; // "study" or "rest"
let left = length(mode); // Time left when paused
let endsAt = 0; // Clock time when the session ends; 0 means paused
let ticker = 0; // The repeating timer's id

function draw() { // Update everything on screen
  const now = endsAt ? endsAt - Date.now() : left; // Use the real clock, because background tabs slow timers down
  $("clock").textContent = show(now); // Time left
  $("bar").value = Math.min(1, Math.max(0, 1 - now / length(mode))); // Progress from 0 to 1
  $("go").textContent = endsAt ? "Pause" : "Start"; // Button says what it will do
  $("count").textContent = String(read()); // Today's total
  document.title = `${show(now)} ${mode === "study" ? "Study" : "Rest"}`; // Time shows on the tab too
} // End of draw

function setMode(next) { // Switch between study and rest
  mode = next; // Remember it
  left = length(mode); // Full time for the new mode
  $("mode").textContent = mode === "study" ? "Study" : "Rest"; // Announce it
  document.querySelector(".face").classList.toggle("resting", mode === "rest"); // Change the colour
} // End of setMode

function pause() { // Stop the clock
  if (endsAt) left = Math.max(0, endsAt - Date.now()); // Keep what is left
  endsAt = 0; // Mark as paused
  clearInterval(ticker); // Stop ticking
} // End of pause

function tick() { // Runs four times a second
  if (Date.now() >= endsAt) { // Session over
    pause(); // Stop
    if (mode === "study") write(read() + 1); // Count finished study sessions only
    setMode(mode === "study" ? "rest" : "study"); // Switch to the other mode and wait for Start
  } // End of session over
  draw(); // Refresh the screen
} // End of tick

$("go").addEventListener("click", () => { // Start or pause
  if (endsAt) pause(); // It was running
  else { endsAt = Date.now() + left; ticker = setInterval(tick, 250); } // It was paused
  draw(); // Refresh the screen
}); // End of go
$("reset").addEventListener("click", () => { pause(); setMode("study"); draw(); }); // Back to a full study session
$("settings").addEventListener("input", () => { if (!endsAt) { left = length(mode); draw(); } }); // New lengths apply while paused
$("settings").addEventListener("submit", (e) => e.preventDefault()); // Enter must not reload the page
draw(); // First view
