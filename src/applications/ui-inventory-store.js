
/*
 * Purpose:
 * Save and retrieve discovered website UI elements.
 * Maintain a reusable UI inventory for each application.
 */

const fs = require("node:fs");
const path = require("node:path");

const storagePath = path.join(__dirname, "ui-inventory.json");

function loadUIInventory() {
    if (!fs.existsSync(storagePath)) {
        return [];
    }

    const fileContent = fs.readFileSync(storagePath, "utf8");

    try {
        const inventory = JSON.parse(fileContent);

        if (!Array.isArray(inventory)) {
            throw new Error("UI inventory must be an array");
        }

        return inventory;
    } catch (error) {
        throw new Error(
            `Unable to load UI inventory: ${error.message}`
        );
    }
}

function saveUIInventory(inventory) {
    if (!Array.isArray(inventory)) {
        throw new Error("UI inventory must be an array");
    }

    const fileContent = JSON.stringify(inventory, null, 2);

    fs.writeFileSync(storagePath, fileContent, "utf8");
}

module.exports = {
    loadUIInventory,
    saveUIInventory
};
