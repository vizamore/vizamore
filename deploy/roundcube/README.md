# Roundcube at mail.vizamore.com

iRedMail installs Roundcube at `/opt/www/roundcubemail`. Two things from this folder go into it.

## Skin: `skins/vizamore`

The Vizamore look: brand palette, self-hosted Nunito, Deep Sea dark mode and a liquid-glass sign-in page. It's a CSS overlay on Roundcube's Elastic skin, built on the Glide skin structure.

```bash
sudo cp -r skins/vizamore /opt/www/roundcubemail/skins/
sudo chown -R root:root /opt/www/roundcubemail/skins/vizamore
sudo find /opt/www/roundcubemail/skins/vizamore -type d -exec chmod 755 {} \; -o -type f -exec chmod 644 {} \;
```

In `/opt/www/roundcubemail/config/config.inc.php`:

```php
$config['skin'] = 'vizamore';
$config['skins_allowed'] = ['vizamore', 'elastic'];
```

After editing `styles/styles.css`, copy it over `styles/styles.min.css`. Roundcube loads the `.min` file.

## Plugin: `plugins/vizamore`

Applies the webmail settings managed in the staff portal (Mailboxes > Webmail settings) and keeps each person's sender name and signature in step.

```bash
sudo cp -r plugins/vizamore /opt/www/roundcubemail/plugins/
cd /opt/www/roundcubemail/plugins/vizamore
sudo cp config.inc.php.dist config.inc.php   # then set the password
sudo chown -R root:www-data . && sudo chmod 640 config.inc.php
```

Add it to the plugin list in `config/config.inc.php`:

```php
$config['plugins'] = array_merge($config['plugins'] ?? [], ['vizamore']);
```

PHP needs the `pdo_pgsql` extension (`sudo apt install php8.x-pgsql`), which iRedMail's PostgreSQL backend already uses.

## How settings behave

| Portal setting | In Roundcube |
|---|---|
| Organisation default, unlocked | Used unless the person picked their own value |
| Organisation default, locked | Always used; hidden from the person's Settings |
| Per-mailbox value | Saved into the person's preferences once, each time the portal changes it; they can change it afterwards |
| Sender name | Updated at every sign-in |
| Signature | Updated at every sign-in, unless the person replaced it with their own |
