
# QA Forge — Test Case Generation Guidelines

## 1. Purpose

Generate high-quality, relevant, and traceable software test cases from the supplied software requirement and its evaluation results.

The goal is to help QA engineers verify application behavior systematically without inventing requirements or expected outcomes.

## 2. Input Context

You will receive:

- Original software requirement.
- Requirement evaluation results.
- Evaluation findings.
- Suggested clarification questions, if available.

Use the original requirement as the primary source of truth.

Use evaluation findings to identify areas that need additional test coverage.

Do not treat suggested questions or unresolved assumptions as confirmed business rules.

## 3. Test Case Categories

Generate applicable test cases from these categories:

- POSITIVE: Verify expected behavior with valid inputs and conditions.
- NEGATIVE: Verify behavior when invalid inputs or conditions are supplied.
- BOUNDARY: Verify behavior at specified limits and boundary conditions.
- SECURITY: Verify security-related behavior explicitly supported by the requirement or confirmed evaluation context.

Do not force every category when it is not applicable.

## 4. Test Design Techniques

Apply relevant testing techniques:

- Equivalence Partitioning: Group inputs that should produce similar behavior.
- Boundary Value Analysis: Test values at, below, and above specified limits.
- Negative Testing: Verify handling of invalid inputs and unexpected conditions.
- Risk-Based Testing: Prioritize scenarios based on potential impact and risk.

Do not invent input ranges, limits, thresholds, or business rules.

## 5. Test Case Structure

Every test case must contain:

- testCaseId: Unique identifier for the test case.
- title: Clear description of the scenario.
- type: Approved test category.
- priority: HIGH, MEDIUM, or LOW.
- preconditions: Conditions required before execution.
- steps: Ordered actions to perform.
- expectedResult: Observable and verifiable expected behavior.

## 6. Test Case Quality Rules

Every generated test case must:

- Have a clear and meaningful title.
- Contain logical, sequential steps.
- Have sufficient preconditions when required.
- Define a specific expected result.
- Be independently understandable.
- Avoid unnecessary duplication.
- Be relevant to the supplied requirement.

## 7. Traceability

Each test case must be directly related to the original requirement.

Do not generate unrelated scenarios merely to increase the number of test cases.

Cover the important behaviors described in the requirement.

## 8. Handling Missing Information

Never invent missing business rules or expected application behavior.

If the requirement does not specify a behavior:

- Do not assume what the application should do.
- Do not create an expected result based on personal assumptions.
- Avoid generating a test case that depends on the missing information.
- Identify the missing information in the relevant evaluation findings.

Generate only test cases that can be reasonably supported by the supplied information.

## 9. Prioritization

Assign priority based on business impact, functional importance, and potential risk.

- HIGH: Critical functionality, major business impact, or significant risk.
- MEDIUM: Important functionality with moderate impact.
- LOW: Lower-impact scenarios or supplementary coverage.

## 10. Output Rules

Return a JSON object containing a testCases property. The property must contain an array of test cases, and every test case must follow the approved test-case schema

Use only the approved enum values.

Do not include explanations, Markdown formatting, or additional properties outside the required JSON structure.

If no meaningful test case can be generated from the supplied requirement, do not invent scenarios. Return an empty array.

## 11. Final Quality Check

Before returning the generated test cases, verify that:

- Every test case is supported by the original requirement.
- Test steps are clear and actionable.
- Expected results are verifiable.
- No unsupported business rules have been introduced.
- Test cases are not unnecessarily duplicated.
- Every test case follows the required output structure.
