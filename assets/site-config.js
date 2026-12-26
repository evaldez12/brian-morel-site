/*
  Site settings. Fill these in once, and every page picks them up.
  Anything left blank shows a highlighted [placeholder] on the legal pages
  or simply switches that feature off (pixel, booking embed, spam check).
  Secrets (GoHighLevel token, Meta access token) never go here. They live in
  Cloudflare Pages > Settings > Environment variables. See LAUNCH notes.
*/
window.SITE_CONFIG = {
  previewMode: true,        // true = forms don't send anything (concept preview). Set to false at launch.
  brandName: 'The Score Room',
  legalName: 'Prestigious Enterprise Corp', // PA business corporation, entity #13977447 (verified on file.dos.pa.gov 2026-12-17); brand is a DBA
  ownerName: 'Brian Morel',
  mailingAddress: '502 W 7th St, Suite 100, Erie, PA 16502',       // Bizee virtual address or office address, used on legal pages
  phone: '+19299441265',                // E.164 for links, e.g. '+12125550100'
  phoneDisplay: '(929) 944-1265',         // e.g. '(212) 555-0100'
  email: 'info@prestigiousentcorp.com',                // e.g. 'brian@yourdomain.com' (free via Cloudflare Email Routing)
  instagram: 'https://instagram.com/ceoteddy_',
  smsProgramName: 'The Score Room',
  effectiveDate: '',        // date the legal pages take effect, e.g. 'January 5, 2027'

  clientPortalUrl: 'https://www.secureclientaccess.com/login', // Credit Repair Cloud client login (same page for every CRC company; clients sign in with the account Brian invites them to)
  creditMonitoring: {       // the score app clients use (IdentityIQ today; Brian may switch). Shown on /client-center/
    name: 'MyFreeScoreNow',
    loginUrl: 'https://member.myfreescorenow.com/login',
    signupUrl: 'https://app.myfreescorenow.com/enroll/B04D0270', // Brian's referral link for new clients (from Brian 2026-12-26; clean URL, not the Mandrill email tracker)
    earnsReferralFee: false // Brian confirmed 2026-12-26 he is NOT paid for sign-ups, so no FTC note. If that ever changes, set true (note must stay next to the link)
  },
  cfAnalyticsToken: '',     // Cloudflare Web Analytics token (free, no cookies). Blank = off
  resultsApproved: true,    // set true ONLY when every result and quote on the page has proof and a signed release.
                            // While false, results show in preview but hide automatically once previewMode is false.
  serviceArea: ['United States'], // used in the business details Google reads
  mobileBar: true,          // Call / Text / Book bar on phones
  smsOptIn: true,           // text-message consent box on forms. ON for Brian's MANUAL texts from his own phone only (Ed, 2026-12-18). Never send automated/bulk texts from GoHighLevel: carriers don't allow them for credit repair

  bookingEmbedUrl: '',      // GoHighLevel calendar link, shown on the thank-you page
  metaPixelId: '',          // Meta Pixel ID; leave blank until the ad account exists
  turnstileSiteKey: '',     // optional Cloudflare Turnstile spam check (free)

  fundingFeeTerms: '',      // e.g. 'X% of approved funding, due only after you are funded'
  giveaway: {
    live: false,             // shows the giveaway pop-up and footer link on the main site. false when no giveaway is running
    startDate: '',          // e.g. 'January 6, 2027'
    endDate: '',            // e.g. 'January 19, 2027'
    endDateISO: '',         // e.g. '2027-01-19T23:59:00-05:00', drives the countdown
    drawingDate: '',        // e.g. 'January 20, 2027'
    eligibleStates: 'New York, New Jersey, and Connecticut',
    prize1Value: '',        // approximate retail value, e.g. '$1,494'
    prize2Value: '',
    prize3Value: '',
    totalValue: ''          // must stay under $5,000 (NY registration and bond threshold)
  }
};
