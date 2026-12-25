import { defineConfig, devices } from "@playwright/test"; // Browser test tools
export default defineConfig({ // Settings
  testDir: "tests/e2e", // Where browser tests live
  fullyParallel: true, // Run tests side by side
  use: { baseURL: "http://localhost:4173", launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {} }, // The built site
  projects: [ // Two screen sizes
    { name: "desktop", use: { ...devices["Desktop Chrome"] } }, // Laptop
    { name: "phone", use: { ...devices["Pixel 7"] } }, // Phone
  ], // End of sizes
  webServer: { command: "npm run preview", url: "http://localhost:4173/index.html", reuseExistingServer: true }, // Start the built site first
}); // End of settings
