
/*
 * Purpose:
 * Test the Sauce Demo application using Playwright.
 * Link AI-generated login test cases to browser execution.
 * Also cover product visibility and shopping cart functionality.
 */

const { test, expect } = require("@playwright/test");

// Reusable helper to log in with valid credentials.
async function login(page) {
    await page.goto("https://www.saucedemo.com/");

    await page.locator('[data-test="username"]').fill("standard_user");
    await page.locator('[data-test="password"]').fill("secret_sauce");
    await page.locator('[data-test="login-button"]').click();
}

// Helper to associate a Playwright test with its QA Forge test-case ID.
function linkTestCase(testCaseId) {
    test.info().annotations.push({
        type: "qa-forge-test-case-id",
        description: testCaseId
    });
}

// Test 1: TC-LOGIN-001 — Successful login.
test("User should log in successfully", async ({ page }) => {
    linkTestCase("TC-LOGIN-001");

    await login(page);

    await expect(page).toHaveURL(/inventory.html/);

    await expect(
        page.locator('[data-test="inventory-container"]')
    ).toBeVisible();
});

// Test 2: TC-LOGIN-002 — Valid username with incorrect password.
test("Application should reject an incorrect password", async ({ page }) => {
    linkTestCase("TC-LOGIN-002");

    await page.goto("https://www.saucedemo.com/");

    await page.locator('[data-test="username"]').fill("standard_user");
    await page.locator('[data-test="password"]').fill("wrong_password");
    await page.locator('[data-test="login-button"]').click();

    await expect(
        page.locator('[data-test="error"]')
    ).toBeVisible();

    await expect(
        page.locator('[data-test="error"]')
    ).toContainText("Username and password do not match");
});

// Test 3: TC-LOGIN-003 — Unknown username.
test("Application should reject an unknown username", async ({ page }) => {
    linkTestCase("TC-LOGIN-003");

    await page.goto("https://www.saucedemo.com/");

    await page.locator('[data-test="username"]').fill("unknown_user");
    await page.locator('[data-test="password"]').fill("secret_sauce");
    await page.locator('[data-test="login-button"]').click();

    await expect(
        page.locator('[data-test="error"]')
    ).toBeVisible();

    await expect(
        page.locator('[data-test="error"]')
    ).toContainText("Username and password do not match");
});

// Test 4: Products should be displayed after login.
test("Products should be visible after successful login", async ({ page }) => {
    await login(page);

    await expect(
        page.locator('[data-test="inventory-item"]')
    ).toHaveCount(6);
});

// Test 5: User should be able to add a product to cart.
test("User should be able to add a product to cart", async ({ page }) => {
    await login(page);

    await page.locator(
        '[data-test="add-to-cart-sauce-labs-backpack"]'
    ).click();

    await expect(
        page.locator('[data-test="shopping-cart-badge"]')
    ).toHaveText("1");
});
