
/*
 * Purpose:
 * Validate AI-generated locator recommendations
 * against the approved locator JSON schema.
 */

const Ajv = require("ajv");


const locatorSchema = require("./locator.schema.json");

const ajv = new Ajv({
    allErrors: true,
    strict: false
});

const validateLocatorSchema = ajv.compile(locatorSchema);

module.exports = {
    validateLocatorSchema
};
