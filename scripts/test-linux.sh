#!/usr/bin/env bash
# Runs the unit and browser tests on Linux, in the Playwright image the deploy workflow's
# browsers match, so a failure seen on GitHub can be reproduced here before pushing.
# Needs Docker running. Arguments go to `playwright test`, e.g.:
#   npm run test:linux                          everything
#   npm run test:linux -- tests/e2e/airport     one folder
#   npm run test:linux -- --project=desktop     Chrome only
# @spec DEPLOY-LOCAL-001, DEPLOY-LOCAL-002
set -euo pipefail

cd "$(dirname "$0")/.."
version=$(node -p "require('./node_modules/@playwright/test/package.json').version")
image="mcr.microsoft.com/playwright:v${version}-noble"

# The repository is mounted read-only and copied inside, without this machine's installed
# packages or build output, which are built for macOS.
docker run --rm --ipc=host -e CI=1 -v "$PWD":/src:ro "$image" bash -c '
  set -e
  mkdir -p /work && cd /src
  tar --exclude=node_modules --exclude=dist --exclude=.astro --exclude=test-results --exclude=playwright-report -cf - . | (cd /work && tar xf -)
  cd /work
  npm ci --no-audit --no-fund --loglevel=error
  npm test
  npm run build
  npx playwright test "$@"
' bash "$@"
