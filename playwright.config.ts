import { defineConfig, devices } from "@playwright/test";

// SITE = a deployed site; without it, the local build.
const site = process.env.SITE;

export default defineConfig({
    testDir: "e2e",
    fullyParallel: true,
    workers: 4,
    retries: process.env.CI ? 1 : 0,
    reporter: "list",
    use: {
        baseURL: site ?? "http://localhost:4173",
    },
    projects: [
        { name: "desktop", use: devices["Desktop Chrome"] },
        { name: "phone", use: devices["Pixel 7"] },
    ],
    webServer: site
        ? undefined
        : { command: "npx next start -p 4173", url: "http://localhost:4173", timeout: 60_000 },
});
