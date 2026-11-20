
/*
 * Purpose:
 * Evaluate the current version of an existing requirement
 * using the AI evaluator and save the evaluation in JSON storage.
 */

const {
    loadRequirements,
    saveRequirements
} = require("./requirement-store");

const {
    evaluateRequirement
} = require("../evaluation/evaluate-requirement");

async function evaluateRequirementVersion(requirementId) {

    // Validate requirement ID.
    if (typeof requirementId !== "string" || !requirementId.trim()) {
        throw new Error("Requirement ID cannot be empty");
    }

    // Load all saved requirements.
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

    // Evaluate the current version using AI.
    const evaluation = await evaluateRequirement(
        currentVersion.requirement
    );

    // Save the evaluation against the current version.
    currentVersion.evaluation = evaluation;

    // Mark the requirement as waiting for user approval.
    currentVersion.workflowStatus = "PENDING_APPROVAL";

    // Persist the updated requirement record.
    saveRequirements(requirements);

    return requirementRecord;
}

module.exports = { evaluateRequirementVersion };
