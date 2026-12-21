# Repository Guidelines

## Code organization

Start at src/main.tsx for navigation and the study planner. Keep reusable React UI in src/components/ and data validation and calculations in src/utils/. Put component styles next to the component and shared styling in src/bloom.css or src/index.css. Keep the site usable without a backend, credentials or a sibling repository.

## Local development

Use Node 22.18 or later in the 22 series. Install dependencies with npm ci --ignore-scripts. Start Vite with npm run dev. Run npm run build for TypeScript checks and the static bundle, then npm run preview to inspect it.

## Style and privacy

Use two spaces, PascalCase component names and camelCase helpers. Validate imported files before replacing a journal. Keep personal data in memory and use synthetic fixtures. Never commit student exports, credentials or deployment tokens.

## Verification

Run npm test for planner, workout and journal checks. Add focused cases under tests/ for invalid records and boundary values. After building, run npm run test:browser with Chrome installed. Check narrow screens and keyboard navigation when changing controls. Verify downloads and Clear session after storage changes.

## Contributions

Use concise imperative commit subjects. Describe the student-facing change, related issues and checks performed in each pull request. Attach anonymized screenshots for visual changes. Keep Amplify settings in amplify.jsonc and review hosting changes separately from application changes.
