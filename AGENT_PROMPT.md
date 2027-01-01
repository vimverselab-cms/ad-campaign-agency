# AGENT PROMPT: Paid-Media Planning Agency with Campaign Plan Builder, Live Budget Split and KPI Forecast

## Step 0: Work inside this folder
This `AGENT_PROMPT.md` is already inside the project folder `ad-campaign-agency/`. Write every file **inside this same folder**. Do not create another project folder.

```
ad-campaign-agency/
├── AGENT_PROMPT.md     # this file (leave it)
├── README.md           # how to customise this theme (brand, colours, channels, benchmarks, fees, WhatsApp)
├── index.html          # landing (KPI dashboard hero, 01–07 numbered sections, quick split, models, FAQ)
├── channels.html       # channel directory: objective / type filters, sort, benchmark ranges, add to plan
├── channel.html        # one channel (reads ?id=...): formats, sample benchmarks, example split, add to plan
├── planner.html        # 4-step campaign plan builder: live budget split chart + KPI forecast + fee quote → WhatsApp
├── reports.html        # sample weekly report dashboards (3 fictional campaigns) + ad-account audit request → WhatsApp
├── policy.html         # privacy, terms, forecast disclaimer, billing & media-spend terms (hash-linkable)
└── assets/
    ├── CREDITS.md      # source + licence of every online image used
    ├── css/style.css   # design tokens (CSS variables), Swiss grid, charts, motion, print
    ├── img/            # logo (light/dark), favicon, fallback (SVG)
    └── js/
        ├── config.js   # brand, WhatsApp, fee models, add-ons, VAT, limits, storage keys (EDIT HERE ONLY)
        ├── data.js     # objectives, channels + benchmarks, presets, regions, industries, reports, FAQs
        ├── plan.js     # shared module: helpers, theme, chrome, overlays, forecast maths, split normaliser, SVG charts, plan store
        ├── app.js      # landing: hero dashboard, quick split, channel tiles, FAQ
        ├── channels.js # directory filters + channel detail page
        ├── planner.js  # builder steps, sliders, live chart, forecast table, quote, WhatsApp message
        ├── reports.js  # report tabs, charts, pacing, audit form, WhatsApp message
        └── policy.js   # table of contents scroll-sync
```

## Goal
A sharp, numbers-first site for a **paid-media planning and buying agency** in Dhaka. It is **not a portfolio or showcase agency site** (the org already has `creative-agency`): there are no case-study galleries, client logos or award walls. The product is the plan. Visitors browse the channels the agency plans (social feed, search, online video, billboards, FM radio, print …) with **sample benchmark ranges**, build a **campaign plan** (objective, audience, budget, flight, channel mix) with a **live budget split chart** and a **KPI forecast range**, see the agency's fee for managing it, and send the plan to the agency on WhatsApp for a proposal. A **reports** page shows what a weekly report looks like, using fictional sample campaigns, and takes an **ad-account audit request**.
This is a theme: nothing is bought, no ads are placed, no payment is taken and no result is guaranteed. Every action ends in a WhatsApp request a planner answers.

## Quality bar: this is a premium, sellable theme
This site is sold as a **commercial website theme**, so it must look and feel like a top template on a premium marketplace, not a quick demo.
- **Own visual identity.** Follow the "Media Plan" direction below exactly. Not a generic Tailwind starter or SaaS landing page: no gradient blobs, no centred hero, no same-size card grids. Strict 12-column Swiss grid, numbered sections, hairline rules, big numerals and hard-edged colour blocks.
- **Design tokens in one place.** Colours, fonts, radius, shadows in `tailwind.config` **and** as CSS variables in `style.css`, so a buyer rebrands by changing a few values.
- **Typography.** The Red Hat superfamily only: Display for headings and numerals, Text for body, Mono for figures, labels, section numbers and references. Fluid `clamp()` sizes, tight tracking on big headings, body line-height 1.6–1.7, ~70 characters per line, tabular figures (`font-variant-numeric: tabular-nums`) in every number column.
- **Spacing and depth.** 8px rhythm, 4px radius (6px on big panels), almost no shadow: depth comes from hairlines, solid blocks and one soft shadow on the hero dashboard and dialogs. Sections at 96–128px desktop padding.
- **States.** Hover, `focus-visible`, active and disabled on every control. Designed empty (no channel matches, plan without channels), error (invalid id, form errors, split not 100%), warning (channel below minimum budget) and success (request sent) states.
- **Micro-interactions.** The hero dashboard draws itself (line stroke, bars grow, counters tick); donut and stacked-bar segments glide when the split changes; numbers tick on change; grid columns flash faintly when a section enters; slider thumbs snap in 5% steps; staggered row reveals in tables; animated toasts. Animate only `transform`, `opacity` and SVG `stroke-dashoffset`, 150–700ms, easing `cubic-bezier(.22,1,.36,1)`.
- **Mobile first.** Full-screen mobile menu with numbered staggered links; the planner becomes one column with a sticky bottom bar (media budget · split total · Next); channel filters in a bottom sheet; tables scroll inside their own box with a fade edge; 44px tap targets; no horizontal page scroll at 360px.
- **Real content.** No lorem ipsum. Bangladesh context: Dhaka, Chattogram, Sylhet, Khulna, Rajshahi, nationwide; Eid, Pohela Boishakh, winter and admission-season campaigns; Bangla/English copy; taka with Bangladeshi grouping (`৳12,50,000`).
- **Consistency.** Header, footer, mobile menu, WhatsApp bubble, toasts and the chart components look and behave identically on every page.
- **SEO and sharing.** Unique `<title>`/description per page, Open Graph, SVG favicon, JSON-LD: `ProfessionalService` on home, `ItemList` on channels, `Service` on channel and planner, `WebPage` on reports and policy. Factual only (no ratings).
- **Accessibility.** WCAG AA contrast in both themes; landmarks; `alt` text; `aria-label` on icon buttons; sliders are real `<input type="range">` with a linked number field and `aria-valuetext` ("Search ads, 25 percent, ৳1,25,000"); every chart has a text table equivalent; report tabs are a real `tablist`; focus trap in menu/sheets/dialogs; `Esc` closes overlays; `aria-live="polite"` on result counts, split total and quote total; `prefers-reduced-motion` respected (charts render final state, no drawing).
- **Performance.** No chart libraries: hand-written SVG. Lazy images with width/height, CDN size parameters.

## Dual theme: light and dark (required)
Light is the lead mood (white paper, ultramarine ink). Dark is an equally polished "night desk" counterpart, not an inversion.
- Tailwind `darkMode: 'class'`; all colours from CSS variables (`--bg --surface --surface-2 --text --muted --border --primary --primary-ink --coral --grid --shadow …` plus 12 chart series colours `--c1 … --c12`) for `:root` and `.dark`, mapped into `tailwind.config`.
- Theme toggle (sun/moon rotate) in header and mobile menu; first visit follows `prefers-color-scheme`; saved in `ad.theme.v1`; no-flash head script; ~250ms colour cross-fade (none with reduced motion).
- Check both themes for: grid hairlines, section numerals, the hero dashboard, chart series contrast against the surface, slider tracks/thumbs, forecast table zebra rows, warning chips, form fields, focus rings, toasts, sheets, WhatsApp bubble, footer and logo variants.

## Tech rules (strict)
- Pure HTML, CSS, vanilla JavaScript. No frameworks, no build tools.
- Tailwind via CDN `https://cdn.tailwindcss.com` with `tailwind.config`. Container layout: `theme.container = { center: true, padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' }, screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1320px' } }`; every section's content sits in `<div class="container">`, full-bleed backgrounds stay on the section. Inside the container the layout uses `grid grid-cols-12` with explicit `col-span-*` (the Swiss grid).
- Lucide icons via CDN, pinned `https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js`; `lucide.createIcons()` after every render.
- Google Fonts, one stylesheet URL: **Red Hat Display** (headings, numerals), **Red Hat Text** (body, UI), **Red Hat Mono** (figures, labels, section numbers, refs).
- No `fetch` of local JSON; data lives in JS files. Root-relative paths without `.html`.
- Fully responsive (360px, 768px, 1024px, 1440px).

## Proven patterns to reuse
- **One shared module** `window.Plan` in `plan.js`: `esc`, `num`, `money`, `compact` (1.2M / 38.6K / ১২ লাখ style optional), `ref`, `waUrl`, storage helpers, theme, toasts, overlays (one scrim, body lock, focus return, Esc closes top), header/menu/footer/bubble, lookups (`channel(id)`, `objective(id)`), the **forecast engine** `forecast(channelId, budget)` → `{ impressions:[lo,hi], reach:[lo,hi], clicks:[lo,hi]|null, results:[lo,hi]|null, cpc:[lo,hi]|null }`, the **split normaliser** `rebalance(split, id, value)` (keeps integers summing to exactly 100), `presetSplit(objectiveId, channelIds)`, the **fee engine** `quote(plan)`, SVG chart renderers `donut(segments)`, `stackBar(segments)`, `lineChart(series)`, `barChart(values)`, and the plan store `Plan.store = { get, set, addChannel, removeChannel, has, count, clear, onChange }` (shared with channel pages' "Add to plan").
- **Event delegation** with data attributes (`data-add-channel`, `data-filter`, `data-open`, `data-close`, `data-step`) on `document`.
- **Safe storage:** versioned keys, every `localStorage` call in `try/catch`, parsed data validated, unknown channel ids dropped, numbers clamped to config limits.
- **Escape** every string put into `innerHTML` through `esc()`.
- **Forms:** 16px inputs on mobile, right `type`/`inputmode`/`autocomplete`, inline errors plus one error summary that scrolls into view and takes focus.

## Images (important)
- Free Unsplash photos only (`images.unsplash.com/photo-…`, never premium), from the CDN with `?w=…&q=80&auto=format&fit=crop`, each listed in `assets/CREDITS.md`. About 14 photos in total: the Swiss look is mostly typographic, photos sit in hard-edged rectangles on the grid.
- Photos show **media contexts**, never a brand: a planning session at a whiteboard, sticky-note plan on glass, analytics on a laptop, someone scrolling a phone, watching a video on a phone, a busy street with billboards, a radio studio, a person reading a newspaper, phone shopping. No platform logos, app UI screenshots, readable ad creatives of real brands or celebrity faces.
- Channels use **generic names** (Social feed ads, Search ads, Online video …), never platform names or logos; the README tells owners they may rename channels to the platforms they actually buy, text only.
- Every `<img>`: `alt`, width/height, `loading="lazy"` (except above the fold), `onerror` fallback to `/assets/img/fallback.svg`.

## Design direction: "Media Plan"
- **Mood:** a planner's desk at 9 a.m.: a crisp media plan on white paper, ruled into a Swiss grid, numbers in mono, one ultramarine pen and one coral highlighter. Confident, exact, calm.
- **Palette (light, lead):** white `#FFFFFF` (page), surface `#F8F9FB`, surface-2 `#EEF1F6` (table heads, tracks), slate `#101828` (text), muted slate `#475467`, grid hairline `#E4E7EC`, ultramarine `#1F3BDB` (brand, CTA fill with white text, links, series 1), ultramarine tint `#E8ECFF`, coral `#FF6B57` (highlights, forecast accent, the "live" dot, series 2; coral text shade `#C8402D` for AA on white), warning amber `#B54708`, good green `#067647`. Chart series: ultramarine `#1F3BDB`, coral `#FF6B57`, slate `#101828`, sky `#5B8DEF`, peach `#FFB4A6`, steel `#667085`, indigo `#3538CD`, sand `#E6B980`, teal `#0E9384`, plum `#9E77ED`, olive `#8A9A3B`, rose `#E04F8B`.
- **Palette (dark):** night desk `#0B1220` (page), surface `#111A2E`, surface-2 `#17223A`, text `#F2F4F7`, muted `#98A2B3`, grid `#22304A`, ultramarine lifted to `#7186FF` (dark text `#0B1220` on filled buttons), coral `#FF8A78`, series brightened for contrast on the surface. The grid lines become a faint blue so the page still reads as ruled paper.
- **Type:** Red Hat Display 800–900 for headlines and huge numerals (tracking −0.03em), 600 for sub-heads; Red Hat Text 400–600 for body and UI; Red Hat Mono 500 for figures, axis labels, section numbers `01 —`, benchmark ranges, references and the small uppercase eyebrow labels.
- **Swiss grid signature:** a faint 12-column grid (hairline verticals) shows in the hero background and behind each section header; section headers sit on a hairline rule with a mono number on the left (`01`), the title spanning columns 3–9 and a short mono note on columns 10–12. Content snaps to column spans; nothing is centred except inside buttons. A footer "Grid" toggle overlays the 12 columns on any page (saved in `ad.grid.v1`) — a design-tool easter egg for buyers.
- **Hero signature:** on wide screens the Swiss headline ("Every taka, on a plan.") takes columns 1–6 with a mono kicker, two CTAs and three mono facts; columns 7–12 hold an **animated KPI dashboard card** for a sample campaign: three KPI tiles (Reach, Clicks, CPC) whose numbers count up, a line chart whose stroke draws itself, a spend-by-channel bar set that grows, a pacing bar and a "SAMPLE DATA" tag. On mobile the headline comes **first** and the dashboard stacks under it. It is not a text-and-photo hero: there is no photo in the hero.
- **Charts:** flat, hairline axes, mono labels, no 3D, no gradients; donut with the total in the middle; stacked 100% bar with inline percentages; every chart followed by a visually compact data table.
- **Motifs:** registration crosshairs at card corners (`+`), mono rulers along section edges, numbered steps, coral highlighter underline on one key word per headline, tiny "SAMPLE" tags on every benchmark.

## Pages and functionality
### `index.html`
1. Header: Channels, Planner, Reports, Pricing (`/#models`), FAQ, theme toggle, plan badge (channels added), "Build a plan" CTA.
2. Hero (above) with "Build a media plan" → `/planner` and "See a sample report" → `/reports`.
3. **01 Channels we plan:** 12 channel tiles in a grid of mixed column spans (4/4/4, 3/3/6 …) with type chip (digital / offline), objective dots and "from ৳… per campaign"; link to `/channels`.
4. **02 Quick split:** a budget input + objective select → instant suggested split (stacked bar + list of top 5 channels with taka amounts) and a one-line forecast range; "Open in the planner" → `/planner?budget=<n>&objective=<id>`.
5. **03 How a plan is made:** 5 numbered steps (Brief → Audience & mix → Flight & pacing → Launch & optimise → Weekly report) laid across the grid with a hairline connector.
6. **04 Reports you get:** a compact report snippet (KPI row + small chart) and three bullet facts; link to `/reports`.
7. **05 Working models (`#models`):** Plan only, Managed buying, Performance partner — fee rules from config (sample fees), what is included, a "best for" line; a comparison table under it.
8. **06 Who we plan for:** 8 industries with typical objective and example channel trio; one strip of three photos (planning session, analytics, street billboards).
9. **07 FAQ** accordion, then the footer CTA band ("Send us a brief — a planner replies within one working day").

### `channels.html`
- Filters: objective (awareness / traffic / leads / sales / app installs), type (digital / offline), minimum budget band, search; sort: recommended, lowest CPM, lowest minimum, A–Z. Filters synced to `?objective=&type=&q=` and remembered in `ad.filters.v1`.
- Each row-card: photo, name, type, objectives it fits, sample CPM range, CTR range (digital), minimum campaign budget, lead time, "Add to plan" toggle, "Details" link. Removable filter chips, `aria-live` count, reset, designed empty state.
- Mobile: filters in a bottom sheet with a "Show N channels" button.

### `channel.html?id=...`
- Unknown or missing id → designed not-found state with links back.
- Hero on the grid: name, one-line pitch, type, photo, "Add to plan" and "Ask about this channel" (WhatsApp, on click).
- Sections: Formats (list with specs, e.g. "1080×1080 static, 15s vertical video"), Sample benchmarks table (CPM, CTR, CVR, frequency, with a "SAMPLE" tag), Best for / Not ideal for, Lead time and minimum, **Example forecast** (budget slider → impressions / reach / clicks / results ranges from the same engine as the planner), Channels that pair well.
- Sticky mobile bar: Add to plan · Open planner.

### `planner.html`
- Four steps with a mono step indicator (`01 Brief · 02 Budget · 03 Mix · 04 Send`), Back/Next, each step validated before moving on; `?budget=` and `?objective=` prefill; channels added elsewhere are preselected.
- **01 Brief:** brand/company, industry (select), objective (radio cards), regions (multi-select chips), age range (two selects 13–65+), gender (all / women / men), language (Bangla / English / both), one-line key message (max 90 chars, counter).
- **02 Budget & flight:** total media budget (number + range, min ৳50,000, max ৳1,00,00,000, step ৳10,000), start date (≥ today + `limits.leadDays`), duration weeks (2–16), pacing (even / front-loaded / pulsed) with a weekly spend mini bar chart.
- **03 Channel mix (signature):** the objective preset fills the split for selected channels; toggle channels on/off; each has a 0–100% slider in 5% steps and a number field; moving one rebalances the others proportionally so the total stays exactly 100% ("Lock" a channel to keep it fixed during rebalance); taka per channel updates live; a warning chip when a channel's share is below its minimum budget; "Reset to preset". Live **donut + stacked bar**, and a **forecast table** per channel and total: impressions, reach, clicks, results (ranges, lower–upper), blended CPM and CPC, with a "Sample benchmarks — forecasts are ranges, not promises" note.
- **04 Services & send:** working model (radio), add-ons (checkboxes), contact: name, role (optional), mobile (BD `01XXXXXXXXX`), email (optional), preferred contact time (optional), note, consent. **Quote** in a ruled summary: media budget (passed through at cost), agency fee per model rules, add-ons, VAT on fees and add-ons, estimated total — labelled sample rates.
- Submit → validation → reference `AD-YYMMDD-XXXX` → WhatsApp → success screen with the message, "Open WhatsApp again", "Copy message", "Print plan" (print stylesheet prints the plan as a clean one-page media plan) and a note: *a request, not a booking; a planner replies with a proposal; no ad is placed and nothing is charged here*. Draft autosaves in `ad.plan.v1`; last 10 refs in `ad.sent.v1`; "Start a new plan" clears the draft after a confirm.

### `reports.html`
- A `tablist` of 3 **sample reports** for fictional brands (awareness launch, lead generation, marketplace sales), each clearly tagged "Sample report · fictional brand and data".
- Each report: KPI tiles vs target, weekly line chart (impressions or results), spend-by-channel bars, a pacing bar (spent vs planned to date), a channel table (spend, impressions, clicks, CTR, CPC, results, cost per result — computed from the rows, not typed), and "What we changed this week" notes.
- **Audit request:** company, name, mobile, email (optional), current monthly ad spend band, channels used (chips), main problem (select: high cost per result, low reach, tracking unclear, no reporting, other), note, consent. Never asks for ad-account passwords or logins: a clear line says view-only access is shared later by the client if they choose. Submit → reference → WhatsApp → success screen.

### `policy.html` and `README.md`
- `policy.html`: Privacy (`#privacy`), Terms (`#terms`), Forecast & benchmark disclaimer (`#forecasts`), Billing & media spend (`#billing`), table of contents synced to scroll.
- `README.md`: brand/colours/fonts, editing channels and benchmarks, objective presets, fee models, add-ons and VAT, reports data, WhatsApp, images and credits, deploy.

## Data and config
Sample sizes: **5 objectives**, **12 channels** (9 digital, 3 offline), **5 objective presets** (a percentage for every channel, zeros allowed), **6 regions**, **8 industries**, **3 working models**, **6 add-ons**, **3 sample reports** (6–8 weeks of rows, 4–5 channels each), **10 FAQs**.
```js
// data.js
objectives: [{ id, name, short, icon, resultLabel /* 'Leads', 'Orders' … */, blurb }]
channels: [{ id, name, short, type: 'digital'|'offline', icon, image, pitch, objectives: [],
             cpm: [lo, hi], ctr: [lo, hi] /* % or null offline */, cvr: [lo, hi] /* % of clicks, or null */,
             frequency, minBudget, leadDays, formats: [{ name, spec }], bestFor: [], notIdeal: [], pairs: [] }]
presets: { awareness: { 'social-feed': 30, … }, traffic: {…}, leads: {…}, sales: {…}, installs: {…} }
regions: [{ id, name }]
industries: [{ id, name, icon, objective, channels: [] }]
reports: [{ id, brand, tag, objective, period, targets: { … }, weeks: [{ w, impressions, clicks, results }],
            rows: [{ channel, spend, impressions, clicks, results }], planned, spent, notes: [] }]
faqs: [{ q, a }]
```
```js
// config.js — the owner edits only this
window.CONFIG = {
  brandName: 'Pariplan Media', tagline: 'Paid media, planned to the taka.',
  refPrefix: 'AD', whatsappNumber: '8801712000017', currency: '৳', numberLocale: 'en-IN',
  limits: { minBudget: 50000, maxBudget: 10000000, budgetStep: 10000, minWeeks: 2, maxWeeks: 16, leadDays: 5, splitStep: 5, maxNote: 400 },
  models: [
    { id: 'plan', name: 'Plan only', flat: 25000 },
    { id: 'managed', name: 'Managed buying', rate: 0.15, minPerMonth: 15000 },
    { id: 'performance', name: 'Performance partner', rate: 0.10, minPerMonth: 20000, setup: 20000 }
  ],
  addons: [{ id, name, price, per: 'once'|'month' }],   // creative set, video edit, landing page, tracking setup, Bangla copy pack, live dashboard
  vatRate: 0.15,
  storageKeys: { theme: 'ad.theme.v1', plan: 'ad.plan.v1', sent: 'ad.sent.v1', filters: 'ad.filters.v1', audit: 'ad.audit.v1', grid: 'ad.grid.v1' }
};
```
Forecast maths (one engine everywhere): each benchmark range is first narrowed to its middle half (the likely band); impressions = budget ÷ CPM × 1,000 (low uses the high CPM); reach = impressions ÷ frequency; clicks = impressions × CTR; results = clicks × CVR; CPC = budget ÷ clicks. Offline channels show impressions/reach only. Fee: `plan` = flat; `managed`/`performance` = max(rate × media, minPerMonth × months) with months = ceil(weeks ÷ 4), plus setup; monthly add-ons × months; VAT on fee + add-ons only (media at cost). Never hardcode these values elsewhere; read them through `CONFIG`.

## WhatsApp message shapes
Media plan (planner):
```text
📊 MEDIA PLAN REQUEST — Ref: AD-...
🏢 Brand: ... · Industry: ...
👤 ... (role) · 📞 ... · ✉️ ...
🎯 Objective: ... · 📍 Regions: ... · 👥 Age ...–... · Gender: ... · Language: ...
💬 Key message: ...
🗓️ Start: ... · ... weeks · Pacing: ...
💰 Media budget: ৳...
📐 Channel split:
1. Social feed — 35% · ৳...
2. Search — 25% · ৳...
📈 Forecast (sample benchmarks): Impressions ...–... · Clicks ...–... · Leads ...–...
🧾 Model: ... · Fee ৳... · Add-ons: ... (৳...)
VAT on fees ৳... · Estimated total ৳...
🕘 Best time to call: ...
📝 Note: ...
Please review this plan and send a proposal.
```
Audit (reports): `🔍 AD ACCOUNT AUDIT REQUEST — Ref: AD-...` with company, contact, spend band, channels, main problem, note and the line "I can share view-only access after you reply."
Channel question (channel page): `💬 CHANNEL QUESTION — <channel name> · Objective: ... · Budget in mind: ৳...` (only on click).
Only open `wa.me` after the visitor chooses to; skip blank optional lines; keep the encoded text under ~1,800 characters (shorten notes; list at most 12 channels). A floating WhatsApp bubble on every page never overlaps the sticky bars or toasts.

## Honesty rules
- The agency and every brand in the sample reports are **fictional**. No real ad platforms, publishers, TV/FM stations, newspapers, telecom operators, banks or wallets by name or logo; no client logos, no awards, no "trusted by" walls.
- All benchmarks, fees and report figures are **samples**, labelled so. Forecasts are shown as ranges with a disclaimer; no "guaranteed ROI", no fake testimonials, ratings or client counts.
- Nothing is booked, bought or charged on this site: the planner and audit end in a WhatsApp request; success screens say so plainly. Never ask for ad-account passwords, card details or logins.

## Quality checklist
- [ ] Works with no console errors; all pages share header, footer, bubble and chart components.
- [ ] Filters, search and sort give correct counts; empty state and reset work; URL params restore state.
- [ ] Split always sums to exactly 100 after any slider move, lock, toggle or preset; minimum-budget warnings correct.
- [ ] Forecast ranges match the formulas; fee, add-on, VAT and total arithmetic exact for all three models and 2–16 weeks.
- [ ] Report tables are computed from rows (CTR, CPC, cost per result) and match the charts.
- [ ] Planner draft persists across reloads and pages; "Add to plan" on channel pages reaches the planner; unknown ids dropped.
- [ ] WhatsApp messages match the shapes, skip blanks, stay under ~1,800 encoded characters; no password or login is ever requested.
- [ ] Both themes polished (grid, charts, sliders); toggle saved; no flash; reduced motion shows final charts.
- [ ] Images show media contexts only, no brands; fallbacks and credits complete.
- [ ] Meta, Open Graph, JSON-LD, favicon, README and policy complete; print plan is clean; layout checked at 360/768/1024/1440px.

## Output
Build in this order: `index.html` → `channels.html` → `channel.html` → `planner.html` → `reports.html` → `policy.html` → `README.md`. Write files in full (no TODO placeholders). Finish with a short guide to editing channels and benchmarks, presets, fee models, add-ons, VAT, reports and the WhatsApp number.
