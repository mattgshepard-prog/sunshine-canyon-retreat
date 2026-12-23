/* GUEST_SIGNUP_V1 (2026-12-23): the email sign-up box, used site-wide. Edit here once.
   A page shows it with: <div data-guest-signup></div> plus this script (defer).
   Sign-ups go to OverWatch (edge function guest-signup), tagged guest_signup.
   Keep the consent line in step with CONSENT_TEXT in that function. */
(function () {
  'use strict';
  var ENABLED = true; // kill switch: false hides the box everywhere
  var ENDPOINT = 'https://vqmblbtgmyutobnusnui.supabase.co/functions/v1/guest-signup';
  var CSS = '.gs-box{max-width:820px;margin:32px auto 8px;padding:28px 24px;background:#2d4a3e;color:#fefdfb;border-radius:8px;font-family:"DM Sans",sans-serif;line-height:1.6;box-sizing:border-box;text-align:left}' +
    '.gs-box *{box-sizing:border-box}' +
    '.gs-box h2{font-family:"Cormorant Garamond",serif;font-weight:500;font-size:1.8rem;line-height:1.2;color:#fefdfb;margin:0 0 8px}' +
    '.gs-box p{color:#fefdfb;margin:0 0 18px;font-size:1rem}' +
    '.gs-row{display:grid;grid-template-columns:1fr 1.5fr 1fr;gap:12px}' +
    '.gs-box label{display:block;font-size:.85rem;font-weight:500;margin:0 0 4px;color:#fefdfb}' +
    '.gs-box input,.gs-box select{width:100%;height:46px;padding:0 12px;border:1px solid #d6d3d1;border-radius:4px;background:#fefdfb;color:#292524;font:400 1rem "DM Sans",sans-serif}' +
    '.gs-box button{margin-top:14px;min-height:46px;padding:12px 26px;border:0;border-radius:4px;background:#d4a843;color:#1c1917;font:600 1rem "DM Sans",sans-serif;cursor:pointer}' +
    '.gs-box button:hover{background:#e2bb60}.gs-box button[disabled]{opacity:.7;cursor:default}' +
    '.gs-box input:focus-visible,.gs-box select:focus-visible,.gs-box button:focus-visible,.gs-box a:focus-visible{outline:3px solid #d4a843;outline-offset:2px}' +
    '.gs-box .gs-fine{font-size:.82rem;margin:14px 0 0}.gs-box a{color:#fefdfb;text-decoration:underline}' +
    '.gs-box .gs-msg{margin:12px 0 0;font-weight:500}.gs-box .gs-msg:empty{display:none}' +
    '.gs-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}' +
    '.gs-home{padding:0 24px 64px}' +
    '@media (max-width:640px){.gs-row{grid-template-columns:1fr}.gs-box button{width:100%}}';
  var HTML = '<h2 id="gs-title">Hear from the canyon first</h2>' +
    '<p>Get an email when dates open up, plus new Boulder guides and news from the house.</p>' +
    '<form novalidate>' +
    '<div class="gs-row">' +
    '<div><label for="gs-name">First name (optional)</label><input id="gs-name" name="first_name" autocomplete="given-name" maxlength="100"></div>' +
    '<div><label for="gs-email">Email</label><input id="gs-email" name="email" type="email" autocomplete="email" maxlength="254" required aria-describedby="gs-msg"></div>' +
    '<div><label for="gs-visit">Hoping to visit (optional)</label><select id="gs-visit" name="visit_when"><option value="">Choose a season</option><option>Winter</option><option>Spring</option><option>Summer</option><option>Fall</option><option>Not sure yet</option></select></div>' +
    '</div>' +
    '<div class="gs-hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>' +
    '<button type="submit">Sign me up</button>' +
    '<p class="gs-msg" id="gs-msg" role="status"></p>' +
    '<p class="gs-fine">By signing up, you agree to get occasional emails from Sunshine Canyon Retreat, managed by AMS Property Management. Unsubscribe any time. <a href="/privacy-policy.html">Privacy Policy</a></p>' +
    '</form>';

  function utm() {
    var out = {}, q = new URLSearchParams(location.search);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { if (q.get(k)) out[k] = q.get(k); });
    if (document.referrer && document.referrer.indexOf(location.origin) !== 0) out.referrer = document.referrer;
    return out;
  }

  function mount(host) {
    var box = document.createElement('section');
    box.className = 'gs-box';
    box.setAttribute('aria-labelledby', 'gs-title');
    box.innerHTML = HTML;
    host.appendChild(box);
    var form = box.querySelector('form'), msg = box.querySelector('.gs-msg'), btn = box.querySelector('button');
    var email = form.elements.email;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      msg.textContent = '';
      email.removeAttribute('aria-invalid');
      if (!email.value.trim() || !email.checkValidity()) {
        email.setAttribute('aria-invalid', 'true');
        msg.textContent = 'Enter a valid email address.';
        email.focus();
        return;
      }
      btn.disabled = true;
      btn.textContent = 'Signing you up...';
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.value, first_name: form.elements.first_name.value,
          visit_when: form.elements.visit_when.value, website: form.elements.website.value,
          source_page: location.pathname, utm: utm()
        })
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (b) {
          if (!r.ok || !b.ok) throw new Error(b.error || '');
        });
      }).then(function () {
        box.innerHTML = '<h2 id="gs-title" tabindex="-1">You\u2019re on the list</h2><p style="margin:0">We\u2019ll email you when there\u2019s something worth sharing from the canyon.</p>';
        box.querySelector('h2').focus();
        if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { method: 'guest_signup', page_path: location.pathname });
      }).catch(function (err) {
        btn.disabled = false;
        btn.textContent = 'Sign me up';
        msg.textContent = err && err.message && err.message !== 'Failed to fetch' ? err.message : 'That didn\u2019t go through. Please try again.';
      });
    });
  }

  function start() {
    var host = document.querySelector('[data-guest-signup]');
    if (!ENABLED || !host || host.firstChild) return;
    var s = document.createElement('style');
    s.textContent = CSS;
    document.head.appendChild(s);
    mount(host);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
