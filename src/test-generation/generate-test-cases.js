
/*
 * Purpose:
 * Generate structured test cases for an approved requirement.
 * Retrieve the current requirement version and its evaluation,
 * validate the AI response, and save generated test cases in JSON.
 */

require("dotenv").config();

const OpenAI = require("openai");
const fs = require("node:fs");
const path = require("node:path");

const {
    loadRequirements,
    saveRequirements
} = require("../requirements/requirement-store");

const {
    validateTestCasesSchema
} = require("./validate-test-case-schema");

const testCasesSchema = require("./test-cases.schema.json");
const client = new OpenAI();

// Load the test-generation instructions.
const guidelinesPath = path.join(
    __dirname,
    "test-generation-guidelines.md"
);

const guidelines = fs.readFileSync(guidelinesPath, "utf8");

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

async function generateTestCases(requirementId) {

    // Validate requirement ID.
    if (typeof requirementId !== "string" || !requirementId.trim()) {
        throw new Error("Requirement ID cannot be empty");
    }

    // Load saved requirements.
    const requirements = loadRequirements();

    // Find the requested requirement.
    const requirementRecord = requirements.find(
        record => record.requirementId === requirementId
    );

    if (!requirementRecord) {
        throw new Error("Requirement not found");
    }

    // Find the current requirement version.
    const currentVersion = requirementRecord.versions.find(
        version => version.version === requirementRecord.currentVersion
    );

    if (!currentVersion) {
        throw new Error("Current requirement version not found");
    }

    // Ensure the current version is approved.
    if (
        currentVersion.workflowStatus !== "APPROVED" ||
        !currentVersion.approval ||
        currentVersion.approval.approved !== true
    ) {
        throw new Error(
            "Requirement must be approved before generating test cases"
        );
    }

    // Generate test cases using AI.
    const response = await client.responses.create({
        model: "gpt-5.2",

        instructions: `
            You are an experienced software QA engineer.

            Follow these test-generation guidelines:

            ${guidelines}

            Return a JSON object with this structure:
            {
                "testCases": []
            }

            Every testCases array element must follow the
            approved test-case schema.

            Do not invent missing business rules.
        `,

        input: `
            Original requirement:
            ${currentVersion.requirement}

            Requirement evaluation:
            ${JSON.stringify(currentVersion.evaluation || {})}
        `,

        text: {
            format: {
                type: "json_schema",
                name: "generated_test_cases",
                strict: true,
                schema: createOpenAISchema(testCasesSchema)
            }
        }
    });

    // Ensure the AI returned a complete response.
    if (response.status !== "completed" || !response.output_text) {
        throw new Error(
            "AI did not return a complete test-case response"
        );
    }

    const result = JSON.parse(response.output_text);

    if (!result || !Array.isArray(result.testCases)) {
        throw new Error("AI response must contain a testCases array");
    }

    // Validate the complete AI response using Ajv.
    if (!validateTestCasesSchema(result)) {
        throw new Error(
            "Invalid generated test cases: " +
            JSON.stringify(validateTestCasesSchema.errors)
        );
    }

    // Save generated test cases against the current version.
    currentVersion.testCases = result.testCases;

    saveRequirements(requirements);

    return result.testCases;
}

module.exports = { generateTestCases };
