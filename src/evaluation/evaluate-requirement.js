
require("dotenv").config();

const OpenAI = require("openai");
const fs = require("node:fs");
const path = require("node:path");

const {
    validateEvaluationSchema
} = require("./validate-evaluation-schema");

const evaluationSchema = require("./evaluation.schema.json");

const client = new OpenAI();

const rubricPath = path.join(__dirname, "requirement-quality-rubric.md");
const rubric = fs.readFileSync(rubricPath, "utf8");

async function evaluateRequirement(requirement) {

    if (typeof requirement !== "string" || !requirement.trim()) {
        throw new Error("Requirement cannot be empty");
    }

    const response = await client.responses.create({
        model: "gpt-5.2",

        instructions: `
            You are a software requirement quality evaluator.

            Evaluate the supplied requirement using this rubric:

            ${rubric}

            Follow the provided JSON Schema exactly.
            Use only the approved enum values.
            Do not invent business rules or acceptance criteria.
        `,

        input: requirement,

        text: {
            format: {
                type: "json_schema",
                name: "requirement_evaluation",
                strict: true,
                schema: evaluationSchema
            }
        }
    });

    const evaluation = JSON.parse(response.output_text);

    // Perform our own validation even though the API enforces the schema.
    if (!validateEvaluationSchema(evaluation)) {
        throw new Error(
            "AI evaluation failed local schema validation: " +
            JSON.stringify(validateEvaluationSchema.errors)
        );
    }

    return evaluation;
}

module.exports = { evaluateRequirement };
