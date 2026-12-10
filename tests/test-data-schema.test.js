
const assert = require("node:assert");
const { validateTestDataSchema } = require("../src/test-data/validate-test-data-schema");

// Valid AI-generated test data
const validData = {
    testData: [
        {
            testCaseId: "TC-LOGIN-002",
            data: [
                {
                    field: "password",
                    value: "wrong_password",
                    category: "INVALID",
                    source: "AI"
                }
            ]
        }
    ]
};

// Invalid test data: missing required source field
const invalidData = {
    testData: [
        {
            testCaseId: "TC-LOGIN-002",
            data: [
                {
                    field: "password",
                    value: "wrong_password",
                    category: "INVALID"
                }
            ]
        }
    ]
};

assert.strictEqual(validateTestDataSchema(validData), true);
console.log("PASS: Valid test data accepted");

assert.strictEqual(validateTestDataSchema(invalidData), false);
console.log("PASS: Invalid test data rejected");

console.log("All test-data schema checks passed.");
