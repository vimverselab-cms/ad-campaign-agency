/* ============================================================
   PARIPLAN MEDIA — sample reports (/reports) + audit request
   Every total, rate and chart is computed from the weekly rows.
   ============================================================ */
(function () {
  'use strict';
  var P = window.Plan;
  if (!P || document.body.getAttribute('data-page') !== 'reports') return;
  var CFG = P.cfg, LIM = P.lim, KEYS = P.keys, esc = P.esc;
  var $ = function (id) { return document.getElementById(id); };
  var REPORTS = P.list('reports');
  var MAX_ENCODED = 1800;

  /** Totals for one report, all derived from rows. */
  function compute(r) {
    var rows = r.rows.map(function (row) {
      var spend = P.sum(row.spend), imp = P.sum(row.impressions), clk = P.sum(row.clicks), res = P.sum(row.results);
      return { channel: row.channel, spend: spend, impressions: imp, clicks: clk, results: res,
        ctr: imp && clk ? clk / imp * 100 : null, cpc: clk ? spend / clk : null, cpm: imp ? spend / imp * 1000 : null, cpr: res ? spend / res : null };
    });
    var t = { spend: 0, impressions: 0, clicks: 0, results: 0, clickImpressions: 0, clickSpend: 0 };
    rows.forEach(function (x) {
      t.spend += x.spend; t.impressions += x.impressions; t.clicks += x.clicks; t.results += x.results;
      if (x.clicks) { t.clickImpressions += x.impressions; t.clickSpend += x.spend; }
    });
    t.ctr = t.clickImpressions ? t.clicks / t.clickImpressions * 100 : null;
    t.cpc = t.clicks ? t.clickSpend / t.clicks : null;
    t.cpm = t.impressions ? t.spend / t.impressions * 1000 : null;
    t.cpr = t.results ? t.spend / t.results : null;
    var weekly = [];
    for (var w = 0; w < r.weeks; w++) {
      weekly.push({
        spend: P.sum(r.rows.map(function (x) { return x.spend[w] || 0; })),
        impressions: P.sum(r.rows.map(function (x) { return x.impressions[w] || 0; })),
        clicks: P.sum(r.rows.map(function (x) { return x.clicks[w] || 0; })),
        results: P.sum(r.rows.map(function (x) { return x.results[w] || 0; }))
      });
    }
    var plannedToDate = r.plannedToDate || r.planned;
    return { rows: rows, total: t, weekly: weekly, plannedToDate: plannedToDate };
  }
  window.ReportsDebug = { compute: function (id) { var r = REPORTS.filter(function (x) { return x.id === id; })[0]; return r ? compute(r) : null; } };

  /* ---------- tabs ---------- */
  var tabsEl = $('rep-tabs'), panel = $('rep-panel');
  var initial = P.param('report');
  var current = REPORTS.some(function (r) { return r.id === initial; }) ? initial : (REPORTS[0] ? REPORTS[0].id : '');
  tabsEl.innerHTML = REPORTS.map(function (r, i) {
    var on = r.id === current;
    return '<button type="button" role="tab" class="tab" id="tab-' + esc(r.id) + '" aria-controls="rep-panel" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '" data-report="' + esc(r.id) + '"><span class="t-num">' + P.pad(i + 1) + '</span>' + esc(r.tab) + '</button>';
  }).join('');

  function tile(label, value, sub, tone) {
    return '<div class="kpi-tile"><p class="kpi-label">' + esc(label) + '</p><p class="kpi-value m-0">' + esc(value) + '</p>' + (sub ? '<p class="mono-note mt-1' + (tone === 'good' ? ' !text-good' : tone === 'bad' ? ' !text-coral-ink' : '') + '">' + esc(sub) + '</p>' : '') + '</div>';
  }
  function render(id) {
    var r = REPORTS.filter(function (x) { return x.id === id; })[0];
    if (!r) { panel.innerHTML = ''; return; }
    var c = compute(r), t = c.total, o = P.objective(r.objective);
    var resLabel = o && o.resultLabel ? o.resultLabel : 'Results';
    panel.setAttribute('aria-labelledby', 'tab-' + r.id);
    var tiles = [tile('Spent', P.money(t.spend), 'of ' + P.money(r.planned) + ' planned')];
    if (r.objective === 'awareness') {
      var impPct = r.targets.impressions ? t.impressions / r.targets.impressions * 100 : 0;
      tiles.push(tile('Impressions', P.compact(t.impressions), Math.round(impPct) + '% of the ' + P.compact(r.targets.impressions) + ' target', impPct >= 100 ? 'good' : ''));
      tiles.push(tile('Blended CPM', P.money2(t.cpm), 'target ' + P.money(r.targets.cpm), t.cpm <= r.targets.cpm ? 'good' : 'bad'));
      tiles.push(tile('Clicks', P.compact(t.clicks), 'CTR ' + P.dec(t.ctr, 2) + '% on clickable channels'));
    } else {
      var toDateTarget = r.targets.results * (c.plannedToDate / r.planned);
      tiles.push(tile(resLabel, P.num(t.results), Math.round(t.results / toDateTarget * 100) + '% of target to date (' + P.num(toDateTarget) + ')', t.results >= toDateTarget ? 'good' : 'bad'));
      tiles.push(tile('Cost per ' + resLabel.toLowerCase().replace(/s$/, ''), P.money(t.cpr), 'target ' + P.money(r.targets.cpr), t.cpr <= r.targets.cpr ? 'good' : 'bad'));
      tiles.push(tile('Clicks', P.compact(t.clicks), 'CTR ' + P.dec(t.ctr, 2) + '% · CPC ' + P.money2(t.cpc)));
    }
    var lineVals = c.weekly.map(function (w) { return r.objective === 'awareness' ? w.impressions : w.results; });
    var labels = c.weekly.map(function (w, i) { return 'W' + (i + 1); });
    var bars = c.rows.map(function (x) { return { id: x.channel, value: x.spend }; });
    var pacePct = Math.min(1, t.spend / r.planned), markPct = Math.min(1, c.plannedToDate / r.planned);
    var paceDiff = t.spend - c.plannedToDate;
    var tableRows = c.rows.map(function (x) {
      var ch = P.channel(x.channel);
      return '<tr><td><span class="row-name">' + P.swatch(x.channel) + esc(ch ? ch.name : x.channel) + '</span></td>' +
        '<td class="num">' + esc(P.money(x.spend)) + '</td><td class="num">' + esc(P.num(x.impressions)) + '</td>' +
        '<td class="num">' + esc(x.clicks ? P.num(x.clicks) : '—') + '</td><td class="num">' + esc(x.ctr !== null ? P.dec(x.ctr, 2) + '%' : '—') + '</td>' +
        '<td class="num">' + esc(x.cpc !== null ? P.money2(x.cpc) : '—') + '</td><td class="num">' + esc(P.money2(x.cpm)) + '</td>' +
        (r.objective === 'awareness' ? '' : '<td class="num">' + esc(P.num(x.results)) + '</td><td class="num">' + esc(x.cpr !== null ? P.money(x.cpr) : '—') + '</td>') + '</tr>';
    }).join('');
    var foot = '<tr><td>Total</td><td class="num">' + esc(P.money(t.spend)) + '</td><td class="num">' + esc(P.num(t.impressions)) + '</td><td class="num">' + esc(P.num(t.clicks)) + '</td><td class="num">' + esc(t.ctr !== null ? P.dec(t.ctr, 2) + '%' : '—') + '</td><td class="num">' + esc(t.cpc !== null ? P.money2(t.cpc) : '—') + '</td><td class="num">' + esc(P.money2(t.cpm)) + '</td>' +
      (r.objective === 'awareness' ? '' : '<td class="num">' + esc(P.num(t.results)) + '</td><td class="num">' + esc(t.cpr !== null ? P.money(t.cpr) : '—') + '</td>') + '</tr>';

    panel.innerHTML =
      '<div class="pane">' +
        '<div class="grid grid-cols-12 items-end gap-x-6 gap-y-3 pt-8">' +
          '<div class="col-span-12 md:col-span-8"><p class="eyebrow">' + esc(r.tag) + ' · ' + esc(o ? o.name : '') + '</p><h2 class="h-section mt-2">' + esc(r.brand) + '</h2><p class="mt-2 text-muted">' + esc(r.period) + '</p></div>' +
          '<div class="col-span-12 md:col-span-4 md:text-right"><span class="tag-sample">Sample report · fictional brand and data</span></div>' +
        '</div>' +
        '<div class="kpi-tiles mt-8">' + tiles.join('') + '</div>' +
        '<div class="mt-8 grid grid-cols-12 gap-6">' +
          '<div class="panel col-span-12 lg:col-span-8"><p class="eyebrow">' + esc(r.objective === 'awareness' ? 'Impressions' : resLabel) + ' per week</p><div class="mt-4 draw-now">' + P.lineChart([{ values: lineVals, cls: r.objective === 'awareness' ? '' : 'alt' }], { width: 640, height: 220, labels: labels, area: true, label: (r.objective === 'awareness' ? 'Impressions' : resLabel) + ' per week' }) + '</div></div>' +
          '<div class="panel col-span-12 lg:col-span-4"><p class="eyebrow">Spend by channel</p><div class="mt-4 draw-now">' + P.barChart(bars, { width: 280, height: 140, label: 'Spend by channel' }) + '</div>' +
            '<ul class="legend mt-4">' + c.rows.map(function (x) { var ch = P.channel(x.channel); return '<li>' + P.swatch(x.channel) + '<span class="l-name">' + esc(ch ? ch.short : x.channel) + '</span><span class="l-val">' + Math.round(x.spend / t.spend * 100) + '% · ' + esc(P.money(x.spend)) + '</span></li>'; }).join('') + '</ul></div>' +
        '</div>' +
        '<div class="panel mt-6"><div class="flex flex-wrap items-baseline justify-between gap-3"><p class="eyebrow">Pacing · week ' + r.weeks + ' of ' + r.weeksPlanned + '</p>' +
          '<p class="mono-note">Spent ' + esc(P.money(t.spend)) + ' · planned to date ' + esc(P.money(c.plannedToDate)) + ' · ' + (Math.abs(paceDiff) < r.planned * 0.02 ? 'on plan' : (paceDiff < 0 ? esc(P.money(-paceDiff)) + ' under' : esc(P.money(paceDiff)) + ' over')) + '</p></div>' +
          '<div class="pacing mt-4"><span class="p-fill" style="--v:' + pacePct.toFixed(4) + '"></span><span class="p-mark" style="left:calc(' + (markPct * 100).toFixed(2) + '% - 1px)" title="Planned to date"></span></div>' +
          '<div class="mt-2 flex justify-between mono-note"><span>৳0</span><span>' + esc(P.money(r.planned)) + '</span></div></div>' +
        '<div class="mt-8"><p class="eyebrow">By channel</p><div class="table-wrap fade-edge mt-3"><table class="dtable"><caption class="sr-only">Results by channel for ' + esc(r.brand) + '</caption><thead><tr><th scope="col">Channel</th><th scope="col">Spend</th><th scope="col">Impressions</th><th scope="col">Clicks</th><th scope="col">CTR</th><th scope="col">CPC</th><th scope="col">CPM</th>' +
          (r.objective === 'awareness' ? '' : '<th scope="col">' + esc(resLabel) + '</th><th scope="col">Cost per result</th>') + '</tr></thead><tbody>' + tableRows + '</tbody><tfoot>' + foot + '</tfoot></table></div>' +
          '<p class="mono-note mt-3">Offline channels (FM radio) show estimated listeners as impressions; no clicks are measured. CTR and CPC use clickable channels only.</p></div>' +
        '<div class="mt-10 grid grid-cols-12 gap-6"><div class="col-span-12 md:col-span-3"><p class="eyebrow">What we changed</p></div><ol class="note-list col-span-12 md:col-span-9">' + r.notes.map(function (n) { return '<li><span>' + esc(n) + '</span></li>'; }).join('') + '</ol></div>' +
      '</div>';
    P.icons();
  }
  function select(id, focus) {
    current = id;
    tabsEl.querySelectorAll('[role="tab"]').forEach(function (b) {
      var on = b.getAttribute('data-report') === id;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.setAttribute('tabindex', on ? '0' : '-1');
      if (on && focus) b.focus();
    });
    render(id);
    try { var u = new URL(window.location.href); u.searchParams.set('report', id); window.history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) { /* ignore */ }
  }
  tabsEl.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[role="tab"]'); if (b) select(b.getAttribute('data-report'), false); });
  tabsEl.addEventListener('keydown', function (e) {
    var l = Array.prototype.slice.call(tabsEl.querySelectorAll('[role="tab"]')), i = l.indexOf(document.activeElement);
    if (i === -1) return;
    var n = null;
    if (e.key === 'ArrowRight') n = l[(i + 1) % l.length]; else if (e.key === 'ArrowLeft') n = l[(i - 1 + l.length) % l.length];
    else if (e.key === 'Home') n = l[0]; else if (e.key === 'End') n = l[l.length - 1];
    if (n) { e.preventDefault(); select(n.getAttribute('data-report'), true); }
  });
  if (current) select(current, false);

  /* ---------- audit request ---------- */
  var form = $('audit-form');
  $('a-channels').innerHTML = P.list('channels').map(function (c) {
    return '<label class="filter-chip"><input type="checkbox" class="sr-only" name="channels" value="' + esc(c.id) + '"><span>' + esc(c.short) + '</span></label>';
  }).join('');
  var FIELDS = ['company', 'name', 'phone', 'email', 'spend', 'problem', 'note'];
  var draft = P.read(KEYS.audit, {});
  if (draft && typeof draft === 'object') {
    FIELDS.forEach(function (k) { if (typeof draft[k] === 'string') { var el = $('a-' + k); if (el) el.value = draft[k].slice(0, k === 'note' ? (LIM.maxNote || 400) : 100); } });
    if ($('a-spend').selectedIndex < 0) $('a-spend').value = '';
    if ($('a-problem').selectedIndex < 0) $('a-problem').value = '';
    if (Array.isArray(draft.channels)) form.querySelectorAll('input[name="channels"]').forEach(function (c) { c.checked = draft.channels.indexOf(c.value) !== -1; });
  }
  function chipsState() { form.querySelectorAll('input[name="channels"]').forEach(function (c) { c.parentNode.classList.toggle('is-on', c.checked); }); }
  function val() {
    var v = {};
    FIELDS.forEach(function (k) { v[k] = String($('a-' + k).value || '').trim(); });
    v.channels = Array.prototype.slice.call(form.querySelectorAll('input[name="channels"]:checked')).map(function (c) { return c.value; });
    v.consent = $('a-consent').checked;
    return v;
  }
  function persist() { var v = val(); delete v.consent; P.write(KEYS.audit, v); $('a-note-count').textContent = v.note.length + '/' + (LIM.maxNote || 400); chipsState(); }
  form.addEventListener('input', P.debounce(persist, 200));
  form.addEventListener('change', persist);
  chipsState();
  $('a-note-count').textContent = String($('a-note').value.length) + '/' + (LIM.maxNote || 400);

  function phoneDigits(v) {
    var d = String(v || '').replace(/[\s\-()]/g, '');
    if (d.indexOf('+880') === 0) d = '0' + d.slice(4); else if (d.indexOf('880') === 0 && d.length === 13) d = '0' + d.slice(3);
    return d;
  }
  function validate(v) {
    var e = [];
    if (v.company.length < 2) e.push(['company', 'Enter your company or brand.']);
    if (v.name.length < 2) e.push(['name', 'Enter your name.']);
    if (!/^01[3-9]\d{8}$/.test(phoneDigits(v.phone))) e.push(['phone', 'Enter a Bangladeshi mobile number like 01712345678.']);
    if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) e.push(['email', 'Check the email address, or leave it blank.']);
    if (!v.spend) e.push(['spend', 'Choose your current monthly spend.']);
    if (!v.problem) e.push(['problem', 'Choose the main problem.']);
    if (!v.consent) e.push(['consent', 'Please tick the consent box.']);
    return e;
  }
  function showErrors(errs) {
    form.querySelectorAll('.err').forEach(function (x) { x.hidden = true; });
    form.querySelectorAll('[aria-invalid]').forEach(function (x) { x.setAttribute('aria-invalid', 'false'); });
    var box = $('a-err');
    if (!errs.length) { box.hidden = true; return; }
    errs.forEach(function (e) {
      var m = $('ae-' + e[0]); if (m) { m.textContent = e[1]; m.hidden = false; }
      var f = $('a-' + e[0]); if (f) { f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', 'ae-' + e[0]); }
    });
    box.innerHTML = '<p class="font-semibold">Please fix ' + (errs.length === 1 ? 'this' : 'these ' + errs.length + ' things') + ':</p><ul>' + errs.map(function (e) { return '<li><a href="#a-' + e[0] + '">' + esc(e[1]) + '</a></li>'; }).join('') + '</ul>';
    box.hidden = false;
    try { box.scrollIntoView({ behavior: P.reduced() ? 'auto' : 'smooth', block: 'center' }); } catch (x) { /* ignore */ }
    box.focus({ preventScroll: true });
  }
  function build(v, ref, noteMax) {
    var L = ['🔍 AD ACCOUNT AUDIT REQUEST — Ref: ' + ref];
    L.push('🏢 ' + P.clip(v.company, 60) + ' · 👤 ' + P.clip(v.name, 60) + ' · 📞 ' + phoneDigits(v.phone) + (v.email ? ' · ✉️ ' + v.email : ''));
    L.push('💸 Current monthly spend: ' + v.spend + (v.channels.length ? ' · Channels: ' + v.channels.map(function (id) { return P.channel(id).short; }).join(', ') : ''));
    L.push('⚠️ Main problem: ' + v.problem);
    if (v.note) L.push('📝 Note: ' + P.clip(v.note, noteMax));
    L.push('I can share view-only access after you reply.');
    return L.join('\n');
  }
  var lastMsg = '';
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = val(), errs = validate(v);
    showErrors(errs);
    if (errs.length) return;
    var ref = P.ref(), noteMax = LIM.maxNote || 400, text = build(v, ref, noteMax);
    while (encodeURIComponent(text).length > MAX_ENCODED && noteMax > 40) { noteMax -= 40; text = build(v, ref, noteMax); }
    lastMsg = text;
    var url = P.waUrl(text);
    window.open(url, '_blank', 'noopener');
    $('a-ref').textContent = ref;
    $('a-msg').textContent = text;
    $('a-open').setAttribute('href', url);
    $('a-side').hidden = true;
    $('a-success').hidden = false;
    $('a-success').focus();
    P.icons();
  });
  $('a-copy').addEventListener('click', function () { P.copyText(lastMsg, 'Message copied'); });
  $('a-err').addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#a-"]');
    if (!a) return;
    e.preventDefault();
    var f = $(a.getAttribute('href').slice(1)); if (f) f.focus();
  });
})();
