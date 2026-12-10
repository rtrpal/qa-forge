
/*
 * Purpose:
 * Verify that QA Forge can load the saved application configuration.
 */

const { loadApplications } = require("../src/applications/application-store");

const applications = loadApplications();

if (!Array.isArray(applications)) {
    throw new Error("Applications should be an array");
}

const sauceDemo = applications.find(
    application => application.applicationId === "sauce-demo"
);

if (!sauceDemo) {
    throw new Error("Sauce Demo configuration was not found");
}

if (sauceDemo.baseUrl !== "https://www.saucedemo.com/") {
    throw new Error("Incorrect Sauce Demo base URL");
}

console.log("Application store test passed!");
console.log("Application:", sauceDemo.name);
console.log("Base URL:", sauceDemo.baseUrl);
