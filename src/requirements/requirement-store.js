
const fs = require("node:fs");
const path = require("node:path");

// Store the JSON file in the same folder as this module.
const storagePath = path.join(__dirname, "requirements.json");

function loadRequirements() {
    if (!fs.existsSync(storagePath)) {
        return [];
    }

    const fileContent = fs.readFileSync(storagePath, "utf8");

    try {
        const requirements = JSON.parse(fileContent);

        if (!Array.isArray(requirements)) {
            throw new Error("Requirements data must be an array");
        }

        return requirements;
    } catch (error) {
        throw new Error(
            `Unable to load requirements: ${error.message}`
        );
    }
}

function saveRequirements(requirements) {
    if (!Array.isArray(requirements)) {
        throw new Error("Requirements must be an array");
    }

    const fileContent = JSON.stringify(requirements, null, 2);

    fs.writeFileSync(storagePath, fileContent, "utf8");
}

module.exports = {
    loadRequirements,
    saveRequirements
};
