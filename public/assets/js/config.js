/* ============================================================
   PARIPLAN MEDIA — owner settings. Edit this file only.
   Every page reads these values through window.CONFIG.
   ============================================================ */
window.CONFIG = {
  brandName: 'Pariplan Media',
  tagline: 'Paid media, planned to the taka.',
  refPrefix: 'AD',
  whatsappNumber: '8801712000017',          // country code + number, digits only
  whatsappHello: 'Hello Pariplan Media, I would like to talk to a media planner.',
  currency: '৳',
  numberLocale: 'en-IN',                    // Bangladeshi grouping: 12,50,000
  contact: {
    phone: '01712-000017',
    email: 'plan@pariplan-media.example',
    address: 'Level 6, Shapla Tower, 42 Kemal Ataturk Avenue, Banani, Dhaka 1213',
    hours: 'Sun–Thu 10:00–19:00 · Sat 11:00–16:00'
  },
  social: { linkedin: '#', facebook: '#', youtube: '#' },

  limits: {
    minBudget: 50000,          // total media budget for one campaign
    maxBudget: 10000000,
    budgetStep: 10000,
    defaultBudget: 500000,
    minWeeks: 2,
    maxWeeks: 16,
    defaultWeeks: 6,
    leadDays: 5,               // earliest start = today + leadDays
    splitStep: 5,              // channel shares move in 5% steps
    maxNote: 400,
    maxMessage: 90,
    sentMax: 10
  },

  /* Working models (sample fees). rate = share of media spend; minPerMonth applies per started 4-week month. */
  models: [
    { id: 'plan', name: 'Plan only', flat: 25000,
      summary: 'A full media plan, flighting and forecast you run with your own team.',
      includes: ['Channel mix and budget split', 'Flight plan and pacing', 'KPI forecast ranges', 'One revision round'],
      bestFor: 'In-house teams who buy their own media' },
    { id: 'managed', name: 'Managed buying', rate: 0.15, minPerMonth: 15000,
      summary: 'We plan, set up, buy and optimise the campaign, with a weekly report.',
      includes: ['Everything in Plan only', 'Account setup and trafficking', 'Daily optimisation', 'Weekly report and call'],
      bestFor: 'Brands that want one team to run paid media', featured: true },
    { id: 'performance', name: 'Performance partner', rate: 0.10, minPerMonth: 20000, setup: 20000,
      summary: 'A lower share of spend plus setup, for always-on lead and sales programmes.',
      includes: ['Everything in Managed buying', 'Tracking and conversion setup', 'Creative testing plan', 'Monthly growth review'],
      bestFor: 'Always-on lead generation and e-commerce' }
  ],

  /* Add-ons (sample prices). per: 'once' or 'month' (per started 4-week month). */
  addons: [
    { id: 'static-set', name: 'Static creative set (8 sizes)', price: 12000, per: 'once' },
    { id: 'video-edit', name: '30-second video edit + cut-downs', price: 18000, per: 'once' },
    { id: 'landing', name: 'Campaign landing page', price: 35000, per: 'once' },
    { id: 'tracking', name: 'Tracking & conversion setup', price: 8000, per: 'once' },
    { id: 'bangla-copy', name: 'Bangla + English copy pack', price: 6000, per: 'once' },
    { id: 'dashboard', name: 'Live reporting dashboard', price: 5000, per: 'month' }
  ],

  vatRate: 0.15,                // VAT on agency fees and add-ons (media billed at cost)

  storageKeys: {
    theme: 'ad.theme.v1',
    plan: 'ad.plan.v1',
    sent: 'ad.sent.v1',
    filters: 'ad.filters.v1',
    audit: 'ad.audit.v1',
    grid: 'ad.grid.v1'
  }
};
