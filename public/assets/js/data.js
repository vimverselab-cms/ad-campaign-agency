/* ============================================================
   PARIPLAN MEDIA — business data (sample).
   Benchmarks, reports and brands are fictional samples.
   Channel names are generic on purpose: rename them to the
   platforms you actually buy (text only, no logos).
   ============================================================ */
window.DATA = {
  objectives: [
    { id: 'awareness', name: 'Awareness', short: 'Be seen', icon: 'megaphone', resultLabel: null,
      blurb: 'Reach the most people in your audience at a steady frequency. Judged on reach and cost per 1,000 impressions.' },
    { id: 'traffic', name: 'Traffic', short: 'Get visits', icon: 'mouse-pointer-click', resultLabel: 'Landing visits', landing: [60, 85],
      blurb: 'Send interested people to a site, menu or catalogue. Judged on clicks, cost per click and landing rate.' },
    { id: 'leads', name: 'Leads', short: 'Get enquiries', icon: 'contact', resultLabel: 'Leads', factor: 1,
      blurb: 'Collect calls, chats and form enquiries a sales team can follow up. Judged on cost per lead and lead quality.' },
    { id: 'sales', name: 'Sales', short: 'Get orders', icon: 'shopping-bag', resultLabel: 'Orders', factor: 0.55,
      blurb: 'Drive orders online or on a marketplace. Judged on cost per order and return on ad spend.' },
    { id: 'installs', name: 'App installs', short: 'Get installs', icon: 'smartphone', resultLabel: 'Installs', factor: 1.3,
      blurb: 'Grow installs and first opens for an app. Judged on cost per install and day-7 retention.' }
  ],

  /* cpm: ৳ per 1,000 impressions [low, high] · ctr, cvr: % [low, high] (null for offline) · minBudget: per campaign */
  channels: [
    { id: 'social-feed', name: 'Social feed ads', short: 'Social feed', type: 'digital', icon: 'layout-list',
      image: 'photo-1488509082528-cefbba5ad692', imageAlt: 'A person scrolling on a smartphone',
      pitch: 'Image, carousel and video ads in the main social feeds, targeted by age, area and interests.',
      objectives: ['awareness', 'traffic', 'leads', 'sales', 'installs'],
      cpm: [70, 160], ctr: [0.8, 1.6], cvr: [2, 6], frequency: 2.8, minBudget: 30000, leadDays: 3,
      formats: [{ name: 'Single image', spec: '1080×1080 or 1080×1350, up to 125 characters' }, { name: 'Carousel', spec: '2–10 cards, 1080×1080 each' }, { name: 'In-feed video', spec: '6–30s, 4:5 or 9:16, captions on' }, { name: 'Instant form', spec: '3–5 fields, prefilled name and phone' }],
      bestFor: ['Launching to a wide audience fast', 'Bangla creative that needs testing', 'Lead forms for services'], notIdeal: ['Very niche B2B buyers', 'Long, technical messages'],
      pairs: ['search', 'short-video', 'click-to-chat'] },
    { id: 'search', name: 'Search ads', short: 'Search', type: 'digital', icon: 'search',
      image: 'photo-1460925895917-afdab827c52f', imageAlt: 'A laptop on a glass table showing charts',
      pitch: 'Text ads shown when people search for what you sell. Highest intent, higher cost per click.',
      objectives: ['traffic', 'leads', 'sales', 'installs'],
      cpm: [250, 600], ctr: [3, 7], cvr: [4, 10], frequency: 1.4, minBudget: 40000, leadDays: 3,
      formats: [{ name: 'Responsive text ad', spec: '15 headlines × 30 characters, 4 descriptions × 90' }, { name: 'Call extension', spec: 'Office hours only, tracked number' }, { name: 'Sitelinks', spec: '4–6 links to key pages' }],
      bestFor: ['Demand that already exists', 'Admissions, clinics, real estate enquiries', 'Brand-name protection'], notIdeal: ['New categories nobody searches for yet', 'Pure awareness'],
      pairs: ['social-feed', 'display', 'marketplace'] },
    { id: 'online-video', name: 'Online video (pre-roll)', short: 'Online video', type: 'digital', icon: 'clapperboard',
      image: 'photo-1758273706831-3df20dcfdafe', imageAlt: 'A woman watching a video on her smartphone',
      pitch: 'Skippable and bumper ads before and during online videos, bought on views and reach.',
      objectives: ['awareness', 'traffic'],
      cpm: [90, 220], ctr: [0.3, 0.8], cvr: [1, 3], frequency: 3, minBudget: 50000, leadDays: 5,
      formats: [{ name: 'Skippable in-stream', spec: '15–30s, brand in first 5 seconds' }, { name: 'Bumper', spec: '6s, non-skippable' }, { name: 'Companion banner', spec: '300×60' }],
      bestFor: ['Storytelling launches', 'Eid and Boishakh brand films', 'Building recall before search'], notIdeal: ['Direct response on small budgets'],
      pairs: ['social-feed', 'search', 'radio'] },
    { id: 'short-video', name: 'Short-form video ads', short: 'Short video', type: 'digital', icon: 'film',
      image: 'photo-1543525469-65b61cc2bc06', imageAlt: 'A person filming with a smartphone',
      pitch: 'Full-screen vertical video between short clips. Cheap reach with a younger audience.',
      objectives: ['awareness', 'traffic', 'sales', 'installs'],
      cpm: [50, 130], ctr: [0.6, 1.4], cvr: [1.5, 4], frequency: 3.2, minBudget: 30000, leadDays: 4,
      formats: [{ name: 'Vertical video', spec: '9:16, 9–21s, sound on, captions burned in' }, { name: 'Spark-style boost', spec: 'Boost an organic or creator post' }],
      bestFor: ['18–30 audiences', 'Fashion, food and gadgets', 'App installs'], notIdeal: ['Audiences above 45', 'Formal B2B messages'],
      pairs: ['creator', 'social-feed', 'marketplace'] },
    { id: 'display', name: 'Display & programmatic', short: 'Display', type: 'digital', icon: 'layout-grid',
      image: 'photo-1686061592689-312bbfb5c055', imageAlt: 'A computer screen with a bar chart',
      pitch: 'Banner and native ads across news, lifestyle and app inventory, bought by audience and placement.',
      objectives: ['awareness', 'traffic'],
      cpm: [35, 90], ctr: [0.15, 0.5], cvr: [0.8, 2.5], frequency: 4, minBudget: 40000, leadDays: 5,
      formats: [{ name: 'Standard banners', spec: '300×250, 320×50, 728×90, 160×600' }, { name: 'Native', spec: '1200×628 image, 25-character title' }, { name: 'Retargeting', spec: 'Site visitors of the last 30 days' }],
      bestFor: ['Low-cost frequency', 'Retargeting site visitors'], notIdeal: ['Lead quality on its own'],
      pairs: ['search', 'online-video'] },
    { id: 'click-to-chat', name: 'Click-to-chat ads', short: 'Click-to-chat', type: 'digital', icon: 'messages-square',
      image: 'photo-1726066012749-f81bf4422d4e', imageAlt: 'A person holding a phone in front of a laptop',
      pitch: 'Ads that open a chat with your team, the way many Bangladeshi buyers prefer to ask first.',
      objectives: ['leads', 'sales'],
      cpm: [80, 180], ctr: [1, 2.2], cvr: [8, 18], frequency: 2.5, minBudget: 25000, leadDays: 3,
      formats: [{ name: 'Chat ad', spec: 'Image or video with a prefilled first question' }, { name: 'Quick replies', spec: '3–4 buttons for common questions' }],
      bestFor: ['Real estate, education, clinics', 'F-commerce shops that sell in chat'], notIdeal: ['Teams without staff to answer chats fast'],
      pairs: ['social-feed', 'sms'] },
    { id: 'creator', name: 'Creator seeding', short: 'Creators', type: 'digital', icon: 'sparkles',
      image: 'photo-1641604210418-9c32f8f05ca0', imageAlt: 'A woman sitting on the floor looking at her phone',
      pitch: 'Paid posts and short reviews by mid-size local creators, boosted to a matching audience.',
      objectives: ['awareness', 'traffic', 'sales'],
      cpm: [150, 400], ctr: [0.8, 2], cvr: [1, 3], frequency: 1.8, minBudget: 60000, leadDays: 10,
      formats: [{ name: 'Creator post', spec: '1 reel or video + 2 stories, usage rights 30 days' }, { name: 'Whitelisted boost', spec: 'Post boosted from the creator handle' }],
      bestFor: ['Beauty, fashion and food', 'Trust for new brands'], notIdeal: ['Regulated claims (health, finance)'],
      pairs: ['short-video', 'marketplace'] },
    { id: 'marketplace', name: 'Marketplace & retail media', short: 'Marketplace', type: 'digital', icon: 'store',
      image: 'photo-1768987439370-bd60d3d0b28b', imageAlt: 'A person scrolling through online shopping on a phone',
      pitch: 'Sponsored listings and banners inside online marketplaces, next to the buy button.',
      objectives: ['sales', 'traffic'],
      cpm: [120, 300], ctr: [1.5, 3.5], cvr: [3, 8], frequency: 2, minBudget: 40000, leadDays: 4,
      formats: [{ name: 'Sponsored product', spec: 'Existing listing, keyword or category targeting' }, { name: 'Store banner', spec: '1200×400 and 750×750' }],
      bestFor: ['Sellers already listed on marketplaces', 'Campaign days and Eid sales'], notIdeal: ['Services and leads'],
      pairs: ['social-feed', 'search', 'short-video'] },
    { id: 'sms', name: 'SMS & push blasts', short: 'SMS & push', type: 'digital', icon: 'message-square-text',
      image: 'photo-1512428559087-560fa5ceab42', imageAlt: 'A person holding a white smartphone',
      pitch: 'Masked-sender SMS and app push to opted-in lists, priced per 1,000 messages.',
      objectives: ['traffic', 'leads', 'sales'],
      cpm: [350, 600], ctr: [1, 3], cvr: [2, 6], frequency: 1, minBudget: 20000, leadDays: 2,
      formats: [{ name: 'Masked SMS', spec: '160 Latin or 70 Bangla characters per part' }, { name: 'Push', spec: 'Title 40 + body 120 characters' }],
      bestFor: ['Existing customers and opted-in lists', 'Reminders before a sale'], notIdeal: ['Cold audiences without consent'],
      pairs: ['click-to-chat', 'marketplace'] },
    { id: 'ooh', name: 'Billboards & OOH', short: 'Billboards', type: 'offline', icon: 'rectangle-horizontal',
      image: 'photo-1776979699155-2660ef0703bf', imageAlt: 'A traffic jam in a city street with billboards',
      pitch: 'Billboards, digital screens and flyover panels on busy Dhaka and Chattogram roads, by the month.',
      objectives: ['awareness'],
      cpm: [40, 120], ctr: null, cvr: null, frequency: 6, minBudget: 150000, leadDays: 14,
      formats: [{ name: 'Static billboard', spec: '20×10 ft to 40×20 ft, print-ready PDF' }, { name: 'Digital screen', spec: '10s loop, 1920×1080' }],
      bestFor: ['Market-wide launches', 'Real estate and FMCG', 'Local presence near a store'], notIdeal: ['Small budgets', 'Measuring clicks'],
      pairs: ['radio', 'social-feed'] },
    { id: 'radio', name: 'FM radio spots', short: 'FM radio', type: 'offline', icon: 'radio',
      image: 'photo-1779223372788-67f9c182d72b', imageAlt: 'A man broadcasting live in a radio studio',
      pitch: 'Spots and sponsored segments on city FM stations, strongest in traffic hours.',
      objectives: ['awareness'],
      cpm: [30, 80], ctr: null, cvr: null, frequency: 5, minBudget: 80000, leadDays: 7,
      formats: [{ name: 'Spot', spec: '20s or 30s, Bangla script' }, { name: 'Segment sponsor', spec: '“Brought to you by” mentions + 1 live read' }],
      bestFor: ['Commuter audiences', 'Repeating a simple offer'], notIdeal: ['Visual products'],
      pairs: ['ooh', 'online-video'] },
    { id: 'print', name: 'Newspaper print', short: 'Print', type: 'offline', icon: 'newspaper',
      image: 'photo-1495020689067-958852a7765e', imageAlt: 'A man sitting on a bench reading a newspaper',
      pitch: 'Display and classified insertions in national and city dailies, for credibility and older readers.',
      objectives: ['awareness'],
      cpm: [180, 420], ctr: null, cvr: null, frequency: 1.5, minBudget: 100000, leadDays: 5,
      formats: [{ name: 'Display ad', spec: 'Quarter, half or full page, 300 dpi' }, { name: 'Front-page strip', spec: 'Colour, booked a week ahead' }],
      bestFor: ['Admissions, real estate, corporate notices', 'Audiences above 40'], notIdeal: ['Young audiences', 'Fast tests'],
      pairs: ['search', 'ooh'] }
  ],

  /* Objective presets: share of budget per channel (%). Each preset sums to 100. */
  presets: {
    awareness: { 'social-feed': 25, 'online-video': 20, 'short-video': 15, display: 10, creator: 5, ooh: 15, radio: 5, print: 5 },
    traffic: { 'social-feed': 30, search: 25, 'short-video': 15, display: 15, creator: 5, marketplace: 5, sms: 5 },
    leads: { 'social-feed': 30, search: 30, 'click-to-chat': 20, 'short-video': 5, display: 5, sms: 10 },
    sales: { 'social-feed': 25, search: 20, marketplace: 25, 'click-to-chat': 10, 'short-video': 10, creator: 5, sms: 5 },
    installs: { 'social-feed': 30, 'short-video': 25, search: 20, 'online-video': 10, display: 10, sms: 5 }
  },

  regions: [
    { id: 'dhaka', name: 'Dhaka' }, { id: 'chattogram', name: 'Chattogram' }, { id: 'sylhet', name: 'Sylhet' },
    { id: 'khulna', name: 'Khulna' }, { id: 'rajshahi', name: 'Rajshahi' }, { id: 'nationwide', name: 'Nationwide' }
  ],

  industries: [
    { id: 'fmcg', name: 'FMCG & packaged food', icon: 'shopping-basket', objective: 'awareness', channels: ['online-video', 'ooh', 'social-feed'], note: 'Reach first, then retail-media pushes on campaign days.' },
    { id: 'fashion', name: 'Fashion e-commerce', icon: 'shirt', objective: 'sales', channels: ['marketplace', 'short-video', 'creator'], note: 'Eid and winter drops, catalogue ads and creator try-ons.' },
    { id: 'realestate', name: 'Real estate', icon: 'building-2', objective: 'leads', channels: ['search', 'click-to-chat', 'print'], note: 'High-intent enquiries and site-visit bookings.' },
    { id: 'education', name: 'Education & admissions', icon: 'graduation-cap', objective: 'leads', channels: ['search', 'social-feed', 'sms'], note: 'Admission-season bursts from October to January.' },
    { id: 'health', name: 'Clinics & diagnostics', icon: 'stethoscope', objective: 'leads', channels: ['search', 'click-to-chat', 'social-feed'], note: 'Call and chat leads, with careful, claim-free copy.' },
    { id: 'gadgets', name: 'Electronics & gadgets', icon: 'headphones', objective: 'sales', channels: ['search', 'marketplace', 'short-video'], note: 'Launch-week reviews and price-drop retargeting.' },
    { id: 'food', name: 'Restaurants & cloud kitchens', icon: 'utensils', objective: 'traffic', channels: ['social-feed', 'short-video', 'creator'], note: 'Menu traffic around lunch, iftar and weekend nights.' },
    { id: 'travel', name: 'Travel & hotels', icon: 'plane', objective: 'leads', channels: ['search', 'social-feed', 'online-video'], note: 'Holiday packages before Eid and winter breaks.' }
  ],

  /* Hero dashboard (sample campaign, fictional). */
  hero: {
    label: 'Sample campaign · Boishakh launch · Week 4 of 6',
    reach: 1240000, clicks: 38600, cpc: 4.82,
    reachDelta: '+18%', clicksDelta: '+9%', cpcDelta: '−6%',
    line: [22, 30, 28, 41, 47, 44, 58, 63, 61, 72, 79, 86],
    bars: [{ channel: 'social-feed', value: 38 }, { channel: 'online-video', value: 24 }, { channel: 'short-video', value: 18 }, { channel: 'search', value: 12 }, { channel: 'radio', value: 8 }],
    pacing: 64
  },

  /* Sample reports — fictional brands, per-channel weekly figures. Everything else is computed from these rows. */
  reports: [
    { id: 'launch', tab: 'Awareness launch', brand: 'Nodi Tea Co.', tag: 'Fictional tea brand', objective: 'awareness',
      period: '6-week Boishakh launch · Dhaka & Chattogram', planned: 1140000, weeks: 6, weeksPlanned: 6,
      targets: { impressions: 11000000, cpm: 110 },
      rows: [
        { channel: 'social-feed', spend: [77300, 80100, 65400, 67700, 61800, 60800], impressions: [577148, 647733, 531872, 571280, 621834, 524929], clicks: [6670, 8234, 7369, 7733, 7786, 5847], results: [0, 0, 0, 0, 0, 0] },
        { channel: 'online-video', spend: [61800, 63000, 51200, 48600, 41100, 40900], impressions: [404151, 487353, 314849, 280084, 298293, 324462], clicks: [2751, 2872, 2002, 2023, 2138, 1847], results: [0, 0, 0, 0, 0, 0] },
        { channel: 'short-video', spend: [47500, 48400, 35700, 38500, 35800, 32800], impressions: [580721, 495416, 451423, 460854, 514873, 366111], clicks: [7055, 6018, 4972, 4402, 5396, 4875], results: [0, 0, 0, 0, 0, 0] },
        { channel: 'radio', spend: [36100, 35500, 28200, 28000, 25700, 26800], impressions: [774034, 724458, 545319, 523655, 557108, 532231], clicks: [0, 0, 0, 0, 0, 0], results: [0, 0, 0, 0, 0, 0] }
      ],
      notes: ['Moved 8% of online-video budget to short-form video after week 3: cost per 1,000 was 41% lower for the same audience.', 'Radio impressions are estimated listeners from station figures; no clicks are measured.', 'Bangla-first creative beat the English version on completion rate in every week.'] },
    { id: 'leads', tab: 'Lead generation', brand: 'Shikor Admission Coaching', tag: 'Fictional coaching centre', objective: 'leads',
      period: '8-week admission season · Dhaka · in progress (week 5)', planned: 740000, weeks: 5, weeksPlanned: 8,
      plannedToDate: 451400,
      targets: { results: 3800, cpr: 190 },
      rows: [
        { channel: 'social-feed', spend: [27500, 31200, 34900, 32900, 31700], impressions: [227121, 255948, 342922, 308908, 259326], clicks: [2938, 3687, 4502, 4401, 2890], results: [124, 147, 176, 218, 116] },
        { channel: 'search', spend: [22700, 29400, 29400, 33100, 28800], impressions: [64648, 81812, 60757, 69804, 78853], clicks: [4003, 4253, 3771, 4222, 3602], results: [259, 322, 319, 280, 209] },
        { channel: 'click-to-chat', spend: [18300, 22200, 22900, 21500, 21600], impressions: [156989, 191718, 157355, 149004, 152540], clicks: [2833, 3690, 2306, 2729, 2362], results: [381, 449, 310, 426, 374] },
        { channel: 'sms', spend: [6100, 6900, 8100, 7300, 8300], impressions: [12263, 14403, 16442, 14274, 20290], clicks: [229, 242, 359, 260, 552], results: [8, 11, 12, 12, 27] }
      ],
      notes: ['Click-to-chat gives the cheapest leads; two more counsellors were added to the chat desk in week 4 so replies stay under 10 minutes.', 'Week 5 dipped because of the exam-week holiday; budget is paced slightly under plan on purpose.', 'SMS goes only to past enquirers who opted in; it is a reminder channel, not a lead source.'] },
    { id: 'sales', tab: 'Marketplace sales', brand: 'Kapor Lane', tag: 'Fictional fashion label', objective: 'sales',
      period: '6-week Eid collection · nationwide', planned: 880000, weeks: 6, weeksPlanned: 6,
      targets: { results: 3200, cpr: 300 },
      rows: [
        { channel: 'marketplace', spend: [38800, 40300, 46000, 52700, 62200, 64700], impressions: [154652, 177396, 234033, 248759, 322143, 276139], clicks: [4431, 5396, 7269, 7451, 7816, 8226], results: [135, 163, 236, 219, 227, 302] },
        { channel: 'social-feed', spend: [28200, 30800, 35100, 40600, 45800, 42600], impressions: [277889, 265164, 354308, 363020, 439737, 387820], clicks: [3607, 3634, 4437, 4793, 6274, 4597], results: [69, 102, 86, 111, 112, 117] },
        { channel: 'short-video', spend: [17400, 19600, 25600, 28100, 27800, 28000], impressions: [219065, 197207, 271181, 311952, 384053, 415906], clicks: [2418, 2351, 3453, 3722, 3517, 4901], results: [37, 44, 43, 69, 46, 93] },
        { channel: 'search', spend: [13700, 16100, 19700, 20100, 22700, 22900], impressions: [37962, 39045, 42861, 54877, 48346, 55312], clicks: [1748, 2466, 2209, 3377, 2694, 2682], results: [75, 96, 86, 162, 91, 89] },
        { channel: 'creator', spend: [10400, 13600, 13300, 15500, 17800, 18500], impressions: [35456, 61889, 63493, 49681, 59523, 70098], clicks: [530, 886, 925, 857, 1123, 1039], results: [6, 9, 9, 11, 15, 11] }
      ],
      notes: ['Spend ramps towards Chand Raat on purpose: the last two weeks carry 40% of the budget.', 'Creator posts drove few direct orders but lifted branded search in the same weeks.', 'Marketplace sponsored listings had the best cost per order; their daily cap was raised twice.'] }
  ],

  faqs: [
    { q: 'What is the smallest budget you plan for?', a: 'The planner starts at ৳50,000 of media for one campaign. Below that, one or two digital channels usually work better than a mix, and we will say so in the proposal.' },
    { q: 'Are the forecasts a promise?', a: 'No. Forecasts are ranges built from sample benchmarks. Real results depend on your offer, creative, season and competition. We set targets together after the first two weeks of data.' },
    { q: 'Do you charge a fee on top of the media budget?', a: 'Yes. Media is billed at cost with the platform’s own invoices. Our fee depends on the working model: a flat plan fee, or a share of spend with a monthly minimum. VAT applies to fees and add-ons.' },
    { q: 'Who pays the platforms?', a: 'On most campaigns you fund the ad accounts directly and keep ownership of them. Where we buy on your behalf, media is invoiced at cost with the platform receipts attached.' },
    { q: 'Do you need our ad account password?', a: 'Never. If you want an audit or managed buying, you add us with view-only or partner access from your own account settings. Please do not send passwords or card details to anyone.' },
    { q: 'Can you make the creative too?', a: 'We plan and buy media. For campaigns that need assets, the add-ons cover a static set, a video edit, a landing page and Bangla/English copy. Bigger productions are quoted separately.' },
    { q: 'How fast can a campaign go live?', a: 'Digital channels need 3–5 working days after the brief is approved and assets are ready. Billboards need about two weeks to book and print; FM spots about a week.' },
    { q: 'What does the weekly report show?', a: 'Spend against plan, impressions, reach, clicks, results and cost per result by channel, plus what we changed that week and why. The reports page shows three samples.' },
    { q: 'Can we run campaigns outside Dhaka?', a: 'Yes. Digital channels target any district or the whole country. Billboards and FM are planned city by city, mainly Dhaka and Chattogram.' },
    { q: 'Is there a long contract?', a: 'Plan only is one-off. Managed buying and Performance partner run month to month with 30 days’ notice, billed per started 4-week month.' }
  ]
};
