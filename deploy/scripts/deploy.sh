#!/usr/bin/env bash
# Builds and releases Vizamore on the server (run as the vizamore user).
#
#   /opt/vizamore/deploy.sh            deploy the latest commit of the main branch
#   /opt/vizamore/deploy.sh <git-ref>  deploy a specific tag or commit
#
# Layout:
#   /opt/vizamore/repo        git checkout (source of truth)
#   /opt/vizamore/releases/*  built releases, newest five kept
#   /opt/vizamore/current     symlink to the live release
#   /etc/vizamore/vizamore.env  production environment (never in git)
set -euo pipefail

REF="${1:-main}"
BASE=/opt/vizamore
REL="$BASE/releases/$(date +%Y%m%d-%H%M%S)"

set -a; . /etc/vizamore/vizamore.env; set +a

echo "==> fetching $REF"
git -C "$BASE/repo" fetch --tags --prune origin
git -C "$BASE/repo" checkout --quiet --force "origin/$REF" 2>/dev/null || git -C "$BASE/repo" checkout --quiet --force "$REF"

echo "==> copying to $REL"
mkdir -p "$REL"
git -C "$BASE/repo" archive HEAD | tar -x -C "$REL"

cd "$REL"
echo "==> installing dependencies"
npm ci --no-audit --no-fund

echo "==> database"
npm run generate -w @vizamore/db
npx --workspace @vizamore/db prisma migrate deploy

echo "==> building"
npm run build -w @vizamore/web
npm run build -w @vizamore/team

# Next standalone output needs its static files and public folder beside server.js.
for app in web team; do
  out="apps/$app/.next/standalone/apps/$app"
  cp -r "apps/$app/.next/static" "$out/.next/static"
  cp -r "apps/$app/public" "$out/public"
done

echo "==> switching release"
ln -sfn "$REL" "$BASE/current.new" && mv -Tf "$BASE/current.new" "$BASE/current"
sudo systemctl restart vizamore-web vizamore-team

sleep 3
curl -fsS -o /dev/null http://127.0.0.1:3000/ && echo "web ok"
curl -fsS -o /dev/null http://127.0.0.1:3001/login && echo "team ok"

echo "==> pruning old releases"
ls -1dt "$BASE"/releases/* | tail -n +6 | xargs -r rm -rf
echo "done: $(readlink -f "$BASE/current")"
