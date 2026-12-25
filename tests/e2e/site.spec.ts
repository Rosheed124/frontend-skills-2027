import AxeBuilder from "@axe-core/playwright"; // Finds accessibility problems
import { expect, test, type Page } from "@playwright/test"; // Browser test tools
import { projects } from "../../ui/projects"; // Every project's address

const weather = { current: { temperature_2m: 31 }, daily: { time: ["2026-12-25"], temperature_2m_max: [34], temperature_2m_min: [21], precipitation_probability_max: [3] } }; // A pretend forecast
const fakeWeather = (page: Page, broken = () => false) => page.route("**/api.open-meteo.com/**", (r) => (broken() ? r.fulfill({ status: 500 }) : r.fulfill({ json: weather }))); // Tests must not depend on the internet

for (const path of ["", ...projects.map((p) => `${p.slug}/`), "nextjs-law-terms/terms/precedent/"]) { // Every page
  for (const colorScheme of ["light", "dark"] as const) { // Both colour modes
    test(`${path || "home"} works in ${colorScheme} mode`, async ({ page }) => { // Basic health check
      const errors: string[] = []; // Problems the page reports
      page.on("pageerror", (e) => errors.push(e.message)); // Collect them
      await page.emulateMedia({ colorScheme }); // Set the mode
      await fakeWeather(page); // Pretend forecast
      await page.goto(`/${path}index.html`); // Open the page
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible(); // It has a title
      expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]); // No accessibility problems found
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); // Nothing hangs off the side
      expect(errors).toEqual([]); // No errors
    }); // End of test
  } // End of modes
} // End of pages

test("every project opens from home and links back", async ({ page }) => { // Navigation
  await fakeWeather(page); // Pretend forecast
  for (const p of projects) { // Each project
    await page.goto("/index.html"); // Start at home
    await page.getByRole("link", { name: p.title, exact: true }).click(); // Open it
    await page.getByRole("link", { name: "All ten projects" }).click(); // Come back
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Ten frontend projects/); // Home again
  } // End of projects
}); // End of test

test("Ajo planner saves the circle", async ({ page }) => { // React project
  await page.goto("/react-ajo-planner/index.html"); // Open it
  for (const n of ["Ada", "Bola"]) { await page.getByLabel("Member's name").fill(n); await page.keyboard.press("Enter"); } // Add two people
  await expect(page.getByText("Ada collects ₦20,000 this round.")).toBeVisible(); // Two times 10,000
  await page.reload(); // Close and reopen
  for (const box of await page.getByRole("checkbox").all()) await box.check(); // Everyone pays
  await page.getByRole("button", { name: "Give out the pot" }).click(); // Finish the round
  await expect(page.getByText("Bola collects ₦20,000 this round.")).toBeVisible(); // Next person
}); // End of test

test("study timer counts down and finishes", async ({ page }) => { // JavaScript project
  await page.clock.install(); // Control time, so the test is quick
  await page.goto("/javascript-study-timer/index.html"); // Open it
  await page.getByRole("button", { name: "Start" }).click(); // Begin
  await page.clock.runFor(60000); // One minute passes
  await expect(page.getByRole("timer")).toHaveText("24:00"); // One minute less
  await page.clock.fastForward(24 * 60000); // The rest passes at once, like a sleeping tab
  await expect(page.locator("#mode")).toHaveText("Rest"); // Time to rest
  await expect(page.locator("#count")).toHaveText("1"); // One session counted
}); // End of test

test("weather recovers after an error", async ({ page }) => { // API project
  let broken = true; // The service starts broken
  await fakeWeather(page, () => broken); // Pretend forecast
  await page.goto("/api-city-weather/index.html"); // Open it
  await expect(page.getByText(/Couldn't load/)).toBeVisible(); // Says so after its retries
  broken = false; // The service comes back
  await page.getByRole("button", { name: "Try again" }).click(); // Try again
  await expect(page.getByRole("heading", { name: "Ibadan now: 31°C" })).toBeVisible(); // It works
}); // End of test

test("job tracker blocks repeats and saves", async ({ page }) => { // Testing project
  await page.goto("/testing-job-tracker/index.html"); // Open it
  const add = async () => { await page.getByLabel("Company", { exact: true }).fill("Acme"); await page.getByLabel("Role", { exact: true }).fill("Intern"); await page.getByRole("button", { name: "Add application" }).click(); }; // Fill and send
  await add(); await add(); // The same one twice
  await expect(page.getByText("You already added this application.")).toBeVisible(); // Second one refused
  await page.getByLabel("Status for Intern at Acme").selectOption("Interview"); // Good news
  await page.reload(); // Close and reopen
  await expect(page.getByLabel("Status for Intern at Acme")).toHaveValue("Interview"); // Still there
}); // End of test

test("big list draws only a few rows", async ({ page }) => { // Performance project
  await page.goto("/performance-big-list/index.html"); // Open it
  const list = page.getByRole("region", { name: "Orders" }); // The scrolling box
  await list.evaluate((e) => e.scrollTo(0, e.scrollHeight)); // Jump to the end
  await expect(page.locator('[aria-posinset="50000"]')).toBeVisible(); // Last row is there
  expect(await page.getByRole("listitem").count()).toBeLessThan(40); // Few rows exist
  await page.getByLabel("Search by name or state").fill("amina lagos"); // Search from the bottom
  await expect(page.locator('[aria-posinset="1"]')).toContainText("Amina"); // Starts at the top again
}); // End of test

test("room can be booked with a keyboard only", async ({ page }) => { // Accessibility project
  await page.goto("/accessibility-booking/index.html"); // Open it
  await page.getByRole("button", { name: "Check booking" }).press("Enter"); // Send it empty
  await expect(page.getByLabel("Your name")).toBeFocused(); // Taken to the first problem
  await page.keyboard.type("Ada"); // Name
  await page.keyboard.press("Tab"); // Next input
  await page.keyboard.type("quiet"); // Search rooms
  await page.keyboard.press("ArrowDown"); // Highlight the match
  await page.keyboard.press("Enter"); // Choose it
  await expect(page.getByRole("combobox")).toHaveValue("Quiet room"); // Chosen
  await page.getByLabel("Date").fill("2099-01-05"); // Date
  await page.getByRole("button", { name: "Check booking" }).press("Enter"); // Send
  await expect(page.getByRole("dialog", { name: "Is this right?" })).toContainText("Ada, Quiet room, 2099-01-05"); // Confirmation
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]); // The open window is accessible too
  await page.keyboard.press("Escape"); // Close it
  await expect(page.getByRole("button", { name: "Check booking" })).toBeFocused(); // Focus returns
}); // End of test
