
/*
 * Purpose:
 * Handle user rejection of the current version of a requirement.
 *
 * Rejection rules:
 * 1. Requirement must exist.
 * 2. Current version must have an AI evaluation.
 * 3. User must provide a rejection reason.
 * 4. Rejection applies only to the current version.
 * 5. Rejection decision is saved in JSON storage.
 */

const {
    loadRequirements,
    saveRequirements
} = require("./requirement-store");

function rejectRequirement(requirementId, reason) {

    // Validate requirement ID.
    if (typeof requirementId !== "string" || !requirementId.trim()) {
        throw new Error("Requirement ID cannot be empty");
    }

    // Validate rejection reason.
    if (typeof reason !== "string" || !reason.trim()) {
        throw new Error("Rejection reason is required");
    }

    // Load saved requirements.
    const requirements = loadRequirements();

    // Find the requested requirement.
    const requirementRecord = requirements.find(
        record => record.requirementId === requirementId
    );

    if (!requirementRecord) {
        throw new Error("Requirement not found");
    }

    // Find the current version.
    const currentVersion = requirementRecord.versions.find(
        version => version.version === requirementRecord.currentVersion
    );

    if (!currentVersion) {
        throw new Error("Current requirement version not found");
    }

    // Ensure the current version has been evaluated.
    if (!currentVersion.evaluation) {
        throw new Error("Requirement must be evaluated before rejection");
    }

    // Record the rejection decision.
    currentVersion.rejection = {
        rejected: true,
        reason: reason.trim()
    };

    // Update workflow status.
    currentVersion.workflowStatus = "REJECTED";

    // Save the rejection decision.
    saveRequirements(requirements);

    return requirementRecord;
}

module.exports = { rejectRequirement };
