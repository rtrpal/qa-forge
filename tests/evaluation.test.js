
// Import Node.js's built-in assertion library and our validator.
const assert = require("node:assert/strict");
const { validateEvaluation } = require("../src/evaluation/validate-evaluation");

// A sample AI evaluation containing all four required fields.
const validEvaluation = {
    categories: ["FUNCTIONAL"],
    qualityStatus: "ACCEPTABLE",
    findings: [],
    suggestedQuestions: []
};

// Test 1: A response containing all required fields should pass.
assert.equal(validateEvaluation(validEvaluation), true);

// Test 2: A response missing qualityStatus should throw an error.
assert.throws(
    () => validateEvaluation({
        categories: ["FUNCTIONAL"],
        findings: [],
        suggestedQuestions: []
    }),
    {
        message: "Missing required field: qualityStatus"
    }
);

// Test 3: A string instead of an evaluation object should be rejected.
assert.throws(
    () => validateEvaluation("not an evaluation object"),
    {
        message: "Evaluation must be an object"
    }
);

// Test 4: Reject a response containing an unapproved quality status.
assert.throws(
    () => validateEvaluation({
        categories: ["FUNCTIONAL"],
        qualityStatus: "PERFECT",
        findings: [],
        suggestedQuestions: []
    }),
    {
        message: "Invalid quality status"
    }
);

// Test5: Reject a category that isn't in the approved list.
assert.throws(() =>validateEvaluation({
        categories: ["OPERATION"],
        qualityStatus: "ACCEPTABLE",
        findings: [],
        suggestedQuestions: []
}), {message:"Invalid category: OPERATION"});


// Test6: Reject a category if it is not array.
assert.throws(() =>validateEvaluation({
        categories: "OPERATION",
        qualityStatus: "ACCEPTABLE",
        findings: [],
        suggestedQuestions: []
}), {message:"Categories must be an array"});


const allowedFindings = [
         "criterion",
         "issue",
         "explanation"
    ];

// Test7: Reject a Findings if it is not array.
assert.throws(() =>validateEvaluation({
        categories: ["FUNCTIONAL"],
        qualityStatus: "ACCEPTABLE",
        findings: "criterion",
        suggestedQuestions: []
}), {message:"Findings must be an array"});

// Test8: Reject a finding that isn't in the approved list.
assert.throws(() =>validateEvaluation({
        categories: ["FUNCTIONAL"],
        qualityStatus: "ACCEPTABLE",
        findings: [
        {
            criterion: "CLARITY",
            issue: "UNCLEAR_REQUIREMENT"
            // The explanation field is missing.
        }
    ],
        suggestedQuestions: []
}), {message:"Missing required field in finding: explanation"});

// Test9: Reject a finding that isn't in the approved list.
assert.throws(() =>validateEvaluation({
        categories: ["FUNCTIONAL"],
        qualityStatus: "ACCEPTABLE",
        findings: [
        {
            criterion: "CLARITY",
            //issue: "UNCLEAR_REQUIREMENT"
            // The explanation field is missing.
        }
    ],
        suggestedQuestions: []
}), {message:"Missing required field in finding: issue"});

// Test10: Reject a finding that isn't in the approved list.
assert.throws(() =>validateEvaluation({
        categories: ["FUNCTIONAL"],
        qualityStatus: "ACCEPTABLE",
        findings: [
        {}
    ],
        suggestedQuestions: []
}), {message:"Missing required field in finding: criterion"});


// Test11: Reject a finding if it is null.
assert.throws(() =>validateEvaluation({
        categories: ["FUNCTIONAL"],
        qualityStatus: "ACCEPTABLE",
        findings: [
        null
    ],
        suggestedQuestions: []
}), {message:"Each finding must be an object"});

// Test12: Reject a finding if it contais just a string .
assert.throws(() =>validateEvaluation({
        categories: ["FUNCTIONAL"],
        qualityStatus: "ACCEPTABLE",
        findings: [
        "Reason"
    ],
        suggestedQuestions: []
}), {message:"Each finding must be an object"});


// Test13: Reject a finding if it array of array.
assert.throws(() =>validateEvaluation({
        categories: ["FUNCTIONAL"],
        qualityStatus: "ACCEPTABLE",
        findings: [
        ["Reason"]
    ],
        suggestedQuestions: []
}), {message:"Each finding must be an object"});

// Test 14: Reject suggestedQuestions if it is not an array.

assert.throws(()=> validateEvaluation({
    categories: ["FUNCTIONAL"],
    qualityStatus: "ACCEPTABLE",
    findings: [],
    suggestedQuestions: "What is the expected response time?"
}), {message: "Suggested questions must be an array"});

// Test 15: Reject suggestedQuestions if contents are not string.

assert.throws(() => validateEvaluation({
    categories: ["FUNCTIONAL"],
    qualityStatus: "ACCEPTABLE",
    findings: [],
    suggestedQuestions: [
    "What is the expected response time?",
    123
    ]
}), {message: "Each suggested question must be a string"})

// Test 16: Reject suggestedQuestions if it is null.
assert.throws(() => validateEvaluation({
    categories: ["FUNCTIONAL"],
    qualityStatus: "ACCEPTABLE",
    findings: [],
    suggestedQuestions: null
}), {
    message: "Suggested questions must be an array"
});

// Test 17: Reject finding.criterion if invalid.
assert.throws(() => validateEvaluation({
    categories: ["FUNCTIONAL"],
    qualityStatus: "ACCEPTABLE",
    findings: [
        {
            criterion: "ACCURACY",
            issue: "UNCLEAR_REQUIREMENT",
            explanation: "The explanation field is missing."
        }],
    suggestedQuestions: []
}), {
    message: "Invalid finding criterion"
});


// Test 18: Reject finding.issue if it contains only whitespace.
assert.throws(() => validateEvaluation({
    categories: ["FUNCTIONAL"],
    qualityStatus: "ACCEPTABLE",
    findings: [
        {
            criterion: "CLARITY",
            issue: "   ",
            explanation: "The requirement is ambiguous."
        }
    ],
    suggestedQuestions: []
}), {
    message: "Finding issue cannot be empty"
});

// Test 19: Reject finding.issue if not string.

assert.throws(() => validateEvaluation({
    categories: ["FUNCTIONAL"],
    qualityStatus: "ACCEPTABLE",
    findings: [
        {
            criterion: "CLARITY",
            issue: 123,
            explanation: "The requirement is ambiguous."
        }
    ],
    suggestedQuestions: []
}), {
    message: "Invalid finding issue"
});

// Test 20: Reject finding.issue if not string.

assert.throws(() => validateEvaluation({
    categories: ["FUNCTIONAL"],
    qualityStatus: "ACCEPTABLE",
    findings: [
        {
            criterion: "CLARITY",
            issue: null,
            explanation: "The requirement is ambiguous."
        }
    ],
    suggestedQuestions: []
}), {
    message: "Invalid finding issue"
});

// Test 21: Reject finding.explanation if not string.

assert.throws(() => validateEvaluation({
    categories: ["FUNCTIONAL"],
    qualityStatus: "ACCEPTABLE",
    findings: [
        {
            criterion: "CLARITY",
            issue: "UNCLEAR_REQUIREMENT",
            explanation: null
        }
    ],
    suggestedQuestions: []
}), {
    message: "Invalid finding explanation"
});

// Test 22: Reject finding.explanation if not string.

assert.throws(() => validateEvaluation({
    categories: ["FUNCTIONAL"],
    qualityStatus: "ACCEPTABLE",
    findings: [
        {
            criterion: "CLARITY",
            issue: "UNCLEAR_REQUIREMENT",
            explanation: 123
        }
    ],
    suggestedQuestions: []
}), {
    message: "Invalid finding explanation"
});

// Test 23: Reject finding.explanation if white space string.

assert.throws(() => validateEvaluation({
    categories: ["FUNCTIONAL"],
    qualityStatus: "ACCEPTABLE",
    findings: [
        {
            criterion: "CLARITY",
            issue: "UNCLEAR_REQUIREMENT",
            explanation: "  "
        }
    ],
    suggestedQuestions: []
}), {
    message: "Finding explanation cannot be empty"
});


// Test 24: Reject finding.explanation if white space string.
assert.throws(() => validateEvaluation({
    categories: ["FUNCTIONAL"],
    qualityStatus: "ACCEPTABLE",
    findings: [
        {
            criterion: "CLARITY",
            issue: "UNCLEAR_REQUIREMENT",
            explanation: ""
        }
    ],
    suggestedQuestions: []
}), {
    message: "Finding explanation cannot be empty"
});
// Print a success message if all assertions pass.
console.log("All evaluation validator tests passed!");
