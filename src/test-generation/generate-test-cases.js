
require("dotenv").config();

const OpenAI = require("openai");
const fs = require("node:fs");
const path = require("node:path");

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
async function generateTestCases(requirement, evaluation) {

    if (typeof requirement !== "string" || !requirement.trim()) {
        throw new Error("Requirement cannot be empty");
    }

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
            ${requirement}

            Requirement evaluation:
            ${JSON.stringify(evaluation || {})}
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

    return result.testCases;
}

module.exports = { generateTestCases };
