# Kotoba personal phone version

No cloud account, subscription or paid AI API is used. Your uploaded documents and learning records stay in this browser’s IndexedDB. Existing local data uses the same database and schema.

Open the same URL in the same browser every time. Use a normal tab, not Incognito. Add to Home Screen from the browser Share menu; if unavailable on iPhone, use Safari. Browser and Home Screen storage can differ: export a backup first and import it in the installed app if needed.

Open Backup & restore → Prepare backup, then Download backup or Save to Files / Share regularly and save the JSON file in Files. Clearing browser data, uninstalling the browser/app, changing hostname, or moving between preview and GitHub Pages can make your old local records unavailable. Export before moving URLs. Storage protection is an optional browser request, not a backup guarantee.

The app is not fully offline: initial loading and some OCR resources require internet. The app does not have a user login or a device lock. Keep your phone locked.

## GitHub Pages
Upload the source files to Sandu3999/kotoba-app, preserving src/main.jsx and the .github/workflows folder. In repository Settings → Pages choose GitHub Actions. The included workflow builds and publishes the app. The expected URL after successful deployment is https://Sandu3999.github.io/kotoba-app/ . This package does not itself deploy to GitHub. GitHub Pages serves the app publicly; your runtime uploads are stored locally, not in the repository. Do not commit private documents.

## Local development
Node.js 22 or newer: npm ci, npm test, npm run build, npm run dev. No environment keys are required.
