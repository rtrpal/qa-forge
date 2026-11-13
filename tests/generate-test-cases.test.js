
const {
    generateTestCases
} = require("../src/test-generation/generate-test-cases");

async function runTestGeneration() {
    const requirement =
        "The application should allow users to reset their password using their registered email address.";

    const evaluation = {
        categories: ["FUNCTIONAL", "SECURITY"],
        qualityStatus: "ACCEPTABLE_WITH_WARNINGS",
        findings: [
            {
                criterion: "CLARITY",
                issue: "MISSING_ACCEPTANCE_CRITERIA",
                explanation: "The password reset success conditions are not fully specified."
            },
            {
                criterion: "TESTABILITY",
                issue: "MISSING_SECURITY_DETAILS",
                explanation: "Security protections are not specified."
            }
        ],
        suggestedQuestions: [
            "Should reset links expire?",
            "Should reset links be single-use?"
        ]
    };

    try {
        console.log("Generating test cases...\n");

        const testCases = await generateTestCases(
            requirement,
            evaluation
        );

        console.log("Generated test cases:\n");
        console.log(JSON.stringify(testCases, null, 2));

        console.log("\nTest-case generation completed successfully!");

    } catch (error) {
        console.error("Test-case generation failed:", error.message);
        process.exitCode = 1;
    }
}

runTestGeneration();
