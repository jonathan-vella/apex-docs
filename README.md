# APEX documentation

Fumadocs and Next.js static documentation site for the four-package [APEX v1.9.0 plugin set](https://github.com/jonathan-vella/apex-plugins), served at `https://apexops.pro`.

The maintained docs target the v1.9.0 contract merged in `jonathan-vella/apex`. The Architecture Explorer, published schemas, and source review record remain pinned to the last published `apex-plugins` tag until v1.9.0 is available there.

The legacy Astro Starlight site is preserved on the `legacy-astro` branch and `legacy-astro-final` tag, and its import provenance remains recorded in [migration-source.json](migration-source.json).

## Build and test

### Local toolchain

Requires Node.js 24+ and npm:

```bash
npm ci
npm run typecheck
npm run build
npm run check:links
npx playwright install --with-deps chromium
npm run test:browser
```

Start the local development server on port 3000:

```bash
npm run dev
```

Preview the static export (`out/`) on port 4321:

```bash
npm run preview
```

### VS Code dev container on WSL x86-64

Clone this repository into the WSL Linux filesystem (for example `~/src/apex-docs`, not `/mnt/c`), open the folder through VS Code's WSL extension, and run **Dev Containers: Reopen in Container**. The container forwards ports `3000` (`npm run dev`) and `4321` (`npm run preview`) and includes Chromium for Playwright verification.

## Syncing from `jonathan-vella/apex-plugins`

The site pins an annotated release tag and peeled commit SHA in [apex-source.json](apex-source.json).

- Regenerate `public/architecture-explorer-graph.json` from the pinned tag:
  ```bash
  npm run explorer:generate
  ```
- Discover the latest semver tag on `jonathan-vella/apex-plugins`, update `apex-source.json`, ingest the `apex`, `apex-diagrams`, `apex-rfi-rfp`, and `apex-ops` trees, sync all `public/schemas/*.schema.json` files, and regenerate the Explorer graph:
  ```bash
  npm run source:sync
  ```

The generated source pin in `apex-source.json` and the manual guidance review record in `docs-review.json` are separate. Automated pin updates in `.github/workflows/update-source.yml` update `apex-source.json`, `public/architecture-explorer-graph.json`, and `public/schemas/`, and never advance `docs-review.json`. Update `docs-review.json` only after reviewing the documentation prose against the new plugin tag.

## Writing documentation

Before finishing changes to `content/docs/`, `README.md`, reader-facing component text, or PR descriptions, apply `.github/skills/unslop/SKILL.md`.

- Verify technical claims against the pinned `jonathan-vella/apex-plugins` tag in `apex-source.json`.
- Preserve published routes, heading anchors, redirect targets in `scripts/redirects.mjs`, `migration-source.json`, and imported assets under `public/downloads/` and `public/images/`.
- `npm run check:links` validates internal links and fragments across the static export (`out/`).
- `npm run test:browser` runs Playwright smoke, redirect, search, Explorer, and axe accessibility checks in light and dark themes.

<a id="hosting-cutover"></a>

## Publishing

GitHub Pages serves `https://apexops.pro` through `.github/workflows/pages.yml` when the `DOCS_PUBLISH_ENABLED` repository variable is `true`. Local builds do not publish the site.
