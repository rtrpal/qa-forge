
/*
 * Purpose:
 * Manage application configurations for QA Forge.
 * Store and retrieve website details such as application name and base URL.
 */

const fs = require("node:fs");
const path = require("node:path");

// Store application data in the same folder as this module.
const storagePath = path.join(__dirname, "applications.json");

function loadApplications() {
    if (!fs.existsSync(storagePath)) {
        return [];
    }

    const fileContent = fs.readFileSync(storagePath, "utf8");

    try {
        const applications = JSON.parse(fileContent);

        if (!Array.isArray(applications)) {
            throw new Error("Applications data must be an array");
        }

        return applications;
    } catch (error) {
        throw new Error(
            `Unable to load applications: ${error.message}`
        );
    }
}

function saveApplications(applications) {
    if (!Array.isArray(applications)) {
        throw new Error("Applications must be an array");
    }

    const fileContent = JSON.stringify(applications, null, 2);

    fs.writeFileSync(storagePath, fileContent, "utf8");
}

module.exports = {
    loadApplications,
    saveApplications
};

