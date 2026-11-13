const Ajv2020 = require("ajv/dist/2020");
const evaluationSchema = require("./evaluation.schema.json");

const ajv = new Ajv2020();

const validateEvaluationSchema = ajv.compile(evaluationSchema);

module.exports = { validateEvaluationSchema };