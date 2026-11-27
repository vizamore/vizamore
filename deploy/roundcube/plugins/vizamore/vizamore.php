<?php
/**
 * Vizamore plugin for Roundcube webmail (mail.vizamore.com).
 *
 * Applies the webmail settings managed in the staff portal (team.vizamore.com,
 * Mailboxes > Webmail settings):
 *
 *  - Organisation defaults (row username = '*'): filled in for anyone who
 *    hasn't chosen a value themselves. Locked keys are always applied and
 *    added to dont_override, so they disappear from Settings.
 *  - Per-mailbox values (row username = the address): saved into the user's
 *    own preferences once, whenever the portal changes them, so admins can
 *    set something for a person who can still change it later.
 *  - Sender name and HTML signature from the portal, kept in step at every
 *    sign-in unless the person has written their own signature.
 *
 * Reads the vizamore database's webmail_settings table with a SELECT-only
 * role (see deploy/GO-LIVE.md, step 10). Adapted from the MechBridge plugin.
 */
class vizamore extends rcube_plugin
{
    public $task = '.*';

    const MARK = '<!-- vizamore-signature -->';

    /** Keys the portal may set (packages/core/src/webmail.ts, WEBMAIL_KEYS). */
    private static $keys = array(
        'language', 'timezone', 'date_format', 'time_format', 'htmleditor', 'show_images', 'reply_mode',
        'draft_autosave', 'mail_pagesize', 'layout', 'refresh_interval', 'default_font', 'default_font_size',
        'mdn_requests', 'prefer_html',
    );

    private $db;
    private $org;

    public function init()
    {
        $rc = rcmail::get_instance();
        $this->load_config();

        $rc->config->set('product_name', 'Vizamore Mail');
        $rc->config->set('display_product_info', 0);

        $org = $this->org = $this->row('*');
        $settings = $this->clean(isset($org['settings']) ? $org['settings'] : array());
        $locked = array_values(array_intersect(self::$keys, $this->pg_array(isset($org['locked_keys']) ? $org['locked_keys'] : '{}')));

        $prefs = array();
        if (!empty($rc->user) && !empty($rc->user->ID)) {
            $prefs = (array) $rc->user->get_prefs();
        }
        foreach ($settings as $key => $value) {
            if (in_array($key, $locked, true) || !array_key_exists($key, $prefs)) {
                $rc->config->set($key, $value);
            }
        }
        if ($locked) {
            $keep = (array) $rc->config->get('dont_override', array());
            $rc->config->set('dont_override', array_values(array_unique(array_merge($keep, $locked))));
        }

        $this->add_hook('user_create', array($this, 'user_create'));
        $this->add_hook('login_after', array($this, 'login_after'));
        $this->add_hook('template_object_loginform', array($this, 'login_form'));
    }

    /** First sign-in: start the identity with the portal's sender name. */
    public function user_create($args)
    {
        $row = $this->row(strtolower((string) $args['user']));
        if ($row && !empty($row['identity_name'])) {
            $args['user_name'] = $row['identity_name'];
        }
        return $args;
    }

    /** Every sign-in: per-person settings (once per change) and identity. */
    public function login_after($args)
    {
        $rc = rcmail::get_instance();
        if (empty($rc->user) || empty($rc->user->ID)) {
            return $args;
        }
        $username = strtolower($rc->user->get_username());
        $row = $this->row($username);
        if (!$row) {
            return $args;
        }

        // Per-person values from the portal, applied once per portal change.
        $prefs = (array) $rc->user->get_prefs();
        $stamp = (string) $row['updated_at'];
        if (!isset($prefs['vizamore_applied']) || $prefs['vizamore_applied'] !== $stamp) {
            $locked = $this->pg_array(isset($this->org['locked_keys']) ? $this->org['locked_keys'] : '{}');
            $own = array_diff_key($this->clean($row['settings']), array_flip($locked));
            $own['vizamore_applied'] = $stamp;
            $rc->user->save_prefs($own);
        }

        // Sender name and signature.
        $ident = $rc->user->get_identity();
        if (!empty($ident)) {
            $update = array();
            if (!empty($row['identity_name']) && $ident['name'] !== $row['identity_name']) {
                $update['name'] = $row['identity_name'];
            }
            $sig = trim((string) $row['identity_signature']);
            if ($sig !== '') {
                $current = (string) $ident['signature'];
                $ours = strpos($current, self::MARK) !== false;
                $empty = trim(strip_tags($current)) === '';
                $wanted = self::MARK . $sig;
                if (($ours || $empty) && $current !== $wanted) {
                    $update['signature'] = $wanted;
                    $update['html_signature'] = 1;
                }
            }
            if ($update) {
                $rc->user->update_identity($ident['identity_id'], $update);
            }
        }
        return $args;
    }

    /** Sign-in screen: a heading above the form, and "Email address" instead of "Username". */
    public function login_form($args)
    {
        $head = html::div(array('class' => 'vz-login-head', 'style' => 'text-align:center;margin:0 0 1.25rem'),
            html::tag('h2', array('style' => 'font-weight:800;font-size:1.6rem;margin:0;color:inherit'), 'Vizamore Mail')
            . html::p(array('style' => 'margin:.25rem 0 0;opacity:.75'), 'Sign in with your full work email address'));
        $form = preg_replace('#(<label for="rcmloginuser">)[^<]*(</label>)#', '$1Email address$2', $args['content']);
        $args['content'] = $head . $form;
        return $args;
    }

    // ------------------------------------------------------------ helpers

    private function db()
    {
        if ($this->db !== null) {
            return $this->db;
        }
        $rc = rcmail::get_instance();
        $dsn = $rc->config->get('vizamore_dsn');
        if (!$dsn) {
            return $this->db = false;
        }
        try {
            $this->db = new PDO($dsn, $rc->config->get('vizamore_db_user'), $rc->config->get('vizamore_db_pass'), array(
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_TIMEOUT => 3,
            ));
        } catch (Exception $e) {
            rcube::raise_error(array('code' => 500, 'type' => 'php', 'message' => 'vizamore: cannot connect to settings database: ' . $e->getMessage()), true, false);
            $this->db = false;
        }
        return $this->db;
    }

    private function row($username)
    {
        $db = $this->db();
        if (!$db) {
            return null;
        }
        try {
            $st = $db->prepare('SELECT settings, locked_keys, signature_template, identity_name, identity_signature, updated_at FROM webmail_settings WHERE username = ?');
            $st->execute(array($username));
            $row = $st->fetch(PDO::FETCH_ASSOC);
            if (!$row) {
                return null;
            }
            $row['settings'] = json_decode((string) $row['settings'], true) ?: array();
            return $row;
        } catch (Exception $e) {
            rcube::raise_error(array('code' => 500, 'type' => 'php', 'message' => 'vizamore: ' . $e->getMessage()), true, false);
            return null;
        }
    }

    /** Only known keys, with the types Roundcube expects. */
    private function clean($settings)
    {
        $out = array();
        foreach ((array) $settings as $key => $value) {
            if (!in_array($key, self::$keys, true)) {
                continue;
            }
            if ($key === 'prefer_html') {
                $out[$key] = (bool) $value;
            } elseif (is_numeric($value) && !in_array($key, array('language', 'timezone', 'date_format', 'time_format', 'layout', 'default_font', 'default_font_size'), true)) {
                $out[$key] = (int) $value;
            } else {
                $out[$key] = (string) $value;
            }
        }
        return $out;
    }

    /** Postgres text[] literal like {timezone,language} to a PHP array. */
    private function pg_array($literal)
    {
        $literal = trim((string) $literal, '{}');
        if ($literal === '') {
            return array();
        }
        return array_map(function ($v) { return trim($v, '"'); }, explode(',', $literal));
    }
}
