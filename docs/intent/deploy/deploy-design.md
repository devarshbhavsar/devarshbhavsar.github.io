---
parent: high-level-design
prefix: DEPLOY
---

# Build and deploy

## Context and Design Philosophy

The site is published to GitHub Pages by a GitHub Actions workflow, `.github/workflows/deploy.yml`, from the repository `devarshbhavsar.github.io`, which Pages serves at `https://devarshbhavsar.github.io/` (`../../high-level-design.md § Key Design Decisions`). Everything here runs on GitHub's free tier for public repositories, so publishing costs nothing.

The workflow publishes only what has passed the site's tests. A push that breaks the journey leaves the last good version live rather than replacing it.

## The workflow

The workflow runs on every push to `main`, and can also be started by hand from the repository's Actions tab (useful for the first publish, or to republish without a new commit). It has two jobs.

**Build**, on GitHub's Ubuntu runner:

1. Check out the pushed commit and set up Node 26 with npm's cache.
2. Install exactly the locked dependencies (`npm ci`).
3. Run the unit tests (`npm test`).
4. Build the site (`npm run build`) into `dist/`.
5. Install Playwright's Chromium and WebKit browsers, then run the browser tests (`npx playwright test`), both the desktop project and the Safari-engine project. In this workflow Playwright serves the `dist/` already built instead of building again, so the files the browser tests check are the files that get published.
6. Upload `dist/` as the Pages artifact.

**Deploy** runs only when build succeeds. It publishes the uploaded artifact to Pages, and the run shows the live address.

A failure in any step stops the run before the deploy job, and the site already live stays as it was. When the browser tests fail, the run keeps their HTML report for a week, downloadable from the run's page, to show which test failed and why.

**Scrollbars as visitors see them.** The desktop project runs Chromium with its page scrollbar shown. Headless Chromium hides scrollbars by default, yet on Linux it still keeps their room empty beside the page, a state no visitor's browser is ever in: the page would be laid out in less width than the browser reports. Shown, the scrollbar takes its room as it does in Chrome on Windows and Linux, so the tests check the layout those visitors get (`../visual-design/visual-design-design.md § The screen`). On macOS the scrollbar floats over the page either way, so the tests there check the layout Mac and phone visitors get.

**Retries.** In the workflow, a failing browser test is run up to two more times before it counts as failed. Some journey tests time scroll-driven animation, and a shared runner's load can make one miss its timing once. A test that fails all three times still stops the publish. On Devarsh's machine tests are not retried, so a flaky test still shows there.

**One publish at a time.** Runs share one concurrency group. A run started while another is publishing waits for it rather than cancelling it, so a half-finished publish never happens; when several are waiting, only the newest still runs.

**Permissions.** The workflow's token can read the repository and write to Pages, and nothing else.

## Running the tests on Linux locally

`npm run test:linux` (`scripts/test-linux.sh`) runs the unit tests, the build and the browser tests inside Microsoft's Playwright image for the installed Playwright version, an Ubuntu image with the same browsers the workflow installs. A failure seen in the workflow can be reproduced and fixed on Devarsh's Mac before pushing. It copies the repository into the container, leaving out installed packages and build output, which are built for macOS, and installs them again there; it sets `CI`, so retries and the server behave as in the workflow. Arguments are passed to `playwright test`, so one folder or one project can be run. It needs Docker running.

## Pages setup

Once, in the repository's Settings → Pages, the source is set to "GitHub Actions". Without it, the deploy job fails. No other setting is needed: the repository name puts the site at the root address, and the build's `site` setting (`astro.config.mjs`) already names that address.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| Tests before publishing | Unit and browser tests must pass, or nothing is published. | Build and publish without tests; run the tests in a separate workflow that does not gate the publish. | A broken journey going live is the worst outcome for a portfolio a recruiter may open at any time. The cost is a few extra minutes per push, which the free tier covers. |
| Which browser tests | Both projects, desktop Chromium and the Safari-engine laptop tests. | Desktop only. | The Safari project exists because Safari rounds scroll positions differently and broke the laptop zoom; leaving it out would let that break ship. |
| Test the published build | Playwright serves the `dist/` the workflow built, rather than building again. | Let Playwright's server build its own copy, as on Devarsh's machine. | One build means the tested files and the published files are the same files, and the run is shorter. |
| Retry flaky browser tests | Up to two retries, in the workflow only. | No retries; retries everywhere. | Without retries, one mistimed scroll on a busy runner blocks a good publish; retries on Devarsh's machine would hide flakiness Devarsh should see. A real break fails every attempt and still blocks. |
| Overlapping runs | Wait for the publish in progress; skip the older of several waiting runs. | Cancel the run in progress. | Cancelling mid-publish can leave Pages in a failed state; the newest waiting run carries every earlier commit anyway. |
| How Pages is published | GitHub's own Pages actions (upload artifact, deploy). | A `gh-pages` branch written by a third-party action. | GitHub's actions need no extra branch and no third-party code with write access to the repository. |
| Scrollbars in the browser tests | The desktop project shows Chromium's scrollbar. | Headless Chromium's default of hidden scrollbars; overlay scrollbars on Linux. | Hidden scrollbars on Linux keep their room empty, so the page and the browser disagree about the screen's width and centering tests fail for a reason no visitor meets. Overlay scrollbars could not be turned on in Linux headless Chromium. Shown scrollbars are what Windows and Linux visitors have. |
| A Linux run on Devarsh's machine | A script that runs the tests in Playwright's Ubuntu image under Docker. | Pushing to find out; a Linux virtual machine. | The workflow's runner is Linux, and macOS hides differences such as scrollbar room. The image matches the workflow's browsers, needs no setup beyond Docker, and leaves the Mac's own install alone. |
| Node version | Node 26, set in the workflow. | The newest Node at each run; a version file read by the workflow. | A fixed version keeps the build the same as on Devarsh's machine, which runs Node 26, and meets Astro's requirement. |

## Open Questions & Future Decisions

- None.
