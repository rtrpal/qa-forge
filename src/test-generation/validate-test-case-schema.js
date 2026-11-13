
const Ajv2020 = require("ajv/dist/2020");
const testCaseSchema = require("./test-cases.schema.json");

const ajv = new Ajv2020();

// Compile the schema into a reusable validation function.
const validateTestCasesSchema = ajv.compile(testCaseSchema);

module.exports = { validateTestCasesSchema };
