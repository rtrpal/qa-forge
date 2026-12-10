
/*
 * Purpose:
 * Generate AI-powered Playwright locator recommendations.
 *
 * 1. Load an approved requirement and its test cases.
 * 2. Load the discovered UI inventory for an application.
 * 3. Ask AI to match test steps with discovered elements.
 * 4. Validate the AI response against the locator schema.
 * 5. Save the recommendations for later script generation.
 */

require("dotenv").config();

const OpenAI = require("openai");
const fs = require("node:fs");
const path = require("node:path");

const {
    loadRequirements
} = require("../requirements/requirement-store");

const {
    loadUIInventory
} = require("../applications/ui-inventory-store");

const {
    validateLocatorSchema
} = require("./validate-locator-schema");

const locatorSchema = require("./locator.schema.json");

const client = new OpenAI();

const recommendationsPath = path.join(
    __dirname,
    "locator-recommendations.json"
);

// Convert the schema into the format supported by OpenAI.
function createOpenAISchema(schema) {
    const apiSchema = structuredClone(schema);

    function removeUnsupportedKeywords(currentSchema) {
        if (typeof currentSchema !== "object" || currentSchema === null) {
            return;
        }

        delete currentSchema.minLength;
        delete currentSchema.minItems;
        delete currentSchema.pattern;
        delete currentSchema.$schema;

        if (currentSchema.properties) {
            Object.values(currentSchema.properties).forEach(
                removeUnsupportedKeywords
            );
        }

        if (currentSchema.items) {
            removeUnsupportedKeywords(currentSchema.items);
        }
    }

    removeUnsupportedKeywords(apiSchema);

    return apiSchema;
}

// Save recommendations without duplicating older results.
function saveRecommendations(newRecord) {
    let existingRecords = [];

    if (fs.existsSync(recommendationsPath)) {
        existingRecords = JSON.parse(
            fs.readFileSync(recommendationsPath, "utf8")
        );
    }

    if (!Array.isArray(existingRecords)) {
        throw new Error("Locator recommendations must be stored as an array");
    }

    const updatedRecords = existingRecords.filter(
        record => !(
            record.requirementId === newRecord.requirementId &&
            record.applicationId === newRecord.applicationId
        )
    );

    updatedRecords.push(newRecord);

    fs.writeFileSync(
        recommendationsPath,
        JSON.stringify(updatedRecords, null, 2),
        "utf8"
    );
}

async function recommendLocators(requirementId, applicationId) {

    // Validate input.
    if (typeof requirementId !== "string" || !requirementId.trim()) {
        throw new Error("Requirement ID cannot be empty");
    }

    if (typeof applicationId !== "string" || !applicationId.trim()) {
        throw new Error("Application ID cannot be empty");
    }

    // Load requirements and find the requested requirement.
    const requirements = loadRequirements();

    const requirementRecord = requirements.find(
        record => record.requirementId === requirementId
    );

    if (!requirementRecord) {
        throw new Error("Requirement not found");
    }

    // Retrieve the current requirement version.
    const currentVersion = requirementRecord.versions.find(
        version => version.version === requirementRecord.currentVersion
    );

    if (!currentVersion) {
        throw new Error("Current requirement version not found");
    }

    // Only approved requirements with test cases can proceed.
    if (
        currentVersion.workflowStatus !== "APPROVED" ||
        !currentVersion.approval ||
        currentVersion.approval.approved !== true
    ) {
        throw new Error("Requirement must be approved");
    }

    if (
        !Array.isArray(currentVersion.testCases) ||
        currentVersion.testCases.length === 0
    ) {
        throw new Error("No generated test cases found");
    }

    // Load the discovered UI inventory.
    const inventory = loadUIInventory();

    const applicationInventory = inventory.find(
        item => item.applicationId === applicationId
    );

    if (!applicationInventory) {
        throw new Error(
            `UI inventory not found for application: ${applicationId}`
        );
    }

    // Ask AI to match test steps with discovered UI elements.
    const response = await client.responses.create({
        model: "gpt-5.2",

        instructions: `
            You are an experienced Playwright automation engineer.

            Your task is to recommend locators by matching
            natural-language test steps with the supplied UI inventory.

            Rules:
            1. Use only elements present in the supplied UI inventory.
            2. Never invent element attributes or selectors.
            3. The UI inventory field "dataTest" represents the
               actual HTML attribute "data-test".

               When dataTest is available, use the Playwright
               expression page.getByTestId("value").

               Do not generate data-testid CSS selectors.
               Never change or invent an HTML attribute name.
            4. Return one recommendation for every test step.
            5. Use the exact testCaseId and one-based stepNumber.
            6. If a step does not target a UI element, or no reliable
               match exists, use locatorStrategy "UNRESOLVED"
               and recommendedLocator "".
            7. Explain your choice in the reason field.
            8. Do not invent missing application behavior.

            Return only the JSON structure required by the schema.
        `,

        input: `
            Approved requirement:
            ${currentVersion.requirement}

            Test cases:
            ${JSON.stringify(currentVersion.testCases, null, 2)}

            Application UI inventory:
            ${JSON.stringify(applicationInventory, null, 2)}
        `,

        text: {
            format: {
                type: "json_schema",
                name: "locator_recommendations",
                strict: true,
                schema: createOpenAISchema(locatorSchema)
            }
        }
    });

    // Ensure AI returned a complete response.
    if (response.status !== "completed" || !response.output_text) {
        throw new Error(
            "AI did not return a complete locator recommendation response"
        );
    }

    const result = JSON.parse(response.output_text);

    // Validate the AI response.
    if (!validateLocatorSchema(result)) {
        throw new Error(
            "Invalid locator recommendations: " +
            JSON.stringify(validateLocatorSchema.errors)
        );
    }

    // Save the generated recommendations.
    const recommendationRecord = {
        requirementId,
        applicationId,
        generatedAt: new Date().toISOString(),
        locatorRecommendations: result.locatorRecommendations
    };

    saveRecommendations(recommendationRecord);

    return recommendationRecord;
}

module.exports = {
    recommendLocators
};

// Allow this module to run directly from the terminal.
if (require.main === module) {
    const requirementId = process.argv[2];
    const applicationId = process.argv[3];

    recommendLocators(requirementId, applicationId)
        .then(result => {
            console.log(JSON.stringify(result, null, 2));
        })
        .catch(error => {
            console.error("Locator recommendation failed:", error.message);
            process.exitCode = 1;
        });
}