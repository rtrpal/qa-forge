
const {
    evaluateRequirement
} = require("../src/evaluation/evaluate-requirement");

async function runEvaluationTest() {
    try {
        const requirement =
            "The application should allow users to reset their password using their registered email address.";

        console.log("Submitting requirement to AI...\n");

        const evaluation = await evaluateRequirement(requirement);

        console.log("AI Evaluation Result:\n");
        console.log(JSON.stringify(evaluation, null, 2));

        console.log("\nAI evaluation completed successfully!");

    } catch (error) {
        console.error("Evaluation failed:", error.message);
        process.exitCode = 1;
    }
}

runEvaluationTest();
