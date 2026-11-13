
const assert = require("node:assert/strict");

const {
    validateEvaluationSchema
} = require("../src/evaluation/validate-evaluation-schema");

// A valid evaluation object used as the starting point for our tests.
const validEvaluation = {
    categories: ["FUNCTIONAL"],
    qualityStatus: "ACCEPTABLE",
    findings: [
        {
            criterion: "CLARITY",
            issue: "UNCLEAR_REQUIREMENT",
            explanation: "The requirement is ambiguous."
        }
    ],
    suggestedQuestions: []
};

// Test 1: Accept a valid evaluation.
assert.equal(validateEvaluationSchema(validEvaluation), true);

// Test 2: Reject an invalid quality status.
const invalidStatus = {
    ...validEvaluation,
    qualityStatus: "GOOD"
};

assert.equal(validateEvaluationSchema(invalidStatus), false);
console.log("Test 2 errors:", validateEvaluationSchema.errors);

// Test 3: Reject an invalid issue code.
const invalidIssue = {
    ...validEvaluation,
    findings: [
        {
            criterion: "CLARITY",
            issue: "UNCLEAR",
            explanation: "The requirement is ambiguous."
        }
    ]
};

assert.equal(validateEvaluationSchema(invalidIssue), false);

// Test 4: Reject findings when it is not an array.
const invalidFindings = {
    ...validEvaluation,
    findings: "No findings"
};

assert.equal(validateEvaluationSchema(invalidFindings), false);

// Test 5: Reject an invalid finding criterion.
const invalidCriterion = {
    ...validEvaluation,
    findings: [
        {
            criterion: "ACCURACY",
            issue: "UNCLEAR_REQUIREMENT",
            explanation: "The requirement is ambiguous."
        }
    ]
};

assert.equal(validateEvaluationSchema(invalidCriterion), false);

// Test 6: Reject a missing required field.
const missingField = {
    ...validEvaluation
};

delete missingField.qualityStatus;

assert.equal(validateEvaluationSchema(missingField), false);

// Test 7: Reject unexpected root-level properties.
const unexpectedField = {
    ...validEvaluation,
    randomField: "unexpected"
};

assert.equal(validateEvaluationSchema(unexpectedField), false);

// Test 8: Reject empty categories.
const emptyCategories = {
    ...validEvaluation,
    categories: []
};

assert.equal(validateEvaluationSchema(emptyCategories), false);

// Test 9: Reject whitespace-only suggested questions.
const emptyQuestion = {
    ...validEvaluation,
    suggestedQuestions: ["   "]
};

assert.equal(validateEvaluationSchema(emptyQuestion), false);

console.log("All JSON Schema tests passed!");
