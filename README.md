# SAHARA Bloom

[Open the live app on AWS Amplify](https://sahara-bloom.amplify.app/) · No sign-in required.

Try **Study** with 20 minutes and low energy. Complete one step, check the remaining minutes and download the plan.

A university student can use Bloom to plan a short study session between classes, keep a mood or movement journal and find support. The app runs in a browser without signing in. Private history requires the optional Amplify backend.

## Try it

Choose **Study**, set a time budget, choose an energy level and select **Write**. Mark a step complete and download the remaining checklist. In **Journal**, download the fictional CSV and import it under **Import daily totals**. Open the weekly report and review the example.

Guest entries stay in memory. Signed-in students can explicitly save a 1–10 self-rating or a study backup to AWS. Study backups include classes, exams, assignments and recall cards. Keep health information out of study fields. Delete saved rows separately and sign out on shared devices. Refreshing or choosing **Clear session** clears the journal and the plan. Downloads remain on the device. Use fictional records on shared computers. The app does not diagnose conditions, monitor emergencies or sync wearable accounts.

## Student tools

- On Today, add a dated exam. Review dates are suggestions at 14, 7, 3 and 1 days before the exam. Walking time reduces available study time. Pin an assignment to prioritize it.
- In Study, practise recall and choose a next review. These intervals are defaults. See the [learning techniques review](https://pubmed.ncbi.nlm.nih.gov/26173288/).
- Download study data before leaving, or use Journal → Private history to save and restore a backup. Restoring replaces the study list and deck. Neither method saves attempts or active progress. Delete cloud backups separately.
- Study reminders export an ICS alarm for a calendar app. WhatsApp opens a draft that you send yourself.
- Support includes an in-person counselor worksheet. It never gives another account access. End and clear the meeting before leaving.
- The sleep reflection uses the latest recorded week, excluding missing days. Its two-hour range prompt is a design choice. See [CDC sleep habits](https://www.cdc.gov/sleep/about/index.html).

Keep SQL migration line endings as checked out by Git. AWS verifies each applied file byte for byte.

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
## Anxiety scenarios and privacy

Only three fictional scenarios are published. The original model weights and private dataset are excluded. Using the original Python model on one million supplied rows yielded a mean absolute error of 0.779 and 77.0% agreement with score bands. It recognized only 2,728 of 25,209 high-band rows. Unknown training overlap, continuous input ratings and unverified label provenance preclude claims of clinical validity. See anxiety-report.json.

For offline reproduction use Python with scikit-learn==1.8.0, numpy, pandas and joblib. Only use the matching trusted originals.

    python tools/benchmark.py ../SAHARA-main/sahara_backend/models/final_anxiety_model.pkl ../student_mental_health_burnout_1M.csv
    python tools/export_model.py ../SAHARA-main/sahara_backend/models
    node tools/scenarios.mjs

The browser reads precomputed examples. No score is saved to cloud history. The optional history panel uses the Amplify Gen 3 backend URL and publishable key injected at build time. Without those variables the guest experience remains available. The migrations restrict reads and deletes to each owner. The check-in table accepts a rating and the academic table accepts a snapshot up to 750,000 bytes. Use synthetic data during testing. The preview privacy test creates and removes temporary accounts and must only be run with permission.

## Offline research tools

Use the Python dependencies above and a trusted SAHARA models folder. Keep input files outside this repository. Use fictional records during development.

    python tools/evaluate.py ../SAHARA-main/sahara_backend/models anxiety ../anx-template.csv --template
    python tools/evaluate.py ../SAHARA-main/sahara_backend/models anxiety ../holdout.csv
    python tools/evaluate.py ../SAHARA-main/sahara_backend/models dropout ../academic.csv

Use dropout instead of anxiety to create the second template. Supply all columns in training units. Remove target for dropout inference or supply Dropout, Enrolled or Graduate for evaluation. Anxiety target must be an independently observed score on the training scale. Check for overlap with training students before running. The evaluator checks shape and numeric completeness, not provenance or code ranges. Do not use results for enrollment or access decisions.

    python tools/health_import.py ../export.xml ../days.csv --source Watch
    python tools/health_import.py ../daily.json ../days.csv

Use separate new output paths. Use your actual Apple sourceName. Steps use start date, asleep intervals use end date. Only dates with both fields are included. Check totals against the phone, especially across midnight. Android expects a prepared JSON array like [{"date":"2026-01-01","steps":100,"sleepMinutes":450}]. This is a custom interchange format. Import days.csv under Journal. On supported browsers, Refresh from a local CSV reads a selected file while the tab is visible. Each changed, valid export replaces the local journal. Native health permissions and background phone sync are unavailable.

Session history contains scenarios, not a longitudinal clinical record. Clear profile removes the history. The counselor summary is a shared-screen view. WhatsApp opens a generic draft. No third party gets an automatic message. Production multi-user features require consent, authenticated access, per-user isolation, revocation, retention rules and integration tests.

## Academic progress experiment

Open Journal → Academic progress → Compare outcomes. Inputs represent completed semesters. This is unsuitable for entry-time predictions. The browser retrieves only the model. Do not use scores for decisions about individuals.

Realinho, V., Vieira Martins, M., Machado, J., & Baptista, L. (2021). [Predict Students’ Dropout and Academic Success](https://doi.org/10.24432/C5MC89). UCI Machine Learning Repository. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The dataset retains its own license. We trimmed a header, renamed Target for the offline evaluator, selected six inputs for the browser and trained new random forests.

Download the [original archive](https://archive.ics.uci.edu/static/public/697/predict+students+dropout+and+academic+success.zip) as ../uci697.zip. Use the verified SAHARA schema file. With the Python dependencies above, run from the repository root:

    python tools/train_dropout.py ../uci697.zip "../dropout_columns (2).pkl" ../uci-results
    python tools/evaluate.py ../SAHARA-main/sahara_backend/models dropout ../uci-results/academic.csv
    npm test
    npm run build
    npm run test:browser

The first command creates the normalized CSV, Python models, browser forest, reference cases and dropout-report.json. The second checks compatibility with the older model. Its 81.1% agreement across all rows may include training examples and is not a validation score.

The new models share one grouped holdout. Rows with identical six-field profiles stay together. Training used 3,539 records and testing used 885. Accuracy was 49.9% for the majority baseline, 79.9% for the full model and 77.9% for the browser model. The browser detected 235 of 284 dropout outcomes with 64 false positives. Only 37 of 159 enrolled outcomes were correctly identified. See the report for all three classes. These are internal results from one institution, not an independent university evaluation. Scores are uncalibrated.


## Release review

The two-account test in preview verified that each session showed only its own rating. Both fictional ratings and accounts were removed. This checks the tested paths only. A production privacy review and a retention policy are still needed before inviting students to share real health information.

The npm production audit flags [GHSA-q747-mqgr-4gh7](https://github.com/advisories/GHSA-q747-mqgr-4gh7) via the Amplify authentication client. Bloom enables email and password only. Do not add phone authentication without reviewing the upstream fix. No clinical claims or automated intervention are supported.

## Toolkit

Open **Toolkit → Lectures**. Paste a YouTube watch, share, Shorts or live link. On wide screens you can take notes alongside the player or switch to theater view. Leaving Lectures unloads the player. Playback depends on YouTube, connectivity, video restrictions and the owner's embed settings.

To create highlights, paste your own text or [show a transcript on YouTube](https://support.google.com/youtube/answer/15930243) and copy permitted text. Loading a TXT, WebVTT or SRT file starts extraction automatically. Bloom selects excerpts locally by vocabulary overlap and position. Check the wording, edit and export. Keyword prompts work best with English text. Bloom does not fetch or transcribe the audio. [YouTube caption downloads](https://developers.google.com/youtube/v3/docs/captions/download) require editing permissions. Use material you may reuse.

- **Replan** fits remaining work around scheduled events, walking buffers and deadlines. It does not update the original schedule.
- **Focus** keeps a countdown, distraction list and restart note.
- **Grades** models weighted scores and attendance with equal class weights. Verify institutional rules.
- **Money** divides a spending balance after commitments and reserves.
- **Ask for help** prepares private drafts for campus and career situations.
- **Discover** routes keyword requests to course links, B.Tech examples, public GitHub repository search, competitions, careers, funding or research. GitHub search sends the topic and filters when submitted and may hit [API limits](https://docs.github.com/en/rest/search/search). Review licensing and academic integrity rules before reuse. Event listings are a curated January 2027 selection from [MLH](https://www.mlh.com/seasons/2027/events). Check current deadlines with organizers. A reminder is a planner task, not registration.

Toolkit drafts clear on refresh. Only cards added to the deck and tasks added to Today are included when you explicitly save a study backup.

## Ask Bloom and opt-in reminders

Try “What is due?”, “Add lab report in 2 hours”, “Focus timer” or “Find GitHub projects for computer vision”. Review task details before confirming. This English assistant fits a small naive Bayes intent classifier to the original example phrases in src/utils/assistant.ts. Explicit routes handle task drafts and search. It has no privileged access to websites. Discovery uses existing public search tools and curated listings.

Greetings and built-in commands run without a model download. Under Journal → Private history, sign in and choose Manage memory to save or delete one private study note. Ask “What do you remember?” to read it. Cloudflare replies are disabled while the endpoint in Assistant.tsx is empty. Only configure the HTTPS /ask URL after verifying Workers Free and deploying cloudflare/wrangler.jsonc. Each request requires confirmation and sends only the typed question. Check generated answers. Browser speech recognition may send audio to a provider. Read-aloud uses an available local English voice. Speech and the motion sensor stop when the browser tab is hidden. Break reminders restart when the page becomes visible. Device stillness is a rough motion signal, not a measure of a student's activity or health. No background monitoring, GPS history or automatic external messages.

## Source review

Microsoft Defender reported no threats in the five supplied ZIPs and the companion APK. This is not a guarantee. Archive inspection found no path traversal entries, symbolic links or encrypted members. Archive instructions, installers and hooks were not executed.

- AgentScope (Apache 2.0) supplied the PipelineVoiceState type adapted in src/utils/voiceState.ts. See public/agentscope-license.txt. No AgentScope remote runtime is bundled.
- Apple Design Skill, Freefall, AI Agents for Beginners and ECC were reviewed as references. Their applications, scripts and models were not integrated or used for training.
- The companion source is in android-companion. The signing key is not in this repository.

## Study tutor

Open Toolkit → Tutor or ask Bloom to open the study tutor. Paste text, import TXT or Markdown up to 300,000 characters, or choose Study these notes in Tutor in the lecture notebook. If highlights exist, Bloom uses those alongside personal lecture notes. Otherwise it uses the transcript and personal notes.

The tutor searches locally by matching words. Line numbers point to the imported text. Enable Try first to write an answer before viewing matches. Local browser AI can explain the passages on supported devices with an available model. Check its answer against your source. Source notes and attempts clear on refresh. Cards you choose to save include the question and excerpt and can be included in a study backup.

## Find tools and events

Press Ctrl+K or Command+K, or use the magnifying glass. Search by tool, keyword or scheduled item, then use the arrow keys and Enter. Escape closes the search. The bell lists upcoming and overdue items, including tasks that need attention within 24 hours. It does not require notification permission.

On Today, select a date in the next seven days to check the schedule and prefill a new entry. Choose the date again to clear the selection. Desktop users can collapse the navigation sidebar. Smaller screens use a bottom navigation bar.

Motion Mini handles page transitions and respects reduced motion. Fraunces and Plus Jakarta Sans are bundled locally. See public/design-licenses.txt.
