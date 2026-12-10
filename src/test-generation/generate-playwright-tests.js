/*
 * Purpose:
 * Generate Playwright automation scripts using AI.
 * Combines approved test cases, locator recommendations,
 * and generated test data.
 */

require("dotenv").config();

const OpenAI = require("openai");
const fs = require("node:fs");
const path = require("node:path");

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Load approved requirements
const { loadRequirements } = require("../requirements/requirement-store");
const { loadApplications } = require("../applications/application-store");

// Paths to AI-generated outputs
const locatorDataPath = path.join(
    __dirname,
    "../locator-intelligence/locator-recommendations.json"
);

const testDataPath = path.join(
    __dirname,
    "../test-data/generated-test-data.json"
);

// Read and parse a JSON file
function readJsonFile(filePath) {
    if (!fs.existsSync(filePath)) {
        throw new Error(`File not found: ${filePath}`);
    }

    return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

// Retrieve test cases from the current approved requirement version
function getApprovedRequirement(requirementId) {
    const requirements = loadRequirements();

    const requirementRecord = requirements.find(
        item => item.requirementId === requirementId
    );

    if (!requirementRecord) {
        throw new Error(`Requirement not found: ${requirementId}`);
    }

    const currentVersion = requirementRecord.versions.find(
        item => item.version === requirementRecord.currentVersion
    );

    if (!currentVersion) {
        throw new Error("Current requirement version not found");
    }

    if (currentVersion.workflowStatus !== "APPROVED") {
        throw new Error("Requirement must be approved before script generation");
    }

    if (!Array.isArray(currentVersion.testCases) ||
        currentVersion.testCases.length === 0) {
        throw new Error("No test cases found for the approved requirement");
    }

    return {
        requirementId: requirementRecord.requirementId,
        requirementVersion: currentVersion.version,
        requirement: currentVersion.requirement,
        testCases: currentVersion.testCases
    };
}

// Load locator recommendations and generated test data
function getAutomationInputs(requirementId, applicationId) {
    const locatorRecords = readJsonFile(locatorDataPath);
    const testDataRecords = readJsonFile(testDataPath);

    const approvedRequirement = getApprovedRequirement(requirementId);

    const locatorRecord = locatorRecords.find(
        item =>
            item.requirementId === requirementId &&
            item.applicationId === applicationId
    );

    if (!locatorRecord) {
        throw new Error("Locator recommendations not found");
    }

    const testDataRecord = testDataRecords.find(
        item =>
            item.requirementId === requirementId &&
            item.requirementVersion === approvedRequirement.requirementVersion
    );

    if (!testDataRecord) {
        throw new Error("Generated test data not found for the approved requirement version");
    }

    const applications = loadApplications();

    const application = applications.find(
        item => item.applicationId === applicationId
    );

    if (!application) {
        throw new Error("Application not found");
    }
    return {
        locatorRecommendations: locatorRecord.locatorRecommendations,
        testData: testDataRecord.testData,
        baseUrl: application.baseUrl
    };
}


// Generate Playwright scripts using AI
async function generatePlaywrightTests(requirementId, applicationId) {
    const requirement = getApprovedRequirement(requirementId);

    const automationInputs = getAutomationInputs(
        requirementId,
        applicationId
    );

    const response = await client.responses.create({
        model: "gpt-5.2",

        instructions: `
You are an experienced Playwright automation engineer.

Generate executable Playwright JavaScript tests for the supplied
approved test cases.

Rules:
1. Generate exactly one Playwright test for each supplied test case.
2. Use the supplied application URL.
3. Use only the supplied locator recommendations for form actions.
4. Do not invent or modify locators.
5. Use process.env.TEST_USERNAME and process.env.TEST_PASSWORD
   for valid credentials. Never use actual credential values.
6. Use supplied synthetic test data for invalid inputs.
7. Match test data to the correct testCaseId and field.
8. Import test and expect from @playwright/test.
9. Use async test functions and await every browser action.
10. Navigate to the application URL before interacting with the page.
11. For successful login, verify the authenticated state using
    the supplied expected result and verified assertion information.
11. For successful login, verify the URL ends with
    /inventory.html using /\/inventory\.html$/ and verify
    the inventory container is visible.
13. The verified error locator is:
    page.locator('[data-test="error"]')
14. Do not hardcode credentials or invent application behavior.
15. Generate clean, readable JavaScript code.
16. Return each complete test as a standalone Playwright test
    script. Do not include Markdown fences.

Return only JSON matching the supplied schema.
        `,

        input: JSON.stringify({
            applicationUrl: automationInputs.baseUrl,
            approvedRequirement: requirement.requirement,
            testCases: requirement.testCases,
            locatorRecommendations:
                automationInputs.locatorRecommendations,
            generatedTestData: automationInputs.testData,
            verifiedAssertions: {
                successfulLogin: [
                    "page URL matches /inventory.html/",
                    "page.locator('[data-test=\"inventory-container\"]') is visible"
                ],
                failedLogin: [
                    "page.locator('[data-test=\"error\"]') is visible"
                ]
            }
        }, null, 2),

        text: {
            format: {
                type: "json_schema",
                name: "playwright_test_scripts",
                strict: true,
                schema: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                        testScripts: {
                            type: "array",
                            items: {
                                type: "object",
                                additionalProperties: false,
                                properties: {
                                    testCaseId: { type: "string" },
                                    title: { type: "string" },
                                    script: { type: "string" }
                                },
                                required: [
                                    "testCaseId",
                                    "title",
                                    "script"
                                ]
                            }
                        }
                    },
                    required: ["testScripts"]
                }
            }
        }
    });

    const generatedScripts = JSON.parse(response.output_text);

    if (generatedScripts.testScripts.length !== requirement.testCases.length) {
        throw new Error("AI did not generate one script per test case");
    }

    return generatedScripts;
}

// Save generated scripts for human review
function saveGeneratedScripts(requirementId, applicationId, scripts) {
    const outputPath = path.join(
        __dirname,
        "generated-playwright-tests.json"
    );

    const output = {
        requirementId,
        applicationId,
        generatedAt: new Date().toISOString(),
        reviewStatus: "PENDING_REVIEW",
        testScripts: scripts.testScripts
    };

    fs.writeFileSync(
        outputPath,
        JSON.stringify(output, null, 2),
        "utf8"
    );

    return output;
}

// Run script generation from the command line
if (require.main === module) {
    const requirementId = process.argv[2];
    const applicationId = process.argv[3];

    if (!requirementId || !applicationId) {
        console.error(
            "Usage: node generate-playwright-tests.js <requirementId> <applicationId>"
        );
        process.exitCode = 1;
    } else {
        generatePlaywrightTests(requirementId, applicationId)
            .then(scripts => {
                const savedOutput = saveGeneratedScripts(
                    requirementId,
                    applicationId,
                    scripts
                );

                console.log("Playwright scripts generated successfully.");
                console.log("Review status:", savedOutput.reviewStatus);
                console.log("Scripts generated:", savedOutput.testScripts.length);
                console.log("Saved to: src/test-generation/generated-playwright-tests.json");
            })
            .catch(error => {
                console.error("Script generation failed:", error.message);
                process.exitCode = 1;
            });
    }
}

module.exports = {
    getApprovedRequirement,
    getAutomationInputs,
    generatePlaywrightTests,
    saveGeneratedScripts
};