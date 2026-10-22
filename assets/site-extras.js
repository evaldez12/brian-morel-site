/*
  Launch features shared by every page. Settings live in assets/site-config.js.

  1. Results gate     Anything marked data-result shows in preview. At launch it hides until
                      resultsApproved is true (proof + a signed release for every result shown).
                      Elements marked data-results-note get a "results vary" line.
  2. Client login     Links marked data-client-portal open Brian's Credit Repair Cloud portal.
  3. Mobile bar       Call / Text / Book bar pinned to the bottom on phones (main site only).
  4. Analytics        Cloudflare Web Analytics, free and cookie-free. Off until a token is set.
  5. Google details   Business details Google can read (schema.org), main site only.

  No GoHighLevel needed for any of these.
*/
(function () {
  var CFG = window.SITE_CONFIG || {};
  var PREVIEW = !!CFG.previewMode;
  var body = document.body;
  var MAIN = body && body.hasAttribute('data-main-site');

  function addCss(text) { var s = document.createElement('style'); s.textContent = text; document.head.appendChild(s); }

  // Small notice used in preview when a link isn't set up yet
  function toast(msg) {
    var t = document.getElementById('bmToast');
    if (!t) {
      addCss('#bmToast{position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:200;max-width:min(440px,calc(100vw - 32px));padding:12px 16px;border-radius:14px;background:#0b100d;border:1px solid rgba(43,226,106,.45);color:#f4f7f5;font:500 14px/1.4 Inter,system-ui,sans-serif;box-shadow:0 18px 40px -14px rgba(0,0,0,.8);transition:opacity .3s}');
      t = document.createElement('div'); t.id = 'bmToast'; t.setAttribute('role', 'status'); body.appendChild(t);
    }
    t.textContent = msg; t.style.opacity = '1';
    clearTimeout(t._h); t._h = setTimeout(function () { t.style.opacity = '0'; }, 3200);
  }

  // ---------- 1. Results gate ----------
  function results() {
    var approved = !!CFG.resultsApproved;
    if (!PREVIEW && !approved) {
      document.querySelectorAll('[data-result]').forEach(function (el) { el.remove(); });
      if (window.ScrollTrigger && window.ScrollTrigger.refresh) setTimeout(function () { window.ScrollTrigger.refresh(); }, 50);
    }
    var notes = document.querySelectorAll('[data-results-note]');
    if (notes.length) addCss('.bm-results-note{margin-top:22px;font-size:12px;line-height:1.55;opacity:.62;max-width:72ch}');
    notes.forEach(function (n) {
      n.classList.add('bm-results-note');
      n.textContent = 'Results vary. Every credit report is different, and past results don’t guarantee future results.'
        + (approved ? ' Shared with each client’s written permission, with names and personal details hidden.' : '');
    });
  }

  // ---------- 2. Client login ----------
  function portal() {
    var links = document.querySelectorAll('[data-client-portal]');
    if (!links.length) return;
    addCss('.bm-navr{display:flex;align-items:center;gap:18px}.bm-login{font-size:13px;font-weight:600;letter-spacing:.01em;opacity:.8;white-space:nowrap;text-decoration:none;color:inherit;transition:opacity .2s}.bm-login:hover{opacity:1}@media(max-width:640px){.bm-navr .bm-login{display:none}}');
    links.forEach(function (a) {
      if (CFG.clientPortalUrl) { a.href = CFG.clientPortalUrl; a.target = '_blank'; a.rel = 'noopener'; }
      else if (PREVIEW) {
        a.href = '#';
        a.addEventListener('click', function (e) { e.preventDefault(); toast('Client login opens Brian’s secure client portal, where clients track their progress. The link gets added at launch.'); });
      } else { a.remove(); }
    });
  }

  // ---------- 3. Mobile call / text / book bar ----------
  function mobileBar() {
    if (!MAIN || CFG.mobileBar === false) return;
    var hasPhone = !!CFG.phone;
    if (!hasPhone && !PREVIEW && !document.getElementById('book')) return;
    addCss(
      '#bmBar{display:none}'
      + '@media(max-width:768px){'
      + '#bmBar{position:fixed;top:auto;left:0;right:0;bottom:0;width:auto;height:auto;margin:0;box-sizing:border-box;z-index:95;display:grid;align-items:center;grid-template-columns:1fr 1fr 1.5fr;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:rgba(5,7,6,.94);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-top:1px solid rgba(43,226,106,.25);font:600 14px/1 Inter,system-ui,sans-serif;transition:transform .35s ease}'
      + '#bmBar.solo{grid-template-columns:1fr}'
      + '#bmBar.away{transform:translateY(110%)}'
      + '#bmBar a{display:flex;align-items:center;justify-content:center;gap:8px;box-sizing:border-box;height:46px;min-width:0;width:auto;margin:0;padding:0 10px;border-radius:999px;text-decoration:none;color:#f4f7f5;background:transparent;border:1px solid rgba(255,255,255,.18);font:600 14px/1 Inter,system-ui,sans-serif;letter-spacing:0;text-transform:none;white-space:nowrap;overflow:hidden;transform:none;box-shadow:none}'
      + '#bmBar a.book{background:#2BE26A;border-color:#2BE26A;color:#041007;font-weight:700}'
      + '#bmBar svg{width:17px;height:17px;flex:none}'
      + 'body.bm-has-bar{padding-bottom:calc(72px + env(safe-area-inset-bottom))}'
      + 'body.bm-has-bar #vsw{bottom:84px!important}'
      + 'body.bm-has-bar #bmPill{bottom:84px!important}'
      + 'body.bm-has-bar.bm-vsw #bmPill{bottom:136px!important}'
      + '}'
    );
    var icoPhone = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>';
    var icoText = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
    var bar = document.createElement('div');
    bar.id = 'bmBar';
    bar.setAttribute('role', 'navigation');
    bar.setAttribute('aria-label', 'Quick contact');
    var showContact = hasPhone || PREVIEW;
    if (showContact) {
      bar.innerHTML = '<a class="call" href="' + (hasPhone ? 'tel:' + CFG.phone : '#') + '">' + icoPhone + 'Call</a>'
        + '<a class="text" href="' + (hasPhone ? 'sms:' + CFG.phone : '#') + '">' + icoText + 'Text</a>';
    } else { bar.classList.add('solo'); }
    bar.innerHTML += '<a class="book" href="#book">Book a free call</a>';
    if (!hasPhone && PREVIEW) {
      bar.querySelectorAll('a.call, a.text').forEach(function (a) {
        a.addEventListener('click', function (e) { e.preventDefault(); toast('Call and Text use Brian’s business number, added at launch.'); });
      });
    }
    body.appendChild(bar);
    body.classList.add('bm-has-bar');
    var vsw = document.getElementById('vsw');
    if (vsw && getComputedStyle(vsw).display !== 'none') body.classList.add('bm-vsw');
    // Slide the bar away while the booking form is on screen, so it never covers the form
    var book = document.getElementById('book');
    if (book && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        bar.classList.toggle('away', entries[0].isIntersecting);
      }, { threshold: 0.15 }).observe(book);
    }
  }

  // ---------- 4. Cloudflare Web Analytics ----------
  function analytics() {
    if (!CFG.cfAnalyticsToken) return;
    var s = document.createElement('script');
    s.defer = true;
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', JSON.stringify({ token: CFG.cfAnalyticsToken }));
    document.head.appendChild(s);
  }

  // ---------- 5. Business details for Google ----------
  function schema() {
    if (!MAIN) return;
    var desc = document.querySelector('meta[name="description"]');
    var areas = CFG.serviceArea && CFG.serviceArea.length ? CFG.serviceArea : ['Manhattan', 'Brooklyn', 'Queens', 'The Bronx', 'Staten Island'];
    var data = {
      '@context': 'https://schema.org',
      '@type': 'FinancialService',
      name: CFG.legalName || CFG.brandName || 'Brian Morel Credit & Funding',
      description: desc ? desc.getAttribute('content') : 'Credit repair and funding strategy in New York City.',
      url: location.origin + '/',
      founder: { '@type': 'Person', name: CFG.ownerName || 'Brian Morel' },
      areaServed: areas.map(function (n) { return { '@type': 'AdministrativeArea', name: n + ', New York' }; }),
      knowsAbout: ['Credit repair', 'Credit reports', 'Business funding', 'Personal funding', 'Tax preparation'],
      sameAs: CFG.instagram ? [CFG.instagram] : []
    };
    if (CFG.phone) data.telephone = CFG.phone;
    if (CFG.email) data.email = CFG.email;
    if (CFG.bookingEmbedUrl) data.potentialAction = { '@type': 'ReserveAction', target: CFG.bookingEmbedUrl, name: 'Book a free credit review' };
    var s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify(data);
    document.head.appendChild(s);
  }

  function init() { results(); portal(); mobileBar(); analytics(); schema(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
