
/*
 * Purpose:
 * Test approval-gated AI test-case generation.
 * Verify that only approved requirements can generate test cases
 * and that generated test cases are saved to JSON storage.
 */

const assert = require("node:assert/strict");

const {
    loadRequirements,
    saveRequirements
} = require("../src/requirements/requirement-store");

const {
    generateTestCases
} = require("../src/test-generation/generate-test-cases");

const requirementId = "TEST-GENERATE-001";

const evaluation = {
    categories: ["FUNCTIONAL", "SECURITY"],
    qualityStatus: "ACCEPTABLE_WITH_WARNINGS",
    findings: [
        {
            criterion: "CLARITY",
            issue: "MISSING_ACCEPTANCE_CRITERIA",
            explanation:
                "The password reset success conditions are not fully specified."
        },
        {
            criterion: "TESTABILITY",
            issue: "MISSING_SECURITY_DETAILS",
            explanation:
                "Security protections are not specified."
        }
    ],
    suggestedQuestions: [
        "Should reset links expire?",
        "Should reset links be single-use?"
    ]
};

async function runTestGeneration() {
    // Keep a copy of the existing requirements so test data can be restored.
    const originalRequirements = loadRequirements();

    try {
        const testRequirement = {
            requirementId,
            currentVersion: 1,
            versions: [
                {
                    version: 1,
                    requirement:
                        "The application should allow users to reset their password using their registered email address.",
                    evaluation,
                    workflowStatus: "PENDING_APPROVAL",
                    approval: null,
                    testCases: null
                }
            ]
        };

        // Save a requirement that has not yet been approved.
        saveRequirements([testRequirement]);

        console.log("Checking approval restriction...");

        await assert.rejects(
            () => generateTestCases(requirementId),
            {
                message:
                    "Requirement must be approved before generating test cases"
            }
        );

        console.log("Approval restriction passed.");

        // Approve the requirement before generating test cases.
        testRequirement.versions[0].workflowStatus = "APPROVED";
        testRequirement.versions[0].approval = {
            approved: true,
            justification: null,
            override: false
        };

        saveRequirements([testRequirement]);

        console.log("\nGenerating test cases using AI...\n");

        const testCases = await generateTestCases(requirementId);

        assert.ok(Array.isArray(testCases));
        assert.ok(testCases.length > 0);

        // Verify that generated test cases were saved to JSON storage.
        const savedRequirements = loadRequirements();

        const savedVersion = savedRequirements
            .find(record => record.requirementId === requirementId)
            .versions[0];

        assert.deepStrictEqual(savedVersion.testCases, testCases);

        console.log("Generated test cases:\n");
        console.log(JSON.stringify(testCases, null, 2));

        console.log("\nTest-case generation and persistence passed!");

    } catch (error) {
        console.error("Test-case generation test failed:", error.message);
        process.exitCode = 1;

    } finally {
        // Restore the original requirements, even if a test fails.
        saveRequirements(originalRequirements);
    }
}

runTestGeneration();
