# Pariplan Media

A paid-media planning agency theme for Bangladesh in a strict Swiss-grid "Media Plan" look: a self-drawing KPI dashboard hero, twelve channels with sample benchmarks, a four-step campaign planner with a live budget split (donut and stacked bar), rebalancing sliders, KPI forecast ranges and a fee quote, three sample weekly reports computed from their rows, and WhatsApp hand-offs for plans and account audits. Every brand, benchmark and fee is a fictional sample; nothing is booked or charged.

**Live preview:** https://vimverselab-cms.github.io/ad-campaign-agency/

An [Astro](https://astro.build) theme for the Vimverse Lab CMS. Pages: `/`, `/channel`, `/channels`, `/planner`, `/policy`, `/reports`.

## Pariplan Media — paid-media planning agency theme

A numbers-first theme for a paid-media planning and buying agency in Bangladesh. The look is "Media Plan": white paper ruled into a strict 12-column Swiss grid, numbered sections, Red Hat Display headlines over Red Hat Mono figures, one ultramarine ink and one coral highlighter. It is deliberately **not** a portfolio site: there are no case-study galleries, client logos or award walls. The product is the plan.

Nothing is booked, bought or charged on the site. The planner and the audit form end in a WhatsApp message that a planner answers. All brands in the sample reports, every benchmark and every fee are fictional samples; replace them before going live.

## Pages

| Route | What it does |
|---|---|
| `/` | Swiss headline beside a KPI dashboard that draws itself (counters, line, bars, pacing; stacked headline-first on mobile), then numbered sections: 01 twelve channel tiles on mixed column spans, 02 quick split (budget + objective → stacked bar, top channels, forecast range, "Open in the planner" with `?budget=&objective=`), 03 five-step method, 04 report preview, 05 working models with a comparison table and an example fee, 06 industries with a photo strip, 07 FAQ |
| `/channels` | Directory with objective / type / minimum-budget filters (bottom sheet on mobile), search and sort; filters synced to `?objective=&type=&q=` and remembered on the device; removable filter chips, live count, empty state, "Add to plan" on every card |
| `/channel?id=search` | One channel: pitch, photo, sample benchmark table, best for / not ideal, formats with specs, an example forecast slider (same engine as the planner), pairs-well channels, "Ask about this channel" on WhatsApp, a sticky mobile bar. Unknown ids show a designed not-found state |
| `/planner` | Four steps: 01 brief (brand, industry, objective cards, regions, age, gender, language, key message), 02 budget and flight (budget field + slider, start date, 2–16 weeks, pacing with a weekly spend chart), 03 channel mix (toggles, 5%-step sliders that rebalance to exactly 100%, locks, minimum-budget warnings, forecast table), 04 services and send (working model, add-ons, contact, consent). A sticky summary shows the donut, stacked bar, quote ledger and forecast. Sends reference `AD-YYMMDD-XXXX` on WhatsApp; success screen with copy, print and edit |
| `/reports?report=leads` | Three sample weekly reports in a tablist (awareness launch, lead generation in progress, marketplace sales) with KPI tiles against targets, weekly line chart, spend by channel, pacing against plan and a channel table, all computed from per-channel weekly rows. Below: a free ad-account audit request that never asks for passwords |
| `/policy#forecasts` | Privacy, terms, forecast & benchmark disclaimer, billing & media spend, with a table of contents synced to scroll |

## Customise

- **Page text** (headlines, section copy, method steps, policy wording, form labels) is edited in the CMS. Each page is `src/pages/<page>.astro` with its texts in `content/data/<page>.json` and SEO fields in `content/seo/<page>.json`.
- **Owner settings**: `public/assets/js/config.js` — brand name, tagline, reference prefix (`AD`), WhatsApp number, contact details and hours, social links, limits (minimum and maximum budget, budget step, default budget, 2–16 weeks, lead days before a start date, 5% split step, note length), **working models** (`flat` fee, or `rate` of media with `minPerMonth` and optional `setup`), **add-ons** (`price`, `per: 'once' | 'month'`), `vatRate` and the storage keys (`ad.theme.v1`, `ad.plan.v1`, `ad.sent.v1`, `ad.filters.v1`, `ad.audit.v1`, `ad.grid.v1`).
- **Business data**: `public/assets/js/data.js`.
  - `objectives`: `{ id, name, short, icon, resultLabel, factor | landing, blurb }`. `factor` scales each channel's click-to-result rate (leads 1, sales 0.55, installs 1.3); traffic uses a `landing` rate; awareness has no result.
  - `channels`: `{ id, name, short, type: 'digital'|'offline', icon, image, imageAlt, pitch, objectives, cpm: [lo, hi], ctr: [lo, hi] | null, cvr: [lo, hi] | null, frequency, minBudget, leadDays, formats: [{ name, spec }], bestFor, notIdeal, pairs }`. Channel names are generic on purpose. You may rename them to the platforms you buy (text only; do not add platform logos).
  - `presets`: share per channel for each objective; each preset must add up to 100 and use 5% steps.
  - `regions`, `industries` (`objective` and a channel trio), `hero` (the dashboard sample), `faqs`.
  - `reports`: `{ id, tab, brand, tag, objective, period, planned, plannedToDate?, weeks, weeksPlanned, targets, rows: [{ channel, spend: [], impressions: [], clicks: [], results: [] }], notes }`. Every total, rate, chart and table is computed from `rows`, so never type totals.
- **Colours and fonts**: CSS variables at the top of `public/assets/css/style.css` (`:root` light, `.dark` night desk, plus the 12 chart series `--c1 … --c12`) and `public/assets/js/tailwind.config.js`. The CMS theme colours are the light values. Fonts: Red Hat Display, Red Hat Text, Red Hat Mono.
- **Images**: channel photos are Unsplash photo ids in `data.js` (`Plan.photo()` builds the URL); the three home photos are in the home page content. Keep photos brand-free and list each in `CREDITS.md`.
- **Grid overlay**: the footer "Grid" button overlays the 12 columns on any page (saved on the device), handy when you add sections.

## How the forecast and the quote work

- Each benchmark range is first narrowed to its middle half. Impressions = budget ÷ CPM × 1,000 (the low end uses the high CPM); reach = impressions ÷ frequency; clicks = impressions × CTR; results = clicks × CVR × the objective factor (traffic: landing rate). Offline channels show impressions and reach only. Totals add the channel ranges.
- The split is kept in 5% units that always add up to exactly 100: moving one slider shares the difference among the other unlocked channels in proportion (largest-remainder rounding). Locked channels keep their share.
- Fee: `plan` = flat; `managed` and `performance` = the larger of rate × media and `minPerMonth` × started 4-week months, plus setup. Monthly add-ons × months. VAT applies to fees and add-ons only; media is billed at cost. Estimated total = media + fees + add-ons + VAT.

## How the hand-offs work

Nothing is sent until the visitor presses a button; WhatsApp then opens with a prefilled message they send themselves.

- **Media plan** (planner): reference, brand and industry, contact, objective, regions, age, gender, language, key message, start, weeks, pacing, media budget, the channel split with taka per channel, forecast ranges, model, fee, add-ons, VAT, estimated total, best time to call and note. Blank optional lines are skipped and the note is shortened to keep the encoded text under about 1,800 characters.
- **Audit request** (reports): company, contact, spend band, channels, main problem, note and the line "I can share view-only access after you reply." The site never asks for passwords, card numbers or login codes.
- **Channel question** (channel page): channel, objective and budget in mind.

## Sell this theme — checklist

- Replace the brand, contact details, WhatsApp number and hours in `config.js`; set your real fee rules, add-ons and VAT.
- Replace benchmark ranges with your own buying data, and keep the "sample" labels until they are real.
- Replace the three sample reports with anonymised reports you may share, or keep them clearly marked as fictional.
- Swap photos for your own team and work (no client logos without permission) and update `CREDITS.md`.
- Review the policy text with a lawyer before launch.

## 1. Fork

Open https://github.com/vimverselab-cms/ad-campaign-agency and press **Fork**, choosing your own account or organization.
A fork of a public repository is also public.

## 2. Install in the CMS with the GitHub App

1. Sign in to your CMS admin as the site admin.
2. Open **Setup** and press **Connect GitHub**.
3. Install the CMS GitHub App on the account that holds your fork, and give it access to that repository.
4. Choose **Choose existing**, pick the fork and finish the wizard. The CMS detects the theme by
   `cms.config.json` and `src/cms/`, so it installs nothing over your files.
5. At the deploy step choose **hosting platform deploys it**.
   Leave **Run the CMS checks on GitHub Actions** off. This theme uses pnpm, and the workflows the CMS writes
   (CI, SSH, FTP) use npm. For your own server, use the files in `workflows/` of this repository instead.

One CMS admin manages one site, and one repository can belong to only one site.

## 3. Deploy

### GitHub Pages (already set up)

The workflow `.github/workflows/pages.yml` publishes the site on every push to `main`. In your fork open
**Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**, then run the workflow once from the
**Actions** tab. The address is `https://<your-account>.github.io/<repository>/`. If you add a custom domain under
**Settings → Pages**, the next run builds for the domain automatically.

### Vercel

1. At https://vercel.com/new import your fork. Vercel detects Astro (install `pnpm install`, build `pnpm build`, output `dist`).
2. Set the Node.js version to 22.
3. Add these environment variables, then deploy (no base path is needed):

| Variable | Value |
|---|---|
| `PUBLIC_SITE_URL` | your address, for example `https://www.example.com` |
| `PUBLIC_CMS_ADMIN_ORIGINS` | optional. The CMS admin addresses allowed to edit visually. Not set, `https://8000.syedamirali.me` and `https://cms.vimverselab.com` are allowed. Set your own list to replace them, or `none` to allow no admin |

## 4. Custom domain

1. In the Vercel project open **Settings → Domains** and add your domain.
2. At your DNS provider create the records Vercel shows (usually an `A` record for the root domain and a
   `CNAME` for `www`). Vercel issues the HTTPS certificate when they resolve.
3. In the CMS open **Settings → Live address** and enter the same address. Redeploy if you changed
   `PUBLIC_SITE_URL`.

### Which CMS admins may edit the site

The visual editor only answers a CMS admin whose address is on a list. By default that list is
`https://8000.syedamirali.me` and `https://cms.vimverselab.com`. Change it with the variable
`PUBLIC_CMS_ADMIN_ORIGINS` (comma-separated, replaces the defaults) or switch it off with `none`:

- GitHub Pages: repository **Settings → Secrets and variables → Actions → Variables**, name `CMS_ADMIN_ORIGINS`.
- Vercel: **Settings → Environment Variables**, name `PUBLIC_CMS_ADMIN_ORIGINS`.
- Locally: `.env`, see `.env.example`.

## Edit the content

| What | Where |
|---|---|
| Page texts, links, images | visual editor, stored in `content/data/` |
| Page titles and descriptions | `content/seo/` |
| Colours | `content/globals/theme.json` |
| Objectives, channels and their sample benchmarks, objective presets, regions, industries, sample reports, FAQs, working models, add-ons, VAT and the WhatsApp number | `public/assets/js/config.js` and `public/assets/js/data.js` (not editable in the CMS) |

All businesses, people and organisations shown are fictional samples. Before going live, replace the sample names,
phone and WhatsApp numbers, addresses, prices and photos.
The photos load from free stock libraries; each one is listed in [CREDITS.md](CREDITS.md).

## Licence

The theme is released under the [MIT licence](LICENSE). Third-party images, fonts, icons and libraries are not
covered by it and keep their own licences.

## Develop

Needs Node.js 22.12 or newer and [pnpm](https://pnpm.io) 10.

```bash
pnpm install
pnpm dev
pnpm cms:check && pnpm build
```

Rules for developers and coding agents are in [AGENTS.md](AGENTS.md), and how the site works with the CMS in [CMS.md](CMS.md).
