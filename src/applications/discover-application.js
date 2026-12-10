
/*
 * Purpose:
 * Open a configured website using Playwright.
 * Discover visible interactive elements and collect their
 * attributes for AI-powered locator analysis.
 * Save the discovered UI inventory for future reuse.
 */

const { chromium } = require("@playwright/test");
const { loadApplications } = require("./application-store");
const {
    loadUIInventory,
    saveUIInventory
} = require("./ui-inventory-store");

async function discoverApplication(applicationId) {
    const applications = loadApplications();

    const application = applications.find(
        app => app.applicationId === applicationId
    );

    if (!application) {
        throw new Error(`Application not found: ${applicationId}`);
    }

    const browser = await chromium.launch({
        headless: true
    });

    try {
        const page = await browser.newPage();

        console.log(`Discovering application: ${application.name}`);

        await page.goto(application.baseUrl, {
            waitUntil: "domcontentloaded"
        });

        const pageTitle = await page.title();

        const elements = await page.locator(
            "input, button, a, select, textarea, [role='button'], [role='link']"
        ).evaluateAll(pageElements => {
            return pageElements
                .filter(element => element.getClientRects().length > 0)
                .map(element => ({
                    tagName: element.tagName.toLowerCase(),
                    type: element.getAttribute("type"),
                    id: element.id || null,
                    name: element.getAttribute("name"),
                    placeholder: element.getAttribute("placeholder"),
                    ariaLabel: element.getAttribute("aria-label"),
                    labels: element.labels
                        ? Array.from(element.labels).map(label =>
                            label.innerText.trim()
                        )
                        : [],
                    dataTest: element.getAttribute("data-test"),
                    role: element.getAttribute("role"),
                    text: element.innerText.trim() || null,
                    href: element.getAttribute("href")
                }));
        });

        const discoveryResult = {
            applicationId: application.applicationId,
            applicationName: application.name,
            pageUrl: page.url(),
            pageTitle,
            discoveredAt: new Date().toISOString(),
            discoveredElementCount: elements.length,
            elements
        };

        // Load existing inventory.
        const existingInventory = loadUIInventory();

        // Remove the previous record for this application and page.
        const updatedInventory = existingInventory.filter(
            item => !(
                item.applicationId === application.applicationId &&
                item.pageUrl === discoveryResult.pageUrl
            )
        );

        // Save the latest discovery result.
        updatedInventory.push(discoveryResult);
        saveUIInventory(updatedInventory);

        console.log("\nWebsite discovery completed.");
        console.log(`Page title: ${pageTitle}`);
        console.log(`Elements discovered: ${elements.length}`);
        console.log("UI inventory saved successfully.");

        return discoveryResult;

    } finally {
        await browser.close();
    }
}

module.exports = {
    discoverApplication
};
