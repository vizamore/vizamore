/**
 * Vizamore skin — letter avatars in brand colours.
 *
 * Roundcube's own contact-photo fetch (program/actions/contacts/photo.php)
 * has no built-in initials fallback: a missing photo returns an empty
 * response and the <img> falls back to a static placeholder icon. This
 * replaces that placeholder with a colored circle showing the sender's
 * first initial, the same way Gmail does, both in the message list rows
 * and in the single-message header.
 *
 * Loaded via templates/includes/footer.html (see that file's diff from
 * Elastic's own footer.html — one extra <script> line, nothing else
 * changed) so it runs alongside Elastic's own ui.js rather than instead
 * of it.
 */
(function (global) {
	'use strict';

	var PALETTE = ['#067eaa', '#085472', '#0a1e2b', '#c34230', '#1f7a4f', '#36454f', '#07698e', '#9a5b00'];

	function hashCode(str) {
		var h = 0;
		for (var i = 0; i < str.length; i++) {
			h = (h << 5) - h + str.charCodeAt(i);
			h |= 0;
		}
		return Math.abs(h);
	}

	function initialOf(name) {
		name = (name || '').trim();
		var m = name.match(/[A-Za-zÀ-ɏ一-鿿]/);
		return m ? m[0].toUpperCase() : '?';
	}

	/**
	 * Pull a sender name out of a Roundcube address container.
	 *
	 * Roundcube renders every address through address_string(), which emits
	 *     <span class="adr"><a class="rcmContactAddress"
	 *        title="user@example.com">Display Name</a></span>
	 * so the anchor is the only element guaranteed to hold just the name.
	 * Reading textContent off the surrounding block instead picks up
	 * whatever else Roundcube put there — which is exactly what went wrong
	 * in the message header: the messageSummary object emits ONE localized
	 * sentence, "From <sender> on <date>", so the first letter of its
	 * textContent is the "F" of "From", not the sender's initial. Every
	 * message got the same wrong letter and colour.
	 *
	 * Falls back to the anchor's title (the bare email address) when there
	 * is no display name, then to the container's own text.
	 */
	function senderFrom(container) {
		if (!container) {
			return '';
		}

		var link = container.querySelector('.rcmContactAddress');
		if (link) {
			var text = (link.textContent || '').trim();
			// address_string() can render "Name <mail@host>" when the
			// show_email option is on; the name alone is the better initial.
			text = text.replace(/\s*<[^>]*>\s*$/, '').trim();
			return text || (link.getAttribute('title') || '').trim();
		}

		var adr = container.querySelector('.adr');
		return ((adr || container).textContent || '').trim();
	}

	function colorFor(name) {
		return PALETTE[hashCode(name || '') % PALETTE.length];
	}

	function applyListAvatars(root) {
		root = root || document;
		var cells = root.querySelectorAll('.messagelist tbody tr td.subject:not(.rc-avatar-done)');
		for (var i = 0; i < cells.length; i++) {
			var td = cells[i];
			td.classList.add('rc-avatar-done');
			var fromto = td.querySelector('.fromto');
			var name = senderFrom(fromto);
			var span = document.createElement('span');
			span.className = 'rc-avatar';
			span.textContent = initialOf(name);
			span.style.setProperty('background-color', colorFor(name), 'important');
			td.insertBefore(span, td.firstChild);
		}
	}

	/**
	 * True when the <img> is not showing a real contact picture — either it
	 * already points at Roundcube's placeholder, or it failed to load.
	 *
	 * Roundcube's placeholder is whatever the template passed as
	 * `placeholder=` (Elastic passes /images/contactpic.svg, served from the
	 * skin's images directory with a cache-busting query), falling back to an
	 * inline blank GIF when the template passes nothing.
	 */
	function isPlaceholderSrc(src) {
		if (!src) {
			return true;
		}

		return /(^|\/)contactpic\.svg([?#]|$)/.test(src)
			|| src.indexOf('data:image/gif;base64,') === 0;
	}

	function applyHeaderAvatar(root) {
		root = root || document;
		var img = root.querySelector('#message-header .contactphoto:not(.rc-avatar-header)');
		if (!img || img.tagName !== 'IMG') {
			return;
		}

		/* Prefer the From row of the headers table: it holds the sender and
		   nothing else. The summary line is the fallback, and must be read
		   through senderFrom() rather than as raw text — see that function
		   for why reading it directly yielded "F" (from "From ... on ...")
		   for every message. Both are present in the DOM regardless of which
		   one is currently visible; Elastic only toggles them with
		   `.details-view`, so neither selector depends on view state. */
		var name = senderFrom(root.querySelector('#message-header .header-headers td.header.from'))
			|| senderFrom(root.querySelector('#message-header .header-summary'));

		var show = function () {
			if (!img.parentNode) {
				return;
			}
			var span = document.createElement('span');
			span.className = 'contactphoto rc-avatar-header';
			span.textContent = initialOf(name);
			span.style.setProperty('background-color', colorFor(name), 'important');
			img.parentNode.replaceChild(span, img);
		};

		/* Roundcube ships its OWN inline handler on this <img>:
		 *     onerror="this.onerror=null; this.src='<placeholder>'"
		 * so a failed photo lookup does not stay failed — it is immediately
		 * turned into a *successful* load of the placeholder image. Waiting
		 * for an `error` event therefore only works when we happen to be
		 * listening before it fires. If the error fired first (a cached empty
		 * response makes that the common case on a second open), by the time
		 * this ran the <img> was already busy loading a perfectly valid
		 * placeholder: `complete && naturalWidth === 0` was false and no
		 * further `error` was ever coming, so the avatar silently never
		 * appeared. That is the "only shows every other time" report — it was
		 * a race, not a per-message condition.
		 *
		 * Decide from the src instead, which is true whenever we look at it,
		 * and re-check on both events rather than only on error. */
		var decide = function () {
			if (!img.parentNode) {
				return true;
			}
			if (isPlaceholderSrc(img.getAttribute('src'))) {
				show();
				return true;
			}
			if (img.complete && img.naturalWidth === 0) {
				show();
				return true;
			}
			return false;
		};

		if (decide()) {
			return;
		}

		// Still pointing at the photo endpoint and still loading: it may yet
		// fail (error), or Roundcube's own handler may swap in the
		// placeholder and that may succeed (load). Either way, re-decide.
		img.addEventListener('error', decide);
		img.addEventListener('load', decide);
	}

	global.RCAvatars = {
		initialsAvatar: function (name) { return { letter: initialOf(name), color: colorFor(name) }; },
		applyListAvatars: applyListAvatars,
		applyHeaderAvatar: applyHeaderAvatar
	};

	document.addEventListener('DOMContentLoaded', function () {
		applyHeaderAvatar();
		applyListAvatars();

		if (global.rcmail) {
			rcmail.addEventListener('listupdate', function () { applyListAvatars(); });
		}
	});
})(window);
