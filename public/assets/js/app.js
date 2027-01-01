/* ============================================================
   PARIPLAN MEDIA — home page
   Hero dashboard, channel tiles, quick split, report preview,
   working models, industries and FAQ.
   ============================================================ */
(function () {
  'use strict';
  var P = window.Plan;
  if (!P) return;
  var CFG = P.cfg, DATA = P.data, LIM = P.lim, esc = P.esc;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- facts ---------- */
  if ($('fact-channels')) $('fact-channels').textContent = String(P.list('channels').length);
  if ($('fact-min')) $('fact-min').textContent = P.money(LIM.minBudget);

  /* ---------- hero dashboard (draws itself once visible) ---------- */
  var H = DATA.hero || {};
  var dashDrawn = false;
  function drawDash() {
    if (dashDrawn) return;
    dashDrawn = true;
    var dash = $('hero-dash');
    if ($('dash-label')) $('dash-label').textContent = H.label || 'Sample campaign';
    P.countUp($('k-reach'), H.reach || 0, P.compact, 1400);
    P.countUp($('k-clicks'), H.clicks || 0, P.compact, 1400);
    P.countUp($('k-cpc'), H.cpc || 0, P.money2, 1400);
    [['k-reach-d', H.reachDelta], ['k-clicks-d', H.clicksDelta], ['k-cpc-d', H.cpcDelta]].forEach(function (d) {
      var el = $(d[0]); if (!el || !d[1]) return;
      el.textContent = d[1] + ' vs last week';
      // a falling CPC is good news, so it stays green
    });
    var labels = (H.line || []).map(function (v, i) { return i % 3 === 0 ? 'D' + (i + 1) : ''; });
    if ($('dash-line')) $('dash-line').innerHTML = P.lineChart([{ values: (H.line || []).map(function (v) { return v * 1000; }) }], { width: 420, height: 170, labels: labels, area: true, label: 'Daily reach over the last 12 days, rising from about 22 thousand to 86 thousand (sample)' });
    var bars = (H.bars || []).map(function (b) { return { id: b.channel, value: b.value }; });
    if ($('dash-bars')) $('dash-bars').innerHTML = P.barChart(bars, { width: 240, height: 110, label: 'Share of spend by channel (sample)' });
    if ($('dash-legend')) $('dash-legend').innerHTML = (H.bars || []).map(function (b) {
      var c = P.channel(b.channel);
      return '<li>' + P.swatch(b.channel) + '<span class="l-name">' + esc(c ? c.short : b.channel) + '</span><span class="l-val">' + b.value + '%</span></li>';
    }).join('');
    if ($('dash-pace-bar')) $('dash-pace-bar').style.setProperty('--v', String((H.pacing || 0) / 100));
    P.countUp($('dash-pace'), H.pacing || 0, function (v) { return Math.round(v) + '% of budget'; }, 1200);
    if (dash) dash.classList.add('draw-now');
  }
  var dashEl = $('hero-dash');
  if (dashEl) {
    if (P.reduced() || !('IntersectionObserver' in window)) drawDash();
    else {
      var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { drawDash(); io.disconnect(); } }); }, { threshold: 0.25 });
      io.observe(dashEl);
    }
  }

  /* ---------- 01 channel tiles (mixed column spans) ---------- */
  var SPANS = ['md:col-span-4', 'md:col-span-4', 'md:col-span-4', 'md:col-span-3', 'md:col-span-3', 'md:col-span-6', 'md:col-span-6', 'md:col-span-3', 'md:col-span-3', 'md:col-span-4', 'md:col-span-4', 'md:col-span-4'];
  var objectives = P.list('objectives');
  function tile(c, i) {
    var wide = SPANS[i] === 'md:col-span-6' && i === 5;
    return '<a href="/channel?id=' + encodeURIComponent(c.id) + '" class="card tile col-span-12 sm:col-span-6 ' + SPANS[i] + (wide ? ' tile--wide' : '') + '" data-reveal>' +
      '<div class="flex items-start justify-between gap-3"><span class="tile-ico"><i data-lucide="' + esc(c.icon) + '" class="h-5 w-5" aria-hidden="true"></i></span><span class="tile-num">' + P.pad(i + 1) + '</span></div>' +
      '<h3 class="h-card">' + esc(c.name) + '</h3>' +
      '<p class="text-sm text-muted">' + esc(c.pitch) + '</p>' +
      '<div class="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">' +
        '<span class="chip ' + (c.type === 'digital' ? 'chip-digital' : 'chip-offline') + '">' + (c.type === 'digital' ? 'Digital' : 'Offline') + '</span>' +
        '<span class="obj-dots" title="Objectives it fits" aria-label="Fits ' + esc(c.objectives.length + ' of ' + objectives.length) + ' objectives">' + objectives.map(function (o) { return '<i class="' + (c.objectives.indexOf(o.id) !== -1 ? 'on' : '') + '"></i>'; }).join('') + '</span>' +
        '<span class="mono-note w-full">From ' + esc(P.money(c.minBudget)) + ' per campaign · CPM ' + esc(P.money(c.cpm[0])) + '–' + esc(P.num(c.cpm[1])) + '</span>' +
      '</div></a>';
  }
  if ($('tiles')) $('tiles').innerHTML = P.list('channels').map(tile).join('');

  /* ---------- 02 quick split ---------- */
  var qb = $('q-budget'), qo = $('q-objective');
  if (qo) qo.innerHTML = objectives.map(function (o) { return '<option value="' + esc(o.id) + '"' + (o.id === 'leads' ? ' selected' : '') + '>' + esc(o.name + ' — ' + o.short) + '</option>'; }).join('');
  function quick() {
    if (!qb || !qo) return;
    var raw = Math.round(Number(qb.value) || 0);
    var valid = raw >= LIM.minBudget && raw <= LIM.maxBudget;
    var budget = P.clamp(raw || LIM.minBudget, LIM.minBudget, LIM.maxBudget);
    qb.setAttribute('aria-invalid', valid ? 'false' : 'true');
    $('q-budget-hint').textContent = valid ? 'Between ' + P.money(LIM.minBudget) + ' and ' + P.money(LIM.maxBudget) + '.' : 'Showing ' + P.money(budget) + ': budgets run from ' + P.money(LIM.minBudget) + ' to ' + P.money(LIM.maxBudget) + '.';
    var ids = P.presetChannels(qo.value);
    var split = P.presetSplit(qo.value, ids);
    var amt = P.amounts(budget, split, ids);
    P.tick($('q-total'), P.money(budget));
    P.stackBar($('q-stack'), ids.map(function (id) { return { id: id, value: split[id] }; }));
    var sorted = ids.slice().sort(function (a, b) { return split[b] - split[a]; });
    $('q-list').innerHTML = sorted.map(function (id) {
      var c = P.channel(id), low = amt[id] < c.minBudget;
      return '<li>' + P.swatch(id) + '<span class="l-name">' + esc(c.name) + '</span><span class="l-val">' + split[id] + '% · ' + esc(P.money(amt[id])) + (low ? ' <span class="chip chip-warn">below min</span>' : '') + '</span></li>';
    }).join('');
    var f = P.forecastTotal(ids.map(function (id) { return { id: id, budget: amt[id] }; }), qo.value);
    var o = P.objective(qo.value);
    var parts = ['Impressions ' + P.range(f.impressions), 'reach ' + P.range(f.reach)];
    if (f.clicks) parts.push('clicks ' + P.range(f.clicks));
    if (f.results && o && o.resultLabel) parts.push(o.resultLabel.toLowerCase() + ' ' + P.range(f.results));
    $('q-forecast').innerHTML = '<span class="tag-sample">Sample benchmarks</span> <span class="ml-2">' + esc(parts.join(' · ')) + '</span>';
    $('q-open').setAttribute('href', '/planner?budget=' + budget + '&objective=' + encodeURIComponent(qo.value));
    P.icons();
  }
  if (qb) { qb.addEventListener('input', P.debounce(quick, 120)); qo.addEventListener('change', quick); quick(); }

  /* ---------- 04 report preview (lead report) ---------- */
  var rep = P.list('reports').filter(function (r) { return r.id === 'leads'; })[0];
  if (rep && $('rep-line')) {
    var weekly = [], spend = 0, res = 0;
    for (var w = 0; w < rep.weeks; w++) weekly.push(P.sum(rep.rows.map(function (r) { return r.results[w] || 0; })));
    rep.rows.forEach(function (r) { spend += P.sum(r.spend); res += P.sum(r.results); });
    $('rep-line').innerHTML = P.lineChart([{ values: weekly, cls: 'alt' }], { width: 600, height: 200, labels: weekly.map(function (v, i) { return 'W' + (i + 1); }), area: true, label: 'Leads per week in the sample report' });
    $('rep-line').classList.add('draw-now');
    $('rep-kpis').innerHTML = [['Spent', P.money(spend)], ['Leads', P.num(res)], ['Cost per lead', P.money(res ? spend / res : 0)]].map(function (k, i) {
      return '<div class="kpi' + (i ? ' pl-4 border-l border-line' : '') + '"><span class="kpi-label">' + esc(k[0]) + '</span><span class="kpi-value !text-xl sm:!text-2xl">' + esc(k[1]) + '</span></div>';
    }).join('');
  }

  /* ---------- 05 models ---------- */
  function feeLine(m) {
    if (typeof m.flat === 'number') return { big: P.money(m.flat), small: 'flat, per plan' };
    return { big: Math.round(m.rate * 100) + '%', small: 'of media spend · min ' + P.money(m.minPerMonth) + '/month' + (m.setup ? ' · setup ' + P.money(m.setup) : '') };
  }
  if ($('models-grid')) {
    $('models-grid').innerHTML = (CFG.models || []).map(function (m, i) {
      var f = feeLine(m);
      return '<article class="card card-x model col-span-12 md:col-span-4' + (m.featured ? ' model--featured' : '') + '" data-reveal data-reveal-d="' + i + '">' +
        '<div class="flex items-center justify-between gap-3"><span class="eyebrow' + (m.featured ? ' eyebrow--light' : '') + '">Model ' + P.pad(i + 1) + '</span>' + (m.featured ? '<span class="chip chip-offline">Most chosen</span>' : '<span class="tag-sample">Sample fee</span>') + '</div>' +
        '<h3 class="h-card">' + esc(m.name) + '</h3>' +
        '<p class="model-price">' + esc(f.big) + '</p><p class="mono-note -mt-2">' + esc(f.small) + '</p>' +
        '<p class="text-sm text-muted">' + esc(m.summary) + '</p>' +
        '<ul class="check-list">' + m.includes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<p class="mono-note mt-auto">Best for: ' + esc(m.bestFor) + '</p>' +
        '<a href="/planner" class="btn ' + (m.featured ? 'btn-coral' : 'btn-ghost') + ' justify-center">Plan with this model</a>' +
      '</article>';
    }).join('');
    var ex = { budget: 600000, weeks: 8 };
    var rows = [
      ['Fee rule', function (m) { var f = feeLine(m); return f.big + ' ' + f.small; }],
      ['Who buys the media', function (m) { return m.id === 'plan' ? 'Your team' : 'We do, in your ad accounts'; }],
      ['Weekly report', function (m) { return m.id === 'plan' ? 'Template only' : 'Yes, with a call'; }],
      ['Example fee on ' + P.money(ex.budget) + ' over ' + ex.weeks + ' weeks', function (m) { var q = P.quote({ budget: ex.budget, weeks: ex.weeks, model: m.id, addons: [] }); return P.money(q.fee + q.setup) + ' + VAT ' + P.money(q.vat); }]
    ];
    $('models-table').innerHTML = '<caption class="sr-only">Working models compared</caption><thead><tr><th scope="col">Sample terms</th>' + (CFG.models || []).map(function (m) { return '<th scope="col">' + esc(m.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th>' + (CFG.models || []).map(function (m) { return '<td>' + esc(r[1](m)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }

  /* ---------- 06 industries ---------- */
  if ($('industry-grid')) {
    $('industry-grid').innerHTML = P.list('industries').map(function (ind, i) {
      var o = P.objective(ind.objective);
      return '<article class="card col-span-12 p-5 sm:col-span-6 lg:col-span-3" data-reveal data-reveal-d="' + (i % 4) + '">' +
        '<div class="flex items-center justify-between"><span class="tile-ico"><i data-lucide="' + esc(ind.icon) + '" class="h-5 w-5" aria-hidden="true"></i></span><span class="tile-num">' + P.pad(i + 1) + '</span></div>' +
        '<h3 class="h-card mt-4">' + esc(ind.name) + '</h3>' +
        '<p class="mt-1 text-sm text-muted">' + esc(ind.note) + '</p>' +
        '<p class="mono-note mt-4">Objective: ' + esc(o ? o.name : '') + '</p>' +
        '<ul class="legend mt-3">' + ind.channels.map(function (id) { var c = P.channel(id); return c ? '<li>' + P.swatch(id) + '<a class="l-name underline-offset-4 hover:underline" href="/channel?id=' + encodeURIComponent(id) + '">' + esc(c.name) + '</a></li>' : ''; }).join('') + '</ul>' +
      '</article>';
    }).join('');
  }

  /* ---------- 07 FAQ ---------- */
  if ($('faq-list')) {
    $('faq-list').innerHTML = P.list('faqs').map(function (f, i) {
      return '<details' + (i === 0 ? ' open' : '') + '><summary><span class="q-num">Q' + P.pad(i + 1) + '</span><span>' + esc(f.q) + '</span><span class="q-ico" aria-hidden="true"></span></summary><p class="a">' + esc(f.a) + '</p></details>';
    }).join('');
  }

  P.reveal();
  P.icons();
})();
