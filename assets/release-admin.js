/* /release/admin/: lists signed street-interview releases. The passcode stays in this tab only
   (sessionStorage) and goes in a request header, never in the URL. */
(function () {
  var KEY = 'sr_release_admin';
  var form = document.getElementById('ad-form');
  var keyEl = document.getElementById('ad-key');
  var msg = document.getElementById('ad-msg');
  var list = document.getElementById('ad-list');
  var bar = document.getElementById('ad-bar');
  var find = document.getElementById('ad-find');
  var all = [];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function when(iso) { try { return new Date(iso).toLocaleString(); } catch (e) { return iso; } }

  function render() {
    var q = (find.value || '').toLowerCase();
    var rows = all.filter(function (r) { return !q || (r.name + ' ' + r.place).toLowerCase().indexOf(q) !== -1; });
    list.innerHTML = rows.map(function (r) {
      var ref = String(r.id || '').slice(-6).toUpperCase();
      return '<article class="ad-rec"><h2>' + esc(r.name) + '</h2><dl>'
        + '<dt>Reference</dt><dd>' + esc(ref) + '</dd>'
        + '<dt>Filmed</dt><dd>' + esc(r.filmed_on) + ' · ' + esc(r.place) + '</dd>'
        + '<dt>Name on video</dt><dd>' + (r.name_display === 'first' ? 'First name only' : 'No name') + '</dd>'
        + '<dt>Contact</dt><dd>' + (esc(r.contact) || '—') + '</dd>'
        + '<dt>How to spot them</dt><dd>' + (esc(r.match_note) || '—') + '</dd>'
        + '<dt>Language</dt><dd>' + (r.language === 'es' ? 'Spanish' : 'English') + '</dd>'
        + '<dt>Signed</dt><dd>' + esc(when(r.signed_at)) + '</dd>'
        + '<dt>18+ and agreed</dt><dd>' + (r.adult_and_agree ? 'Yes' : 'No') + '</dd>'
        + '<dt>IP address</dt><dd>' + esc(r.ip) + '</dd>'
        + '<dt>Release version</dt><dd>' + esc(r.release_version) + '</dd>'
        + '</dl><img src="' + esc(r.signature) + '" alt="Signature of ' + esc(r.name) + '" width="600" height="180" loading="lazy"></article>';
    }).join('');
    msg.textContent = all.length ? (rows.length + ' of ' + all.length + ' signed releases') : 'No signed releases yet.';
  }

  function load(key) {
    msg.textContent = 'Loading…';
    fetch('/api/releases', { headers: { 'X-Admin-Key': key }, cache: 'no-store' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, j: j }; }); })
      .then(function (res) {
        if (res.status === 401) { sessionStorage.removeItem(KEY); msg.textContent = 'That passcode is not right. Try again.'; keyEl.focus(); return; }
        if (res.status === 503) { msg.textContent = 'The list is locked because no passcode has been set up yet. Ask Ed to set it.'; return; }
        if (!res.j.ok) throw new Error();
        sessionStorage.setItem(KEY, key);
        all = res.j.releases || [];
        form.hidden = true; bar.hidden = false;
        render();
      })
      .catch(function () { msg.textContent = "Couldn't load the list. Check the connection and try again."; });
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); if (keyEl.value) load(keyEl.value); });
  find.addEventListener('input', render);
  document.getElementById('ad-print').addEventListener('click', function () { window.print(); });
  document.getElementById('ad-out').addEventListener('click', function () {
    sessionStorage.removeItem(KEY); all = []; list.innerHTML = ''; bar.hidden = true; form.hidden = false; keyEl.value = ''; msg.textContent = 'Locked.';
  });
  var saved = sessionStorage.getItem(KEY);
  if (saved) load(saved);
})();
