# Cave Viewer — Nextcloud Plugin Plan

The viewer itself (three.js, parsers, message API) lives in the [cave-viewer](https://git.tsaro.io/Riesending/cave-viewer) repository. This app only connects it to Nextcloud. How it works is in `README.md`, what was done in `PROGRESS.md`.

## Workflow

1. `npm run build`, `./start.sh`, `npm test`; fix failures before continuing.
2. Add an entry to `PROGRESS.md` and update this plan.
3. Commit with a conventional message (`feat:`, `fix:`, …).

## Done

- [x] Opens `.3d` and `.lox` from Files, also behind public links
- [x] Tested in Nextcloud 35 (Docker)

## Open

- [ ] Test in Nextcloud 33 and 34 (allowed in `info.xml`, not tried)
- [ ] Test on the real server, behind its proxy
- [ ] Next and previous survey in a folder
- [ ] Preview pictures in the file list
- [ ] Translations; signing for the app store
