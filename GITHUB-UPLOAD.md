# Upload the full source

For personal phone use, open your existing private Kotoba site. A GitHub upload is optional.

Extract the ZIP into a folder. Open the directory that contains `package.json` and `index.html`. The folders `src/`, `public/`, `scripts/`, `tests/` and `.github/workflows/` are at that same level. The React entry point is `src/main.jsx`.

To update your own GitHub repository, clone `https://github.com/Sandu3999/kotoba-app.git` into a new folder. Copy the extracted project contents into that clone, including `.github` and `.gitignore`. Keep `package.json` at the repository root.

```sh
npm ci
npm test
npm run build -- --base /kotoba-app/
git status
```

The package includes all six original study PDFs in `public/materials/`. People with access to the repository or its published site can open them. Files you import later on your phone stay in that browser.

When you choose to publish this source, commit the reviewed changes and push to `main`. In **Settings → Pages**, choose **GitHub Actions**. The **Deploy Kotoba to GitHub Pages** workflow builds the site. Its deployment step shows the site URL.

Use **Backup & restore → Export backup** to move your personal entries and reviews to a different browser or site address.
