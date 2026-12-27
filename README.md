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

## Publishing

In the [Nextcloud app store](https://nextcloudappstore.readthedocs.io/en/latest/developer.html). Once, and by a person, not a program:

1. An account at https://apps.nextcloud.com with a verified address. The name and address of the account become public with the next step.
2. “Submit app for review”: the app ID `caveviewer`, this repository, and “Generate key and CSR”. Put the key into `~/.nextcloud/certificates/caveviewer.key`, keep a copy in a safe place, and never commit it: with a new key, all earlier releases are deleted from the store.
3. When the certificate is approved, put it into `~/.nextcloud/certificates/caveviewer.crt`, and register the app in the store.

For each release:

1. Raise the version in `appinfo/info.xml` and `package.json` (`npm install` brings it into the lock file), describe it in `CHANGELOG.md`, and commit.
2. `./start.sh`, then `npm test`.
3. `npm run release` builds, signs and packs `build/release/caveviewer.tar.gz`. It uploads nothing, and says what to enter where.

The screenshots in the store come from `screenshots/` on `main`.

## How it works

- `src/files.js` adds “Open in Cave Viewer” to Files, for the endings `.3d` and `.lox`.
- `src/overlay.js` fetches the file, shows the viewer in a frame over Files, and hands it the file by message (“Host API” in cave-viewer's `CLAUDE.md`).
- `lib/Controller/PageController.php` is the page in that frame. It holds no data, so it is public.
- `scripts/assemble.mjs` puts the app together from this repository and the built viewer.

## Licence

[AGPL-3.0-or-later](LICENSE), as the app contains parts of Nextcloud’s own packages. The viewer itself, cave-viewer, is under the MIT licence.
