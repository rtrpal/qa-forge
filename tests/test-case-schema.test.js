
const {
    validateTestCasesSchema
} = require("../src/test-generation/validate-test-case-schema");

const validResponse = {
    testCases: [
        {
            testCaseId: "TC_001",
            title: "Verify password reset",
            type: "POSITIVE",
            priority: "HIGH",
            preconditions: ["User has a registered email address"],
            steps: [
                "Enter the registered email address",
                "Submit the password reset request"
            ],
            expectedResult: "The password reset request is accepted"
        }
    ]
};

// Test 1: Valid response should pass.
if (!validateTestCasesSchema(validResponse)) {
    throw new Error("Test 1 failed: Valid response was rejected");
}

// Test 2: Invalid test-case type should fail.
const invalidType = structuredClone(validResponse);
invalidType.testCases[0].type = "INVALID";

if (validateTestCasesSchema(invalidType)) {
    throw new Error("Test 2 failed: Invalid test-case type was accepted");
}

// Test 3: Missing expectedResult should fail.
const missingExpectedResult = structuredClone(validResponse);
delete missingExpectedResult.testCases[0].expectedResult;

if (validateTestCasesSchema(missingExpectedResult)) {
    throw new Error("Test 3 failed: Missing expectedResult was accepted");
}

// Test 4: Empty steps should fail.
const emptySteps = structuredClone(validResponse);
emptySteps.testCases[0].steps = [];

if (validateTestCasesSchema(emptySteps)) {
    throw new Error("Test 4 failed: Empty steps were accepted");
}

// Test 5: Unexpected property should fail.
const unexpectedProperty = structuredClone(validResponse);
unexpectedProperty.testCases[0].extraField = "Not allowed";

if (validateTestCasesSchema(unexpectedProperty)) {
    throw new Error("Test 5 failed: Unexpected property was accepted");
}

// Test 6: Missing testCases array should fail.
const missingTestCases = {};

if (validateTestCasesSchema(missingTestCases)) {
    throw new Error("Test 6 failed: Missing testCases was accepted");
}

// Test 7: Whitespace-only title should fail.
const whitespaceTitle = structuredClone(validResponse);
whitespaceTitle.testCases[0].title = "   ";

if (validateTestCasesSchema(whitespaceTitle)) {
    throw new Error("Test 7 failed: Whitespace-only title was accepted");
}

console.log("All test-case schema tests passed!");
