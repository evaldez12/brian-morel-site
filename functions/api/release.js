/*
  Street-interview releases (e-sign). Separate from the lead form on purpose:
  signers are strangers filmed on the street, not leads, so nothing here goes to GoHighLevel or CRC.

  POST /api/release    saves one signed release in the RELEASES KV namespace
  GET  /api/releases   lists every signed release; needs the X-Admin-Key header to match
                       the RELEASE_ADMIN_KEY secret (set it with: npx wrangler secret put RELEASE_ADMIN_KEY).
                       If the secret is not set, the list stays locked.

  The release text lives in /release/index.html and proposal/contracts/street-interview-release.md.
  If the wording changes, bump RELEASE_VERSION so every record shows which text was signed.
*/

export const RELEASE_VERSION = 'street-release-v1-2026-12-26';
const MAX_SIGNATURE = 250000; // characters of PNG data URL (about 180 KB)

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });

function clean(v, max = 200) {
  return typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max) : '';
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

export async function saveRelease(request, env) {
  if (!env.RELEASES) return json({ ok: false, error: 'not_ready' }, 503);
  const len = Number(request.headers.get('content-length') || 0);
  if (len > 400000) return json({ ok: false, error: 'too_large' }, 413);
  let b;
  try { b = await request.json(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }

  const rec = {
    name: clean(b.name, 120),
    contact: clean(b.contact, 160),
    place: clean(b.place, 160),
    filmed_on: clean(b.filmed_on, 10),
    match_note: clean(b.match_note, 200),
    name_display: b.name_display === 'first' ? 'first' : b.name_display === 'none' ? 'none' : '',
    adult_and_agree: b.adult_and_agree === true,
    language: b.language === 'es' ? 'es' : 'en',
    signature: typeof b.signature === 'string' ? b.signature : '',
  };

  const errors = {};
  if (rec.name.length < 2) errors.name = 'name';
  if (!rec.place) errors.place = 'place';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(rec.filmed_on) || isNaN(Date.parse(rec.filmed_on + 'T12:00:00Z'))) errors.filmed_on = 'date';
  if (!rec.name_display) errors.name_display = 'name_display';
  if (!rec.adult_and_agree) errors.adult_and_agree = 'agree';
  if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(rec.signature) || rec.signature.length < 1500) errors.signature = 'signature';
  if (rec.signature.length > MAX_SIGNATURE) errors.signature = 'signature';
  if (Object.keys(errors).length) return json({ ok: false, error: 'invalid', fields: Object.keys(errors) }, 400);

  const now = new Date();
  const id = now.toISOString().replace(/[-:TZ.]/g, '').slice(0, 14) + '-' + crypto.randomUUID().slice(0, 6);
  const record = {
    id,
    ...rec,
    release_version: RELEASE_VERSION,
    signed_at: now.toISOString(),
    ip: request.headers.get('cf-connecting-ip') || '',
    user_agent: clean(request.headers.get('user-agent') || '', 300),
  };
  await env.RELEASES.put('rel:' + id, JSON.stringify(record));
  return json({ ok: true, id: id.slice(-6).toUpperCase() });
}

export async function listReleases(request, env) {
  if (!env.RELEASES || !env.RELEASE_ADMIN_KEY) return json({ ok: false, error: 'locked' }, 503);
  if (!timingSafeEqual(request.headers.get('x-admin-key') || '', env.RELEASE_ADMIN_KEY)) {
    return json({ ok: false, error: 'wrong_key' }, 401);
  }
  const items = [];
  let cursor;
  do {
    const page = await env.RELEASES.list({ prefix: 'rel:', cursor });
    const vals = await Promise.all(page.keys.map((k) => env.RELEASES.get(k.name)));
    vals.forEach((v) => { if (v) { try { items.push(JSON.parse(v)); } catch {} } });
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
  items.sort((a, b) => (a.signed_at < b.signed_at ? 1 : -1));
  return json({ ok: true, releases: items });
}
