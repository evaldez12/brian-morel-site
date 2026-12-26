/* Street-interview e-sign release (/release/). Posts to /api/release, which saves to KV.
   Shows "Signed" only after the server confirms the save. Nothing typed is lost on an error. */
(function () {
  var CFG = window.SITE_CONFIG || {};
  var body = document.body;
  var form = document.getElementById('rl-form');
  var card = document.getElementById('rl-card');
  var done = document.getElementById('rl-done');
  var canvas = document.getElementById('rl-canvas');
  var ctx = canvas.getContext('2d');
  var submitBtn = document.getElementById('rl-submit');
  var formErr = document.getElementById('rl-formerr');
  var PLACE_KEY = 'sr_release_place';
  var inked = 0;

  // Language toggle
  function setLang(l) {
    body.setAttribute('data-lang', l);
    document.documentElement.lang = l;
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-set-lang') === l ? 'true' : 'false');
    });
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-set-lang')); });
  });
  var lang = function () { return body.getAttribute('data-lang') === 'es' ? 'es' : 'en'; };

  // How to withdraw: the business phone and email from site-config.js
  var bits = [];
  if (CFG.phoneDisplay) bits.push(CFG.phoneDisplay);
  if (CFG.email) bits.push(CFG.email);
  if (bits.length) {
    var en = document.querySelector('[data-withdraw-en]'); if (en) en.textContent = ' (' + bits.join(' or ') + ')';
    var es = document.querySelector('[data-withdraw-es]'); if (es) es.textContent = ' (' + bits.join(' o ') + ')';
  }

  // Defaults: today's date, and the last place used on this phone
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  var dateEl = document.getElementById('rl-date');
  var placeEl = document.getElementById('rl-place');
  dateEl.value = today();
  try { placeEl.value = localStorage.getItem(PLACE_KEY) || ''; } catch (e) {}

  // Signature pad
  function sizeCanvas() {
    var r = canvas.getBoundingClientRect();
    var ratio = Math.max(window.devicePixelRatio || 1, 1);
    var keep = inked ? canvas.toDataURL('image/png') : null;
    canvas.width = Math.round(r.width * ratio);
    canvas.height = Math.round(r.height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0b1a10';
    if (keep) { var img = new Image(); img.onload = function () { ctx.drawImage(img, 0, 0, r.width, r.height); }; img.src = keep; }
  }
  var drawing = false, last = null;
  function pt(e) { var r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  canvas.addEventListener('pointerdown', function (e) {
    e.preventDefault(); drawing = true; last = pt(e);
    try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
    ctx.beginPath(); ctx.arc(last.x, last.y, 1.2, 0, Math.PI * 2); ctx.fillStyle = '#0b1a10'; ctx.fill();
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!drawing) return; e.preventDefault();
    var p = pt(e);
    ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    inked += Math.abs(p.x - last.x) + Math.abs(p.y - last.y);
    last = p;
    if (inked > 40) showErr('signature', false);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { canvas.addEventListener(t, function () { drawing = false; }); });
  function clearSig() { ctx.clearRect(0, 0, canvas.width, canvas.height); inked = 0; }
  document.getElementById('rl-clear').addEventListener('click', clearSig);
  window.addEventListener('resize', sizeCanvas);
  sizeCanvas();

  // Signature exported at a fixed size, white background, so the file stays small
  function sigData() {
    var out = document.createElement('canvas');
    out.width = 600; out.height = 180;
    var o = out.getContext('2d');
    o.fillStyle = '#fff'; o.fillRect(0, 0, 600, 180);
    o.drawImage(canvas, 0, 0, 600, 180);
    return out.toDataURL('image/png');
  }

  // Clear a field's error as soon as it's fixed
  form.addEventListener('input', function (e) {
    var n = e.target.name;
    if (n === 'name' && e.target.value.trim().length >= 2) showErr('name', false);
    if (n === 'place' && e.target.value.trim()) showErr('place', false);
    if (n === 'filmed_on' && e.target.value) showErr('filmed_on', false);
  });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'name_display') showErr('name_display', false);
    if (e.target.name === 'adult_and_agree' && e.target.checked) showErr('adult_and_agree', false);
  });

  function showErr(field, on) {
    var el = form.querySelector('[data-err="' + field + '"]');
    if (el) el.hidden = !on;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    formErr.hidden = true;
    var name = form.name.value.trim();
    var display = (form.querySelector('input[name="name_display"]:checked') || {}).value || '';
    var checks = {
      name: name.length >= 2,
      filmed_on: !!dateEl.value,
      place: !!placeEl.value.trim(),
      name_display: !!display,
      signature: inked > 40,
      adult_and_agree: document.getElementById('rl-agree').checked,
    };
    var firstBad = null;
    Object.keys(checks).forEach(function (k) { showErr(k, !checks[k]); if (!checks[k] && !firstBad) firstBad = k; });
    if (firstBad) {
      var target = { name: 'rl-name', filmed_on: 'rl-date', place: 'rl-place', name_display: null, signature: 'rl-canvas', adult_and_agree: 'rl-agree' }[firstBad];
      var el = target ? document.getElementById(target) : form.querySelector('input[name="name_display"]');
      if (el) { el.scrollIntoView({ block: 'center' }); if (el.focus) el.focus({ preventScroll: true }); }
      return;
    }
    submitBtn.disabled = true;
    var payload = {
      name: name,
      contact: form.contact.value.trim(),
      filmed_on: dateEl.value,
      place: placeEl.value.trim(),
      match_note: form.match_note.value.trim(),
      name_display: display,
      adult_and_agree: true,
      language: lang(),
      signature: sigData(),
    };
    fetch('/api/release', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok && j.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok) throw new Error((res.j && res.j.fields) ? 'fields' : 'server');
        try { localStorage.setItem(PLACE_KEY, payload.place); } catch (x) {}
        document.getElementById('rl-ref').textContent = res.j.id;
        card.hidden = true; done.hidden = false; done.focus();
        window.scrollTo(0, 0);
      })
      .catch(function () {
        formErr.textContent = lang() === 'es'
          ? 'No se pudo guardar la firma. Revise su conexión e intente otra vez. Lo que escribió sigue aquí.'
          : "We couldn't save the signature. Check the connection and try again. Everything you entered is still here.";
        formErr.hidden = false;
      })
      .then(function () { submitBtn.disabled = false; });
  });

  // Reset for the next person (keeps date, place and language)
  document.getElementById('rl-next').addEventListener('click', function () {
    var place = placeEl.value, date = dateEl.value;
    form.reset(); placeEl.value = place; dateEl.value = date;
    clearSig();
    ['name', 'filmed_on', 'place', 'name_display', 'signature', 'adult_and_agree'].forEach(function (k) { showErr(k, false); });
    done.hidden = true; card.hidden = false;
    window.scrollTo(0, 0);
    sizeCanvas();
    document.getElementById('rl-name').focus();
  });
})();
