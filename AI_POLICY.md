# AI Contribution Policy

CollabAI welcomes responsible use of AI-assisted development tools, including code assistants, chatbots, and automated code-generation tools. AI tools may help contributors understand the codebase, explore solutions, write tests, improve documentation, and debug issues. They do not replace contributor judgement or review.

## 1. Allowed use

Contributors may use AI tools to:
- Explain unfamiliar code, APIs, and concepts.
- Brainstorm implementation approaches and identify edge cases.
- Draft or refactor code, tests, comments, and documentation.
- Help diagnose errors and improve test coverage.

Using an AI tool is optional. Contributions are evaluated on their quality and compliance with the project requirements, not on whether AI was used.

## 2. Contributor responsibility

The person submitting a contribution is responsible for everything in the pull request, including AI-generated or AI-suggested content. Before opening a pull request, contributors must:

- Read and understand the submitted changes well enough to explain and maintain them.
- Check that the solution addresses the linked issue and follows the existing project architecture.
- Run relevant tests, linters, formatters, and builds where available; report checks that could not be run.
- Review generated code for correctness, security, privacy, performance, accessibility, and maintainability.
- Remove inaccurate claims, unused code, unnecessary dependencies, and unsupported assumptions.
- Ensure the contribution does not copy material in a way that violates another person's licence or rights.

Do not submit unreviewed AI output or claim that tests passed when they were not run.

## 3. Disclosure in pull requests

Disclose substantial AI assistance in the pull request description. A short note is sufficient. For example:

> AI assistance: I used [tool] to help draft [specific part]. I reviewed and tested the changes and take responsibility for the submitted code.

Mention the tool and the parts it helped with. If AI was used only for minor spelling or grammar suggestions, disclosure is not required. Do not include private prompts, account details, or confidential information in the disclosure.

## 4. Privacy and secrets

Never paste or upload the following into an AI tool unless you have explicit permission and the tool is approved for that data:

- API keys, passwords, access tokens, private keys, or database connection strings.
- Private user data, personal information, or confidential project information.
- Non-public security reports or vulnerability details.

Use placeholder values in prompts and examples. Do not commit secrets, even if an AI tool suggests doing so. Report any accidentally exposed secret promptly and rotate it.

## 5. Security and dependency review

AI suggestions can be incorrect or insecure. Contributors must independently review:
- Authentication, authorization, input validation, and data-access logic.
- SQL queries, file handling, network requests, and WebSocket permissions.
- New packages, licences, maintenance status, and known vulnerabilities.
- Error messages and logs to ensure they do not expose secrets or sensitive data.

Do not introduce a dependency or change a security-sensitive flow solely because an AI tool recommended it.

## 6. Reviews and project standards

AI-assisted contributions follow the same issue, branch, testing, code-style, and pull-request process as all other contributions. Maintainers may ask for clarification, revisions, additional tests, or removal of AI-generated content that is incorrect, unmaintainable, unsafe, or outside the issue scope.

Reviewers should assess the submitted work on its merits and should not reject a contribution solely because AI assistance was used.

## 7. Questions

If you are unsure whether a particular AI-assisted contribution is appropriate, ask in the project's public discussion channel before submitting it. Do not share confidential information when asking for help.

---

This policy applies to all contributions to CollabAI. It may be updated by project maintainers as project requirements and applicable programme rules evolve.
