# Cave Viewer — Nextcloud Plugin Plan

A Nextcloud Files app viewer plugin that previews Survex `.3d` and Therion `.lox` cave survey files using the [cave-viewer](https://git.tsaro.io/Riesending/cave-viewer) iframe bundle.

The viewer itself (Three.js, parsers, postMessage API) lives in the `cave-viewer` repo. This plugin only handles the Nextcloud integration layer: MIME registration, routing, and the Vue component that hosts the iframe.

---

## Development Workflow

After completing any meaningful unit of work:

1. **Progress log** — append an entry to `PROGRESS.md`.
2. **Build & test** — run `make package`; fix failures before continuing.
3. **Update this plan** — tick off completed items; adjust if scope changed.
4. **Commit** — `phase 8: <short description>` or `fix: <short description>`.

---

## Phase 8 — Nextcloud Plugin

### 8.1 — App scaffold

- [x] `appinfo/info.xml`: app manifest — id `caveviewer`, targets NC 28–30, AGPL-3.0-or-later
- [x] `appinfo/bootstrap.php`: returns `Application::class`
- [x] `lib/AppInfo/Application.php`: `IBootstrap` — registers repair steps and viewer script

### 8.2 — MIME type registration

- [x] `lib/Migration/MimeTypeBase.php`: shared map `{3d → application/x-survex-3d, lox → application/x-therion-lox}`
- [x] `lib/Migration/MimeTypeInstall.php`: repair step — writes to filecache, `mimetypemapping.json`, `mimetypealiases.json`, regenerates JS
- [x] `lib/Migration/MimeTypeUninstall.php`: cleanup repair step on app removal
- [x] Registered as `IRepairStep` so NC runs them on install/upgrade

> **Note:** PLAN originally called for `appinfo/mimetypemapping.json`; NC ignores that file at runtime. Repair-step migrations are the correct approach.

### 8.3 — Routing and asset serving

- [x] `appinfo/routes.php`: `GET /viewer` (HTML page) and `GET /viewer/assets/{name}` (JS assets)
- [x] `lib/Controller/ViewerController.php`:
  - [x] `page()`: reads `dist/index.html`, rewrites `/assets/…` → NC app route URL; 404 if `dist/` missing
  - [x] `asset($name)`: path-traversal check; serves with `Cache-Control: immutable, max-age=31536000`
  - [x] `distDir()`: checks `dist/` at app root first (packaged), falls back to `node_modules/cave-viewer/dist/` (dev)

### 8.4 — Viewer Vue component and handler

- [x] `src/viewer.js` (Vite IIFE build, output → `js/viewer.js`):
  - [x] `CaveViewerComponent`: Vue 3 component — creates iframe, fetches file and waits for iframe load in parallel via `Promise.all`, postMessages `load-file`
  - [x] Emits `update:loaded` after load (or on error) to dismiss the NC Viewer spinner
  - [x] Registers with `OCA.Viewer.registerHandler` for both MIME types
- [x] `vite.config.mjs`: IIFE format, `process.env.NODE_ENV` replaced at build time, Vue and `@nextcloud/router` externalised as globals

### 8.5 — Build and packaging

- [x] `package.json`: `cave-viewer` as git+ssh dependency; `npm install` triggers `prepare` → builds `dist/`
- [x] `Makefile`: `make package` runs `npm install`, copies `dist/`, creates `build/artifacts/caveviewer.tar.gz` (~139 kB)
- [x] `.gitignore`: excludes `node_modules/`, `dist/`, `build/`

### 8.6 — Integration test

- [ ] Test against a local Nextcloud dev instance (Docker)

**Exit criteria:** Clicking a `.3d` or `.lox` file in the Nextcloud Files app opens the 3D viewer in the preview panel; MIME icons appear correctly.

---

## Status

All implementation steps complete. Pending: live test on a Nextcloud instance (Docker dev setup or NC 28+ server).
