
/*
 * Purpose:
 * Central Playwright configuration for QA Forge browser tests.
 * Configure Chromium, execution settings, and test reporting.
 */
require("dotenv").config();
const { defineConfig } = require("@playwright/test");


module.exports = defineConfig({
    // Location of browser automation tests.
    testDir: "./tests/browser",

    // Run tests sequentially for now.
    fullyParallel: false,
    workers: 1,

    // Where Playwright stores test artifacts.
    outputDir: "test-results",

    // Configure test reporting.
    reporter: [
        ["list"],
        ["html", {
            outputFolder: "playwright-report",
            open: "never"
        }]
    ],

    use: {
        // Use Chromium for browser automation.
        browserName: "chromium",

        testIdAttribute: "data-test",

        // Capture screenshots when a test fails.
        screenshot: "only-on-failure",

        // Retain trace information when a test fails.
        trace: "retain-on-failure",

        // Slow down browser actions so we can observe them.
        launchOptions: {
            slowMo: 500
        }
    }
});
