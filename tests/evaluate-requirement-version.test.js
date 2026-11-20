
/*
 * Purpose:
 * Test AI evaluation integration with versioned requirements.
 */

const assert = require("node:assert/strict");

const {
    evaluateRequirementVersion
} = require("../src/requirements/evaluate-requirement-version");

const {
    loadRequirements,
    saveRequirements
} = require("../src/requirements/requirement-store");

async function runTests() {
    const originalRequirements = loadRequirements();

    try {
        // Prepare a controlled test requirement.
        const testRequirement = {
            requirementId: "TEST-EVAL-001",
            currentVersion: 2,
            versions: [
                {
                    version: 1,
                    requirement: "Users should be able to log in",
                    evaluation: null,
                    workflowStatus: "RECEIVED",
                    approval: null
                },
                {
                    version: 2,
                    requirement: "Users should log in using email and password",
                    evaluation: null,
                    workflowStatus: "RECEIVED",
                    approval: null
                }
            ]
        };

        saveRequirements([testRequirement]);

        // Test 1: Evaluate the current requirement version.
        const result = await evaluateRequirementVersion("TEST-EVAL-001");

        assert.ok(result.versions[1].evaluation);

        console.log("Test 1 PASSED: Current version evaluated");

        // Test 2: Evaluation belongs to version 2.
        assert.equal(result.versions[0].evaluation, null);
        assert.ok(result.versions[1].evaluation);

        console.log("Test 2 PASSED: Correct version evaluated");

        // Test 3: Workflow status updated.
        assert.equal(
            result.versions[1].workflowStatus,
            "PENDING_APPROVAL"
        );

        console.log("Test 3 PASSED: Workflow status updated");

        // Test 4: Evaluation persisted in JSON.
        const savedRequirements = loadRequirements();

        assert.ok(savedRequirements[0].versions[1].evaluation);

        console.log("Test 4 PASSED: Evaluation persisted");

        // Test 5: Unknown requirement ID rejected.
        await assert.rejects(
            () => evaluateRequirementVersion("UNKNOWN-ID"),
            { message: "Requirement not found" }
        );

        console.log("Test 5 PASSED: Unknown ID rejected");

        // Test 6: Empty requirement ID rejected.
        await assert.rejects(
            () => evaluateRequirementVersion(""),
            { message: "Requirement ID cannot be empty" }
        );

        console.log("Test 6 PASSED: Empty ID rejected");

        console.log("\nAll evaluation integration tests passed!");

    } finally {
        saveRequirements(originalRequirements);
    }
}

runTests().catch(error => {
    console.error("Evaluation integration tests failed:", error.message);
    process.exitCode = 1;
});
