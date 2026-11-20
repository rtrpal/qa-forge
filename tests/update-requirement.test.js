/* All testcases */
/*  1. Existing requirement can be updated.
2. Version 1 remains unchanged.
3. Version 2 is created.
4. Version 2 has no evaluation or approval.
5. Current version becomes 2.
6. Updated data persists in JSON.
7. Invalid requirement text is rejected.
8. Unknown requirement ID is rejected.*/


const assert = require("node:assert/strict");

const {
    updateRequirement
} = require("../src/requirements/update-requirement");

const {
    loadRequirements,
    saveRequirements
} = require("../src/requirements/requirement-store");

function runTests() {
    const originalRequirements = loadRequirements();

    try {
        const testRequirement = {
            requirementId: "TEST-001",
            currentVersion: 1,
            versions: [
                {
                    version: 1,
                    requirement: "Users should be able to log in",
                    evaluation: { qualityStatus: "ACCEPTABLE" },
                    workflowStatus: "APPROVED",
                    approval: {
                        approved: true,
                        justification: null
                    }
                }
            ]
        };

        saveRequirements([testRequirement]);

        // Test 1: Update an existing requirement.
        const updatedRecord = updateRequirement(
            "TEST-001",
            "Users should log in using email and password"
        );

        assert.equal(updatedRecord.currentVersion, 2);

        console.log("Test 1 PASSED: Requirement updated");

        // Test 2: Previous version remains unchanged.
        assert.equal(
            updatedRecord.versions[0].requirement,
            "Users should be able to log in"
        );

        assert.equal(
            updatedRecord.versions[0].approval.approved,
            true
        );

        console.log("Test 2 PASSED: Previous version preserved");

        // Test 3: New version created.
        assert.equal(updatedRecord.versions.length, 2);
        assert.equal(updatedRecord.versions[1].version, 2);

        console.log("Test 3 PASSED: Version 2 created");

        // Test 4: New version has no evaluation or approval.
        assert.equal(updatedRecord.versions[1].evaluation, null);
        assert.equal(updatedRecord.versions[1].approval, null);
        assert.equal(
            updatedRecord.versions[1].workflowStatus,
            "RECEIVED"
        );

        console.log("Test 4 PASSED: Previous approval invalidated for current version");

        // Test 5: Updated record persisted.
        const savedRequirements = loadRequirements();

        assert.equal(savedRequirements[0].currentVersion, 2);
        assert.equal(savedRequirements[0].versions.length, 2);

        console.log("Test 5 PASSED: Updated record persisted");

        // Test 6: Empty updated requirement rejected.
        assert.throws(
            () => updateRequirement("TEST-001", "   "),
            { message: "Updated requirement cannot be empty" }
        );

        console.log("Test 6 PASSED: Empty requirement rejected");

        // Test 7: Missing requirement ID rejected.
        assert.throws(
            () => updateRequirement("UNKNOWN-ID", "Updated text"),
            { message: "Requirement not found" }
        );

        console.log("Test 7 PASSED: Unknown requirement rejected");

        // Test 8: Empty ID rejected.
        assert.throws(
            () => updateRequirement("", "Updated text"),
            { message: "Requirement ID cannot be empty" }
        );

        console.log("Test 8 PASSED: Empty ID rejected");

        console.log("\nAll requirement update tests passed!");

    } finally {
        saveRequirements(originalRequirements);
    }
}

runTests();
