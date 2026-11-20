
/*
 * Purpose:
 * Test user approval decisions for versioned requirements.
 * Covers normal approval, warning approval, and NEEDS_REVIEW override.
 */

const assert = require("node:assert/strict");

const {
    approveRequirement
} = require("../src/requirements/approve-requirement");

const {
    loadRequirements,
    saveRequirements
} = require("../src/requirements/requirement-store");

function createTestRequirement(qualityStatus) {
    return {
        requirementId: "TEST-APPROVAL-001",
        currentVersion: 1,
        versions: [
            {
                version: 1,
                requirement: "Users should be able to log in",
                evaluation: {
                    qualityStatus
                },
                workflowStatus: "PENDING_APPROVAL",
                approval: null
            }
        ]
    };
}

function runTests() {
    const originalRequirements = loadRequirements();

    try {
        // Test 1: ACCEPTABLE can be approved.
        saveRequirements([
            createTestRequirement("ACCEPTABLE")
        ]);

        const acceptableResult = approveRequirement(
            "TEST-APPROVAL-001"
        );

        assert.equal(
            acceptableResult.versions[0].workflowStatus,
            "APPROVED"
        );

        assert.equal(
            acceptableResult.versions[0].approval.override,
            false
        );

        console.log("Test 1 PASSED: ACCEPTABLE approved");

        // Test 2: ACCEPTABLE_WITH_WARNINGS can be approved.
        saveRequirements([
            createTestRequirement("ACCEPTABLE_WITH_WARNINGS")
        ]);

        const warningResult = approveRequirement(
            "TEST-APPROVAL-001"
        );

        assert.equal(
            warningResult.versions[0].workflowStatus,
            "APPROVED"
        );

        console.log("Test 2 PASSED: Warnings accepted");

        // Test 3: NEEDS_REVIEW requires justification.
        saveRequirements([
            createTestRequirement("NEEDS_REVIEW")
        ]);

        assert.throws(
            () => approveRequirement("TEST-APPROVAL-001"),
            {
                message:
                    "Justification is required to override NEEDS_REVIEW"
            }
        );

        console.log("Test 3 PASSED: Override requires justification");

        // Test 4: NEEDS_REVIEW can be overridden with justification.
        const overrideResult = approveRequirement(
            "TEST-APPROVAL-001",
            "Reviewed the risks and accepted the requirement."
        );

        assert.equal(
            overrideResult.versions[0].approval.override,
            true
        );

        assert.equal(
            overrideResult.versions[0].approval.justification,
            "Reviewed the risks and accepted the requirement."
        );

        console.log("Test 4 PASSED: NEEDS_REVIEW override recorded");

        // Test 5: Approval cannot happen before evaluation.
        saveRequirements([
            {
                requirementId: "TEST-APPROVAL-001",
                currentVersion: 1,
                versions: [
                    {
                        version: 1,
                        requirement: "Users should be able to log in",
                        evaluation: null,
                        workflowStatus: "RECEIVED",
                        approval: null
                    }
                ]
            }
        ]);

        assert.throws(
            () => approveRequirement("TEST-APPROVAL-001"),
            {
                message:
                    "Requirement must be evaluated before approval"
            }
        );

        console.log("Test 5 PASSED: Evaluation required before approval");

        // Test 6: Unknown requirement ID rejected.
        assert.throws(
            () => approveRequirement("UNKNOWN-ID"),
            { message: "Requirement not found" }
        );

        console.log("Test 6 PASSED: Unknown ID rejected");

        // Test 7: Empty requirement ID rejected.
        assert.throws(
            () => approveRequirement(""),
            { message: "Requirement ID cannot be empty" }
        );

        console.log("Test 7 PASSED: Empty ID rejected");

        console.log("\nAll approval tests passed!");

    } finally {
        // Restore original project data.
        saveRequirements(originalRequirements);
    }
}

runTests();
