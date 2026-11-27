#!/usr/bin/env bash
# Nightly backup of the Vizamore database and uploads (cron, as root):
#   15 2 * * * /opt/vizamore/current/deploy/scripts/backup.sh >> /var/log/vizamore-backup.log 2>&1
#
# iRedMail backs up its own databases (vmail, roundcubemail, amavisd, ...) with
# /var/vmail/backup/backup_pgsql.sh; mail files live in /var/vmail. Copy
# /var/backups/vizamore and /var/vmail/backup off the server too.
set -euo pipefail

DEST=/var/backups/vizamore
KEEP_DAYS=14
STAMP=$(date +%Y%m%d-%H%M)
mkdir -p "$DEST"
chmod 700 "$DEST"

sudo -u postgres pg_dump --format=custom --no-owner vizamore > "$DEST/vizamore-$STAMP.dump"
tar -czf "$DEST/uploads-$STAMP.tar.gz" -C /var/lib/vizamore uploads

find "$DEST" -type f -mtime +"$KEEP_DAYS" -delete
echo "$(date -Is) backup ok: $(du -sh "$DEST" | cut -f1)"
