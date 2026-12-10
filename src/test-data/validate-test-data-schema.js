
const Ajv = require("ajv");
const testDataSchema = require("./test-data.schema.json");

const ajv = new Ajv({
    allErrors: true,
    strict: false
});

const validateTestDataSchema = ajv.compile(testDataSchema);

module.exports = { validateTestDataSchema };
