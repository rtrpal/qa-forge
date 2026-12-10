
/*
 * Purpose:
 * Generate synthetic test data using AI for approved test cases.
 * Validate the AI response and save generated data for reuse.
 */

require("dotenv").config();

const OpenAI = require("openai");
const fs = require("node:fs");
const path = require("node:path");

const {
    loadRequirements
} = require("../requirements/requirement-store");

const {
    validateTestDataSchema
} = require("./validate-test-data-schema");

const testDataSchema = require("./test-data.schema.json");

const client = new OpenAI();

const storagePath = path.join(
    __dirname,
    "generated-test-data.json"
);

function createOpenAISchema(schema) {
    const apiSchema = structuredClone(schema);

    function removeUnsupportedKeywords(currentSchema) {
        if (
            typeof currentSchema !== "object" ||
            currentSchema === null
        ) {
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

function loadGeneratedTestData() {
    if (!fs.existsSync(storagePath)) {
        return [];
    }

    return JSON.parse(
        fs.readFileSync(storagePath, "utf8")
    );
}

async function generateTestData(requirementId) {

    if (
        typeof requirementId !== "string" ||
        !requirementId.trim()
    ) {
        throw new Error("Requirement ID cannot be empty");
    }

    const requirements = loadRequirements();

    const requirementRecord = requirements.find(
        record => record.requirementId === requirementId
    );

    if (!requirementRecord) {
        throw new Error("Requirement not found");
    }

    const currentVersion = requirementRecord.versions.find(
        version => version.version === requirementRecord.currentVersion
    );

    if (!currentVersion) {
        throw new Error("Current requirement version not found");
    }

    if (
        currentVersion.workflowStatus !== "APPROVED" ||
        !currentVersion.approval ||
        currentVersion.approval.approved !== true
    ) {
        throw new Error(
            "Requirement must be approved before generating test data"
        );
    }

    if (
        !Array.isArray(currentVersion.testCases) ||
        currentVersion.testCases.length === 0
    ) {
        throw new Error("No test cases found for this requirement");
    }

    const response = await client.responses.create({
        model: "gpt-5.2",

        instructions: `
            
                You are an experienced software QA engineer.

                Generate only synthetic test data for the supplied test cases.

                Rules:
                1. Generate synthetic values only when a test case needs them.
                2. Never generate valid usernames, valid passwords,
                    registered accounts or real application credentials.
                3. Never generate environment-variable placeholders.
                4. Valid credentials will be supplied separately by QA Forge
                    through environment variables during script execution.
                5. Generate invalid usernames and passwords when required
                    by negative test cases.
                6. Generate boundary data only when explicit boundary rules
                    or limits are available in the requirement.
                7. Generate empty values for scenarios that test empty input.
                8. Do not invent business validation rules.
                9. Do not generate unnecessary data.
                10. If no synthetic data is needed, return an empty data array.
                11. Every generated value must have source AI.
                12. Use INVALID, BOUNDARY and EMPTY categories accurately.
                13. Do not label arbitrary values as boundary data.

                Return only the JSON structure defined by the schema.

        `,

        input: `
            Approved requirement:
            ${currentVersion.requirement}

            Approved test cases:
            ${JSON.stringify(currentVersion.testCases, null, 2)}
        `,

        text: {
            format: {
                type: "json_schema",
                name: "generated_test_data",
                strict: true,
                schema: createOpenAISchema(testDataSchema)
            }
        }
    });

    if (
        response.status !== "completed" ||
        !response.output_text
    ) {
        throw new Error(
            "AI did not return a complete test-data response"
        );
    }

    const result = JSON.parse(response.output_text);

    if (!validateTestDataSchema(result)) {
        throw new Error(
            "Invalid generated test data: " +
            JSON.stringify(validateTestDataSchema.errors)
        );
    }

    const savedRecords = loadGeneratedTestData();

    const newRecord = {
        requirementId,
        requirementVersion: currentVersion.version,
        generatedAt: new Date().toISOString(),
        testData: result.testData
    };

    const updatedRecords = savedRecords.filter(
        record =>
            record.requirementId !== requirementId ||
            record.requirementVersion !== currentVersion.version
    );

    updatedRecords.push(newRecord);

    fs.writeFileSync(
        storagePath,
        JSON.stringify(updatedRecords, null, 2),
        "utf8"
    );

    return newRecord;
}

module.exports = { generateTestData };

if (require.main === module) {
    const requirementId = process.argv[2];

    generateTestData(requirementId)
        .then(result => {
            console.log(JSON.stringify(result, null, 2));
        })
        .catch(error => {
            console.error(
                "Test-data generation failed:",
                error.message
            );
            process.exitCode = 1;
        });
}
