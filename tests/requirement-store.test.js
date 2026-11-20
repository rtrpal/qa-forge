
const assert = require("node:assert");

const {
    loadRequirements,
    saveRequirements
} = require("../src/requirements/requirement-store");

function testRequirementStorage() {
    const sampleRequirement = {
        requirementId: "REQ-001",
        version: 1,
        requirement: "Users should be able to reset their password.",
        workflowStatus: "RECEIVED",
        approval: null
    };

    try {
        // Test 1: Empty storage should return an empty array.
        saveRequirements([]);
        assert.deepStrictEqual(loadRequirements(), []);

        console.log("Test 1 passed: Empty storage");

        // Test 2: Save a requirement.
        saveRequirements([sampleRequirement]);

        console.log("Test 2 passed: Requirement saved");

        // Test 3: Load and compare the saved requirement.
        const loadedRequirements = loadRequirements();

        assert.deepStrictEqual(
            loadedRequirements,
            [sampleRequirement]
        );

        console.log("Test 3 passed: Requirement loaded correctly");

        console.log("\nAll requirement storage tests passed!");

    } finally {
        // Restore empty storage after testing.
        saveRequirements([]);
    }
}

testRequirementStorage();

