
/*
 * Purpose:
 * Verify that the locator schema validator accepts
 * valid recommendations and rejects invalid ones.
 */

const {
    validateLocatorSchema
} = require("../src/locator-intelligence/validate-locator-schema");

// Test 1: Valid locator recommendation.
const validResponse = {
    locatorRecommendations: [
        {
            testCaseId: "TC-LOGIN-001",
            stepNumber: 1,
            targetDescription: "Username input field",
            recommendedLocator: 'page.getByTestId("username")',
            locatorStrategy: "TEST_ID",
            confidence: "HIGH",
            reason: "The element has a unique data-test attribute."
        }
    ]
};

if (!validateLocatorSchema(validResponse)) {
    throw new Error(
        "Valid locator recommendation was rejected: " +
        JSON.stringify(validateLocatorSchema.errors)
    );
}

console.log("Test 1 passed: Valid locator recommendation accepted.");

// Test 2: Invalid locator strategy.
const invalidResponse = {
    locatorRecommendations: [
        {
            testCaseId: "TC-LOGIN-001",
            stepNumber: 1,
            targetDescription: "Username input field",
            recommendedLocator: 'page.getByTestId("username")',
            locatorStrategy: "INVALID_STRATEGY",
            confidence: "HIGH",
            reason: "Testing invalid strategy."
        }
    ]
};

if (validateLocatorSchema(invalidResponse)) {
    throw new Error("Invalid locator strategy was incorrectly accepted.");
}

console.log("Test 2 passed: Invalid locator recommendation rejected.");

console.log("\nAll locator schema tests passed!");
