
/*
 * Purpose:
 * Handle user approval and override decisions for the
 * current version of a requirement.
 *
 * Approval rules:
 * 1. ACCEPTABLE - User can approve.
 * 2. ACCEPTABLE_WITH_WARNINGS - User can approve despite warnings.
 * 3. NEEDS_REVIEW - User can override with a mandatory justification.
 */

const {
    loadRequirements,
    saveRequirements
} = require("./requirement-store");

function approveRequirement(requirementId, justification) {

    // Validate requirement ID.
    if (typeof requirementId !== "string" || !requirementId.trim()) {
        throw new Error("Requirement ID cannot be empty");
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
        throw new Error("Requirement must be evaluated before approval");
    }

    const qualityStatus = currentVersion.evaluation.qualityStatus;

    // Handle NEEDS_REVIEW override.
    if (qualityStatus === "NEEDS_REVIEW") {

        if (typeof justification !== "string" || !justification.trim()) {
            throw new Error(
                "Justification is required to override NEEDS_REVIEW"
            );
        }

    } else if (
        qualityStatus !== "ACCEPTABLE" &&
        qualityStatus !== "ACCEPTABLE_WITH_WARNINGS"
    ) {
        throw new Error("Unsupported requirement quality status");
    }

    // Record the user's approval.
    currentVersion.approval = {
        approved: true,
        justification: justification?.trim() || null,
        override: qualityStatus === "NEEDS_REVIEW"
    };

    // Update workflow status.
    currentVersion.workflowStatus = "APPROVED";

    // Save the approval decision.
    saveRequirements(requirements);

    return requirementRecord;
}

module.exports = { approveRequirement };
