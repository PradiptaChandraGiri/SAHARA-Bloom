# SAHARA Bloom

[Open the live app on AWS Amplify](https://sahara-bloom.amplify.app/) · No sign-in required.

Try **Study** with 20 minutes and low energy. Complete one step, check the remaining minutes and download the plan.

A university student can use Bloom to plan a short study session between classes, keep a mood or movement journal and find support. The app runs in a browser without an account or database.

## Try it

Choose **Study**, set a time budget, choose an energy level and select **Write**. Mark a step complete and download the remaining checklist. In **Journal**, download the fictional CSV and import it under **Import daily totals**. Open the weekly report and review the example.

Entries stay in memory. Refreshing or choosing **Clear session** clears the journal and the plan. Downloads remain on the device. Use fictional records on shared computers. The app does not diagnose conditions, monitor emergencies or sync wearable accounts.

## Run locally

Use Node.js 22.18 or newer in the 22 series and npm. No environment secrets are required.

```sh
npm ci --ignore-scripts
npm run dev
```

## Build and test

```sh
npm test
npm run build
npm run test:browser
npm run preview
```

The build checks TypeScript and writes static assets to dist/. The browser suite needs Google Chrome and a free port 4178. It exercises mobile and desktop views, CSV validation, privacy, downloads and deep links. Set BLOOM_URL to a deployed HTTPS root to run the same checks against a preview.

## Hosting

Use the repository root and amplify.jsonc for AWS Amplify. The default Vite build produces Bloom. Use /index.html as the fallback for client routes. Hosting is configured independently of the original SAHARA site.

## Origin and license

Bloom is an independent derivative of the [SAHARA student platform](https://github.com/PradiptaChandraGiri/SAHARA). Its starting point was [the Bloom edition at fef149f](https://github.com/PradiptaChandraGiri/SAHARA/commit/fef149f97e1732a3e4a8bd77e5da466de71aad8a). This repository maintains its own React entry point, journal, study planner and tests. The original backend, models, authentication and native apps remain in SAHARA.

Released under the [MIT License](LICENSE). Credit to the SAHARA contributors.
