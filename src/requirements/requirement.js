
const { randomUUID } = require("node:crypto");

const {
    loadRequirements,
    saveRequirements
} = require("./requirement-store");

function processRequirement(requirement) {
    if (typeof requirement !== "string" || !requirement.trim()) {
        throw new Error("Requirement cannot be empty");
    }

    const requirementRecord = {
        requirementId: randomUUID(),
        currentVersion: 1,
        versions: [
            {
                version: 1,
                requirement: requirement.trim(),
                evaluation: null,
                workflowStatus: "RECEIVED",
                approval: null
            }
        ]
    };

    const requirements = loadRequirements();
    requirements.push(requirementRecord);

    saveRequirements(requirements);

    return requirementRecord;
}

module.exports = { processRequirement };
