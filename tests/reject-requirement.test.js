
/*
 * Purpose:
 * Test user rejection decisions for versioned requirements.
 */

const assert = require("node:assert/strict");

const {
    rejectRequirement
} = require("../src/requirements/reject-requirement");

const {
    loadRequirements,
    saveRequirements
} = require("../src/requirements/requirement-store");

function createTestRequirement(evaluation) {
    return {
        requirementId: "TEST-REJECT-001",
        currentVersion: 1,
        versions: [
            {
                version: 1,
                requirement: "Users should be able to log in",
                evaluation,
                workflowStatus: "PENDING_APPROVAL",
                approval: null,
                rejection: null
            }
        ]
    };
}

function runTests() {
    const originalRequirements = loadRequirements();

    try {
        // Test 1: A requirement can be rejected.
        saveRequirements([
            createTestRequirement({
                qualityStatus: "ACCEPTABLE_WITH_WARNINGS"
            })
        ]);

        const result = rejectRequirement(
            "TEST-REJECT-001",
            "Acceptance criteria need clarification."
        );

        assert.equal(
            result.versions[0].workflowStatus,
            "REJECTED"
        );

        console.log("Test 1 PASSED: Requirement rejected");

        // Test 2: Rejection reason is recorded.
        assert.equal(
            result.versions[0].rejection.reason,
            "Acceptance criteria need clarification."
        );

        assert.equal(result.versions[0].rejection.rejected, true);

        console.log("Test 2 PASSED: Rejection reason recorded");

        // Test 3: Rejection is persisted.
        const savedRequirements = loadRequirements();

        assert.equal(
            savedRequirements[0].versions[0].workflowStatus,
            "REJECTED"
        );

        console.log("Test 3 PASSED: Rejection persisted");

        // Test 4: Rejection before evaluation is prevented.
        saveRequirements([
            createTestRequirement(null)
        ]);

        assert.throws(
            () => rejectRequirement(
                "TEST-REJECT-001",
                "Needs clarification."
            ),
            {
                message: "Requirement must be evaluated before rejection"
            }
        );

        console.log("Test 4 PASSED: Evaluation required before rejection");

        // Test 5: Empty rejection reason is rejected.
        assert.throws(
            () => rejectRequirement("TEST-REJECT-001", "   "),
            {
                message: "Rejection reason is required"
            }
        );

        console.log("Test 5 PASSED: Empty rejection reason rejected");

        // Test 6: Unknown requirement ID is rejected.
        assert.throws(
            () => rejectRequirement(
                "UNKNOWN-ID",
                "Needs clarification."
            ),
            {
                message: "Requirement not found"
            }
        );

        console.log("Test 6 PASSED: Unknown ID rejected");

        // Test 7: Empty requirement ID is rejected.
        assert.throws(
            () => rejectRequirement("", "Needs clarification."),
            {
                message: "Requirement ID cannot be empty"
            }
        );

        console.log("Test 7 PASSED: Empty ID rejected");

        console.log("\nAll rejection tests passed!");

    } finally {
        // Restore original project data.
        saveRequirements(originalRequirements);
    }
}

runTests();
