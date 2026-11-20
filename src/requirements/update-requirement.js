const {
    loadRequirements,
    saveRequirements
} = require("./requirement-store");

function updateRequirement(requirementId, updatedRequirement) {

    if (
        typeof updatedRequirement !== "string" ||
        !updatedRequirement.trim()
    ) {
        throw new Error("Updated requirement cannot be empty");
    }

    if (typeof requirementId !== "string" || !requirementId.trim()) {
        throw new Error("Requirement ID cannot be empty");
    }

    const requirements = loadRequirements();

    const requirementRecord = requirements.find(
        record => record.requirementId === requirementId
    );

    if (!requirementRecord) {
        throw new Error("Requirement not found");
    }

    const newVersion = requirementRecord.currentVersion + 1;

    requirementRecord.versions.push({
        version: newVersion,
        requirement: updatedRequirement.trim(),
        evaluation: null,
        workflowStatus: "RECEIVED",
        approval: null
    });

    requirementRecord.currentVersion = newVersion;
    
    // Save the updated requirement
    saveRequirements(requirements);

    return requirementRecord;
}

module.exports = { updateRequirement };