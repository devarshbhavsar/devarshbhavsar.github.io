# Build and deploy — EARS Specs

Design: `deploy-design.md`. "The deploy workflow" is `.github/workflows/deploy.yml`. "The browser tests" are the Playwright tests in `tests/e2e`, both the desktop and the Safari-engine projects; "the unit tests" are the vitest tests in `tests/unit`.

## Publishing

- [x] **DEPLOY-PUB-001**: When a commit is pushed to the `main` branch, the deploy workflow shall build the site from that commit and publish the build to GitHub Pages.
- [x] **DEPLOY-PUB-002**: The deploy workflow shall be startable by hand, building and publishing the latest commit on `main`.
- [x] **DEPLOY-PUB-003**: The deploy workflow shall publish the same `dist/` build the browser tests ran against.
- [x] **DEPLOY-PUB-004**: While a run of the deploy workflow is publishing, the deploy workflow shall let it finish rather than cancel it for a later run.
- [x] **DEPLOY-PUB-005**: The deploy workflow shall run with permission only to read the repository and to write to GitHub Pages.

## Tests gate the publish

- [x] **DEPLOY-GATE-001**: If any unit test fails, then the deploy workflow shall not publish.
- [x] **DEPLOY-GATE-002**: If any browser test fails, then the deploy workflow shall not publish.
- [x] **DEPLOY-GATE-003**: While running in the deploy workflow, the browser tests shall retry a failing test up to two more times before counting it as failed.
- [x] **DEPLOY-GATE-004**: While running outside the deploy workflow, the browser tests shall not retry a failing test.
- [x] **DEPLOY-GATE-005**: If the browser tests fail in the deploy workflow, then the deploy workflow shall keep their HTML report, downloadable from the run, for seven days.
- [x] **DEPLOY-GATE-006**: The browser tests' desktop project shall run Chromium with its page scrollbar shown.

## Running the tests on Linux locally

- [x] **DEPLOY-LOCAL-001**: When Devarsh runs `npm run test:linux` with Docker running, the project shall run the unit tests, the build and the browser tests inside the Playwright Ubuntu image whose version matches the installed Playwright.
- [x] **DEPLOY-LOCAL-002**: When `npm run test:linux` is given arguments, the project shall pass them to `playwright test`.
