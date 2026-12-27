#!/bin/sh
# Starts a Nextcloud for trying out the app at http://localhost:8089, with the user anna.
# It is for this computer only: the passwords are in this file.
set -e
cd "$(dirname "$0")"
NAME=caveviewer-nextcloud
RUN=$(command -v docker || command -v podman)
[ -f build/caveviewer/js/viewer.js ] || npm run build
if "$RUN" container inspect $NAME >/dev/null 2>&1; then
  "$RUN" start $NAME >/dev/null
else
  "$RUN" run -d --name $NAME -p 127.0.0.1:8089:80 -v $NAME:/var/www/html \
    -v "$PWD/build/caveviewer:/var/www/html/custom_apps/caveviewer:ro" \
    -e SQLITE_DATABASE=nextcloud -e NEXTCLOUD_ADMIN_USER=admin -e NEXTCLOUD_ADMIN_PASSWORD=admin \
    -e NEXTCLOUD_TRUSTED_DOMAINS=localhost docker.io/library/nextcloud:35-apache >/dev/null
fi
occ() { "$RUN" exec -u www-data "$@"; }
echo 'Waiting for Nextcloud…'
i=0
until occ $NAME php occ status 2>/dev/null | grep -q 'installed: true'; do
  i=$((i + 1)); [ $i -lt 90 ] || { echo 'Nextcloud did not start:'; "$RUN" logs --tail 20 $NAME; exit 1; }
  sleep 2
done
occ $NAME php occ app:enable caveviewer
# Its welcome would lie over the page.
occ $NAME php occ app:disable firstrunwizard
i=0
until occ $NAME php occ user:info anna >/dev/null 2>&1; do
  i=$((i + 1)); [ $i -lt 10 ] || { echo 'The user anna could not be created.'; exit 1; }
  occ -e OC_PASS=cave-viewer-anna $NAME php occ user:add --password-from-env --display-name anna anna || sleep 2
done
echo 'Ready: http://localhost:8089 (admin/admin, anna/cave-viewer-anna)'
