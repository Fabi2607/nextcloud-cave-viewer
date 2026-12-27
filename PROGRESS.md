# Progress Log

## 2026-12-27 — Build on Forgejo

Added `.forgejo/workflows/build.yml`: installs, builds and uploads `caveviewer.tar.gz`. `cave-viewer` now comes over HTTPS, as in `therion-vscode-plugin`, so the runner needs no key. The browser tests stay local, as they need a Nextcloud.

## 2026-12-27 — Works in Nextcloud 35

First live test, against Nextcloud 35 in Docker. The version of May could not work there, so the integration was rewritten:

- **Page refused:** `@NoCSRFRequired` and `@NoAdminRequired` stood above `distDir()` instead of `page()`.
- **Vue:** Nextcloud's Viewer app is still built with Vue 2; the handler rendered with Vue 3. The app now shows the viewer in a layer of its own and does not depend on the Viewer app.
- **File types:** the repair steps wrote Nextcloud's config and its own `mimetypelist.js`, through private classes. Survey files are now known by their ending, which needs neither and works at once for files that are there already.
- **Security policy:** the frame, the script and the walls worker are now allowed explicitly.

New: public links (folder or single file, without an account), progress while loading, messages when a file cannot be fetched, Back closes the viewer, browser tests in `e2e/`.

Measured on this computer: Riesending.lox (120 MB) and Untersberg.lox (123 MB) open in about 1 s from the local container.

If an earlier version was ever installed on a server, uninstall it there first: only its own uninstall step removes the file types it registered.

## 2026-05-04 — Phase 8: Packaging

Added `Makefile` to `nextcloud-cave-viewer`. `make package` runs `npm install` (which clones cave-viewer via the git dependency and triggers its `prepare` build), copies `dist/` alongside the app source, and produces `build/artifacts/caveviewer.tar.gz` (139 KB). The archive has `caveviewer/` as the top-level directory, ready for manual installation in NC's `apps/` directory.

`ViewerController::distDir()` now checks `dist/` at the app root first (packaged installs) then falls back to `node_modules/cave-viewer/dist/` (dev workflow).

`build/` is excluded via `.gitignore`.

## 2026-05-04 — Phase 8: dist bundle wiring

Added `package.json` with cave-viewer as a git+ssh dependency (`git+ssh://forgejo@git.tsaro.io/Riesending/cave-viewer.git`). Running `npm install` clones cave-viewer, triggers its `prepare` script (`npm run build`), and the built `dist/` lands in `node_modules/cave-viewer/dist/` — same pattern as `therion-vscode-plugin`.

Updated `ViewerController.php` to read from `node_modules/cave-viewer/dist/` (both `page()` and `asset()`).

## 2026-05-04 — Phase 8: Viewer handler

**`appinfo/routes.php`**: two routes — `GET /viewer` (serves the HTML page) and `GET /viewer/assets/{name}` (serves JS assets).

**`lib/Controller/ViewerController.php`**:
- `page()`: reads `dist/index.html`, rewrites Vite's absolute `src="/assets/..."` path to the NC app route URL via `IURLGenerator`, returns it as `text/html`. Returns a helpful 404 if `dist/` hasn't been copied yet.
- `asset($name)`: validates the filename (no path traversal), serves `dist/assets/{name}` with a one-year immutable cache header.

**`js/viewer.js`**: registers with `OCA.Viewer.registerHandler` for both MIME types. The Vue component (built with `window.Vue` globals — no build step needed) creates an iframe, kicks off the file fetch and the iframe load in parallel via `Promise.all`, then postMessages `load-file` with the ArrayBuffer once both are ready. Uses `window.location.origin` as the postMessage target to stay same-origin.

## 2026-05-04 — Phase 8: MIME type registration

Added `appinfo/mimetypemapping.json`:
- `.3d` → `application/x-survex-3d`
- `.lox` → `application/x-therion-lox`

> This was later superseded — see the repair-step migration entry below.

## 2026-05-04 — Phase 8: App scaffold

Created the app skeleton:

- `appinfo/info.xml`: app manifest — id `caveviewer`, targets Nextcloud 28–30, AGPL-3.0-or-later.
- `appinfo/bootstrap.php`: returns `Application::class` so Nextcloud picks up the bootstrap entry point.
- `lib/AppInfo/Application.php`: `IBootstrap` implementation that listens for `LoadAdditionalScriptsEvent` and injects `js/viewer.js` only when the Files app loads — avoids adding the script globally on every page.

---

## 2026-05-04 — Fix: MIME type repair-step migrations

Replaced `appinfo/mimetypemapping.json` with proper `IRepairStep` migrations because Nextcloud does not read the JSON file at runtime (only the `occ` tooling does).

Added three classes under `lib/Migration/`:
- `MimeTypeBase`: shared `EXT_MIME_MAP` (`3d`/`lox` → their MIME strings) and helpers for patching `mimetypemapping.json` and `mimetypealiases.json` in the config directory.
- `MimeTypeInstall`: writes mappings to the filecache (`mimeTypeLoader->updateFilecache`) and to `config/mimetypemapping.json`/`mimetypealiases.json`, then regenerates the JS MIME map.
- `MimeTypeUninstall`: removes the mappings on app removal.

Both repair steps are registered in `Application.php` via `IRegistrationContext::registerRepairStep`.

**Decision:** `mimetypemapping.json` in `appinfo/` was kept as a hint for tooling but the authoritative registration is now the repair step.

## 2026-05-04 — Fix: Vite IIFE build for viewer handler

Replaced the hand-written `js/viewer.js` (global-Vue script) with a proper Vite build (`src/viewer.js` → `js/viewer.js`).

`vite.config.mjs`: IIFE format, external `vue` (mapped to `window.Vue`) and `@nextcloud/router` (mapped to `window.OC.generateUrl` wrapper). `define: { 'process.env.NODE_ENV': '"production"' }` prevents runtime errors from bundled libraries that reference `process.env`.

The source `src/viewer.js` is now a proper Vue 3 SFC-less component using the Composition API (`defineComponent`, `h`, `onMounted`, `ref`) and `generateUrl` from `@nextcloud/router`.

## 2026-05-04 — Fix: OCA.Viewer pre-registration queue

Handled the race condition where `OCA.Viewer` might not exist yet when `viewer.js` runs.

Switched from a bare `OCA.Viewer.registerHandler(...)` call to checking `OCA.Viewer` first and otherwise pushing onto the `window._oca_viewer_handlers` pre-registration queue that Nextcloud's Viewer app drains on load.

Later reverted to the simple `if (OCA.Viewer)` guard after confirming that the Files app always loads the Viewer app before injecting app scripts — the queue pattern was unnecessary complexity.

## 2026-05-04 — Fix: emit update:loaded to dismiss viewer spinner

The Nextcloud Viewer app shows a loading spinner until the component emits `update:loaded`. Added `emit('update:loaded', true)` in the `finally` block of `onMounted` so the spinner is always dismissed — even if the file fetch or iframe load fails.
