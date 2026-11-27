# Going live: vizamore.com, team.vizamore.com, mail.vizamore.com

One Ubuntu VPS runs everything: iRedMail (Postfix, Dovecot, Roundcube, PostgreSQL, nginx), the public site and the staff portal. Work through the steps in order. Commands run as root unless stated.

## 1. Server

- OVH VPS, **Ubuntu 24.04 LTS** (iRedMail 1.8's supported release), 4 vCPU, 8 GB RAM, 160 GB disk.
- Hostname: `mail.vizamore.com`. Timezone: `timedatectl set-timezone Asia/Dubai`.
- In the OVH panel: set the **reverse DNS (PTR)** of the IPv4 and IPv6 to `mail.vizamore.com`, and ask OVH to **unblock outbound port 25** if it's blocked for your range.
- Firewall: `ufw allow 22,25,80,443,465,587,993/tcp && ufw enable`.

## 2. DNS (at the registrar)

| Type | Name | Value |
|---|---|---|
| A / AAAA | `@`, `www`, `team`, `mail` | the server's IPv4 / IPv6 |
| MX | `@` | `10 mail.vizamore.com.` |
| TXT | `@` | `v=spf1 mx -all` |
| TXT | `dkim._domainkey` | from `amavisd showkeys` after step 3 |
| TXT | `_dmarc` | `v=DMARC1; p=quarantine; rua=mailto:dmarc@vizamore.com; adkim=s; aspf=s` |

Start DMARC at `p=none` for two weeks if you want reports before enforcing.

## 3. iRedMail with the PostgreSQL backend

```bash
apt update && apt -y upgrade
wget https://github.com/iredmail/iRedMail/archive/refs/tags/1.8.2.tar.gz
tar xzf 1.8.2.tar.gz && cd iRedMail-1.8.2 && bash iRedMail.sh
```

In the installer pick: storage `/var/vmail`, web server **Nginx**, backend **PostgreSQL**, first domain `vizamore.com`, components **Roundcube** (SOGo off), Fail2ban, iRedAdmin. Keep the generated `iRedMail.tips` file somewhere safe and reboot.

Then publish the DKIM key: `amavisd -c /etc/amavisd/amavisd.conf showkeys` and add the TXT record from step 2.

**PHP 8.5 and Roundcube:** if webmail shows error 500 with `Cannot redeclare function array_first()`, Roundcube's bootstrap predates PHP 8.5's built-in `array_first`. Wrap the function in `/opt/www/roundcubemail/program/lib/Roundcube/bootstrap.php` in `if (!function_exists('array_first')) { ... }` (same for `array_last`), and re-apply after Roundcube updates. Ubuntu 24.04 ships PHP 8.3, which doesn't have this problem.

## 4. Node.js and the app user

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt -y install nodejs git
useradd --system --create-home --home-dir /opt/vizamore --shell /bin/bash vizamore
mkdir -p /var/lib/vizamore/uploads/{packages,cv} /etc/vizamore
chown -R vizamore:vizamore /var/lib/vizamore
chmod 750 /var/lib/vizamore/uploads/cv
```

## 5. Databases and roles

iRedMail's PostgreSQL already holds `vmail` and `roundcubemail`. Add Vizamore's own database and three narrow roles:

```bash
sudo -u postgres psql <<'SQL'
CREATE ROLE vizamore LOGIN PASSWORD 'CHOOSE_A_LONG_PASSWORD';
CREATE DATABASE vizamore OWNER vizamore ENCODING 'UTF8' TEMPLATE template0;
-- Prisma stores timestamps as UTC; the app's raw SQL assumes the same.
ALTER DATABASE vizamore SET timezone TO 'UTC';

-- The staff portal manages mailboxes in iRedMail's vmail database.
CREATE ROLE vizamore_vmail LOGIN PASSWORD 'ANOTHER_LONG_PASSWORD';
\c vmail
GRANT SELECT ON domain TO vizamore_vmail;
GRANT SELECT, INSERT, UPDATE, DELETE ON mailbox, forwardings, alias, used_quota TO vizamore_vmail;
GRANT SELECT, INSERT ON deleted_mailboxes TO vizamore_vmail;
GRANT USAGE ON SEQUENCE forwardings_id_seq, deleted_mailboxes_id_seq TO vizamore_vmail;

-- Roundcube's vizamore plugin reads webmail settings.
CREATE ROLE roundcube_vz LOGIN PASSWORD 'A_THIRD_PASSWORD';
SQL
```

After the first deploy (step 8) creates the `webmail_settings` table:

```bash
sudo -u postgres psql -d vizamore -c "GRANT SELECT ON webmail_settings TO roundcube_vz;"
```

## 6. Certificates

One certificate for all four names, shared by nginx, Postfix and Dovecot:

```bash
apt -y install certbot && mkdir -p /var/www/letsencrypt
certbot certonly --webroot -w /var/www/letsencrypt -d vizamore.com -d www.vizamore.com -d team.vizamore.com -d mail.vizamore.com
```

Point iRedMail at it: in `/etc/postfix/main.cf` set `smtpd_tls_cert_file` / `smtpd_tls_key_file`, and in `/etc/dovecot/dovecot.conf` set `ssl_cert` / `ssl_key` to `/etc/letsencrypt/live/vizamore.com/fullchain.pem` and `privkey.pem`. Add a deploy hook that reloads nginx, postfix and dovecot after renewal.

## 7. Production environment

Create `/etc/vizamore/vizamore.env` (owner `root:vizamore`, mode `640`) from `.env.example`:

```ini
DATABASE_URL=postgresql://vizamore:...@127.0.0.1:5432/vizamore
NEXT_PUBLIC_SITE_URL=https://vizamore.com
NEXT_PUBLIC_TEAM_URL=https://team.vizamore.com
NEXT_PUBLIC_WEBMAIL_URL=https://mail.vizamore.com
TRUST_PROXY=1
MAIL_TRANSPORT=smtp
SMTP_HOST=127.0.0.1
SMTP_PORT=587
SMTP_SECURE=false
SMTP_TLS_SERVERNAME=mail.vizamore.com
SMTP_USER=noreply@vizamore.com
SMTP_PASSWORD=...            # set after step 11
MAIL_FROM="Vizamore <noreply@vizamore.com>"
MAIL_REPLY_TO=hello@vizamore.com
MAIL_SERVER_DRIVER=iredmail
VMAIL_DATABASE_URL=postgresql://vizamore_vmail:...@127.0.0.1:5432/vmail
MAIL_DOMAIN=vizamore.com
MAIL_STORAGE_BASE=/var/vmail
MAIL_STORAGE_NODE=vmail1
MAIL_DEFAULT_QUOTA_MB=2048
UPLOAD_DIR=/var/lib/vizamore/uploads
CAREERS_ALERT_EMAIL=careers@vizamore.com
```

`NEXT_PUBLIC_*` values are baked in at build time, so set them before deploying.

## 8. First deploy

```bash
sudo -u vizamore git clone <repository-url> /opt/vizamore/repo
sudo -u vizamore mkdir -p /opt/vizamore/releases
cp /opt/vizamore/repo/deploy/scripts/deploy.sh /opt/vizamore/deploy.sh && chmod +x /opt/vizamore/deploy.sh
cp /opt/vizamore/repo/deploy/systemd/vizamore-*.service /etc/systemd/system/ && systemctl daemon-reload
echo 'vizamore ALL=(root) NOPASSWD: /usr/bin/systemctl restart vizamore-web vizamore-team' > /etc/sudoers.d/vizamore && chmod 440 /etc/sudoers.d/vizamore
sudo -u vizamore /opt/vizamore/deploy.sh
systemctl enable --now vizamore-web vizamore-team
```

Seed roles, departments, webmail defaults and the sample tours, then create the first superadmin:

```bash
cd /opt/vizamore/current
sudo -u vizamore bash -c 'set -a; . /etc/vizamore/vizamore.env; set +a; npm run db:seed && npm run admin:create -- --email you@vizamore.com --name "Your Name"'
```

The script prints a one-time password; you'll be asked to change it at first sign-in. Run the grant from step 5 now.

## 9. Check the vmail schema before managing mailboxes

The mail driver writes the same rows as iRedAdmin. Compare the live tables with `packages/mail/sql/iredmail-vmail-fixture.sql`:

```bash
sudo -u postgres psql -d vmail -c '\d mailbox' -c '\d forwardings' -c '\d deleted_mailboxes'
```

Every column the fixture lists must exist. Then create a test mailbox in the portal, sign in to webmail with it, send and receive a message, and delete it.

## 10. nginx

```bash
cp /opt/vizamore/current/deploy/nginx/{vizamore,team,mail}.conf /etc/nginx/sites-available/
ln -s /etc/nginx/sites-available/{vizamore,team,mail}.conf /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
```

iRedMail's nginx only includes `sites-enabled/*.conf`; a file without `.conf` is silently ignored.

## 11. Roundcube skin and plugin

Follow `deploy/roundcube/README.md`. Then, in the portal, go to **Mailboxes > New mailbox**, create `noreply` (shared, not linked to a person), put its password in `SMTP_PASSWORD` and restart both apps. Create `hello@`, `sales@`, `careers@` and `dmarc@` the same way, or as aliases on real mailboxes.

## 12. Backups

```bash
echo '15 2 * * * root /opt/vizamore/current/deploy/scripts/backup.sh >> /var/log/vizamore-backup.log 2>&1' > /etc/cron.d/vizamore-backup
```

Copy `/var/backups/vizamore` and `/var/vmail/backup` off the server (OVH backup storage or an S3 bucket).

## 13. Go-live checks

- [ ] `https://vizamore.com` loads; an enquiry arrives in **Leads** and the alert reaches sales@.
- [ ] Signup after an enquiry: the code arrives at an outside inbox (Gmail, Outlook) in the inbox, not spam. Open the message source and check `spf=pass`, `dkim=pass`, `dmarc=pass`.
- [ ] mail-tester.com scores 9/10 or better for a message from a staff mailbox.
- [ ] `https://team.vizamore.com` signs in; each role sees only its pages.
- [ ] Webmail: an org-locked setting is hidden from a user's Settings; the signature appears in a new message.
- [ ] `/uploads/cv/...` returns 404 publicly; CVs download from the portal only.
- [ ] Placeholders in `apps/web/src/config/site.ts` and the legal pages are replaced (README, "Before launch").
