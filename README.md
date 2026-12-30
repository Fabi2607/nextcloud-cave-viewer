# Cave Viewer for Nextcloud

Opens Survex `.3d` and Therion `.lox` surveys in Nextcloud's Files with a click, in 3D. It also works behind public links, for people without an account. It only reads files.

```sh
npm install         # also fetches and builds the viewer (cave-viewer)
npm run build       # builds the app into build/caveviewer
./start.sh          # a Nextcloud with it, at http://localhost:8089 (Docker): anna/cave-viewer-anna
npm test            # browser tests against that Nextcloud
npm run package     # build/caveviewer.tar.gz
docker rm -f caveviewer-nextcloud && docker volume rm caveviewer-nextcloud   # removes it with all its files
```

After another build, reload the page: the container shows `build/caveviewer` as it is.

## Installing on a server

Every push to `main` and every tag `v…` is built on Forgejo (`.forgejo/workflows/build.yml`); the package is under Actions, in the run's artifacts, as a zip file with `caveviewer.tar.gz` in it.

For Nextcloud 33 to 35 (tested with 35). Unpack `caveviewer.tar.gz` into `custom_apps` (or `apps`), then enable “Cave Viewer” under Apps, or with `occ app:enable caveviewer`.

## A newer viewer

`npm update cave-viewer`, then raise `<version>` in `appinfo/info.xml` and build.

## Bugs and changes

Please report bugs [on GitHub](https://github.com/Fabi2607/nextcloud-cave-viewer/issues). The repository there is a copy of [the one on Forgejo](https://git.tsaro.io/Riesending/nextcloud-cave-viewer), which overwrites it: changes are merged on Forgejo.

## Releasing

Push a tag `v…`: Forgejo builds the package and makes the release. `npm run release` then signs it on your computer and enters it in the Nextcloud app store. [RELEASING.md](RELEASING.md) describes every step.

## How it works

- `src/files.js` adds “Open in Cave Viewer” to Files, for the endings `.3d` and `.lox`.
- `src/overlay.js` fetches the file, shows the viewer in a frame over Files, and hands it the file by message (“Host API” in cave-viewer's `CLAUDE.md`).
- `lib/Controller/PageController.php` is the page in that frame. It holds no data, so it is public.
- `scripts/assemble.mjs` puts the app together from this repository and the built viewer.

## Licence

[AGPL-3.0-or-later](LICENSE), as the app contains parts of Nextcloud’s own packages. The viewer itself, cave-viewer, is under the MIT licence.
