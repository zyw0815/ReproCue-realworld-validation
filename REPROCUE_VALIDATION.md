# ReproCue release validation

This repository runs Angular RealWorld at upstream commit c6aff3856a8d4ef4dc35e37f4564f40d5ff3c9a6 and replays [upstream PR 311](https://github.com/realworld-apps/angular-realworld-example-app/pull/311), which changes article editing from POST to PUT.

The application source and its MIT license are retained. The test uses synthetic local user and article data. Playwright intercepts the backend API. A POST to the article update endpoint returns a validation error, and PUT succeeds.

The main branch adds Playwright 1.61.0, the README-style web server configuration, a self-contained acceptance test, and the unedited ReproCue v0.1.0-alpha.3 workflow templates. The app's peer dependency workaround is recorded in .npmrc. The application change replaces the upstream editor component with the file from PR 311. Acceptance-test refinements on the fix branch isolate external fonts and wait for the complete error text. ReproCue replays that same test file unchanged on both revisions.

Apply the reprocue label to the fix PR, inspect the evidence artifact, and approve its successful run using Publish ReproCue report on the main branch.
