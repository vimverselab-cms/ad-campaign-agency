/* ============================================================
   PARIPLAN MEDIA — channel directory (/channels) and
   channel detail (/channel?id=…)
   ============================================================ */
(function () {
  'use strict';
  var P = window.Plan;
  if (!P) return;
  var esc = P.esc, KEYS = P.keys, CFG = P.cfg;
  var $ = function (id) { return document.getElementById(id); };
  var page = document.body.getAttribute('data-page');
  var OBJ = P.list('objectives');
  var CH = P.list('channels');

  function benchCells(c) {
    return [
      ['CPM', P.money(c.cpm[0]) + '–' + P.num(c.cpm[1])],
      ['CTR', c.ctr ? c.ctr[0] + '–' + c.ctr[1] + '%' : 'Not measured'],
      ['Minimum', P.money(c.minBudget)],
      ['Lead time', c.leadDays + ' days']
    ];
  }
  function photoImg(c, w, h, eager) {
    return '<img src="' + esc(P.photo(c.image, w)) + '" alt="' + esc(c.imageAlt || c.name) + '" width="' + w + '" height="' + h + '"' + (eager ? '' : ' loading="lazy"') + ' onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">';
  }

  /* =======================================================
     DIRECTORY
     ======================================================= */
  if (page === 'channels') {
    var BANDS = [{ v: 0, label: 'Any budget' }, { v: 30000, label: 'Up to ৳30,000' }, { v: 50000, label: 'Up to ৳50,000' }, { v: 100000, label: 'Up to ৳1,00,000' }];
    var TYPES = [{ v: '', label: 'All types' }, { v: 'digital', label: 'Digital' }, { v: 'offline', label: 'Offline' }];
    var state = { objective: '', type: '', maxMin: 0, q: '', sort: 'recommended' };
    var saved = P.read(KEYS.filters, null);
    if (saved && typeof saved === 'object') {
      if (P.objective(saved.objective)) state.objective = saved.objective;
      if (saved.type === 'digital' || saved.type === 'offline') state.type = saved.type;
      if (BANDS.some(function (b) { return b.v === saved.maxMin; })) state.maxMin = saved.maxMin;
      if (['recommended', 'cpm', 'min', 'az'].indexOf(saved.sort) !== -1) state.sort = saved.sort;
    }
    var po = P.param('objective'), pt = P.param('type'), pq = P.param('q');
    if (po !== null) state.objective = P.objective(po) ? po : '';
    if (pt !== null) state.type = pt === 'digital' || pt === 'offline' ? pt : '';
    if (pq !== null) state.q = P.clip(pq, 60);

    var qEl = $('ch-q'), sortEl = $('ch-sort');
    qEl.value = state.q;
    sortEl.value = state.sort;

    function filtersHtml(prefix) {
      function group(title, name, items, cur) {
        return '<fieldset class="grid gap-2"><legend class="eyebrow mb-2">' + esc(title) + '</legend><div class="flex flex-wrap gap-2">' +
          items.map(function (it) {
            var on = String(it.v) === String(cur);
            return '<button type="button" class="filter-chip" data-filter="' + name + '" data-value="' + esc(it.v) + '" aria-pressed="' + on + '">' + esc(it.label) + '</button>';
          }).join('') + '</div></fieldset>';
      }
      return group('Objective', 'objective', [{ v: '', label: 'Any objective' }].concat(OBJ.map(function (o) { return { v: o.id, label: o.name }; })), state.objective) +
        group('Type', 'type', TYPES, state.type) +
        group('Minimum budget', 'maxMin', BANDS, state.maxMin) +
        '<p class="mono-note">' + (prefix === 'desk' ? 'Filters are remembered on this device.' : 'Remembered on this device.') + '</p>';
    }
    function matches(c) {
      if (state.objective && c.objectives.indexOf(state.objective) === -1) return false;
      if (state.type && c.type !== state.type) return false;
      if (state.maxMin && c.minBudget > state.maxMin) return false;
      if (state.q) {
        var hay = [c.name, c.short, c.pitch, c.type, c.objectives.map(function (o) { var x = P.objective(o); return x ? x.name : o; }).join(' '), c.bestFor.join(' '), c.formats.map(function (f) { return f.name; }).join(' ')].join(' ').toLowerCase();
        var ok = state.q.toLowerCase().split(/\s+/).filter(Boolean).every(function (w) { return hay.indexOf(w) !== -1; });
        if (!ok) return false;
      }
      return true;
    }
    function sorted(list) {
      var order = {}; CH.forEach(function (c, i) { order[c.id] = i; });
      var l = list.slice();
      if (state.sort === 'cpm') l.sort(function (a, b) { return (a.cpm[0] + a.cpm[1]) - (b.cpm[0] + b.cpm[1]) || order[a.id] - order[b.id]; });
      else if (state.sort === 'min') l.sort(function (a, b) { return a.minBudget - b.minBudget || order[a.id] - order[b.id]; });
      else if (state.sort === 'az') l.sort(function (a, b) { return a.name.localeCompare(b.name); });
      else if (state.objective) l.sort(function (a, b) { return P.presetWeight(state.objective, b.id) - P.presetWeight(state.objective, a.id) || order[a.id] - order[b.id]; });
      return l;
    }
    function card(c) {
      return '<article class="card ch-card" data-reveal>' +
        '<a href="/channel?id=' + encodeURIComponent(c.id) + '" class="photo" tabindex="-1" aria-hidden="true">' + photoImg(c, 600, 450) + '</a>' +
        '<div class="ch-body">' +
          '<div class="flex flex-wrap items-center gap-2"><span class="chip ' + (c.type === 'digital' ? 'chip-digital' : 'chip-offline') + '">' + (c.type === 'digital' ? 'Digital' : 'Offline') + '</span>' +
            c.objectives.map(function (o) { var x = P.objective(o); return '<span class="chip' + (o === state.objective ? ' chip-good' : '') + '">' + esc(x ? x.name : o) + '</span>'; }).join('') + '</div>' +
          '<h2 class="h-card"><a href="/channel?id=' + encodeURIComponent(c.id) + '" class="hover:text-primary">' + esc(c.name) + '</a></h2>' +
          '<p class="text-sm text-muted">' + esc(c.pitch) + '</p>' +
          '<dl class="bench">' + benchCells(c).map(function (b) { return '<div><dt>' + esc(b[0]) + '</dt><dd>' + esc(b[1]) + '</dd></div>'; }).join('') + '</dl>' +
          '<div class="flex flex-wrap items-center gap-3">' + P.addButton(c.id) + '<a href="/channel?id=' + encodeURIComponent(c.id) + '" class="btn-link">Details<i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i></a><span class="tag-sample ml-auto">Sample</span></div>' +
        '</div></article>';
    }
    function activeCount() { return (state.objective ? 1 : 0) + (state.type ? 1 : 0) + (state.maxMin ? 1 : 0) + (state.q ? 1 : 0); }
    function syncUrl() {
      try {
        var u = new URL(window.location.href);
        ['objective', 'type', 'q'].forEach(function (k) { if (state[k]) u.searchParams.set(k, state[k]); else u.searchParams.delete(k); });
        window.history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
      } catch (e) { /* ignore */ }
      P.write(KEYS.filters, { objective: state.objective, type: state.type, maxMin: state.maxMin, sort: state.sort });
    }
    function render() {
      var list = sorted(CH.filter(matches));
      $('filters-desk').innerHTML = filtersHtml('desk');
      $('filters-sheet').innerHTML = filtersHtml('sheet');
      $('ch-list').innerHTML = list.map(card).join('');
      $('ch-empty').hidden = list.length > 0;
      var label = list.length === 1 ? '1 channel' : list.length + ' channels';
      $('ch-count').textContent = label + (activeCount() ? ' match your filters' : '');
      $('sheet-show').textContent = 'Show ' + label;
      var n = activeCount(), fc = $('filter-count');
      fc.textContent = String(n); fc.classList.toggle('is-empty', n === 0);
      var chips = [];
      if (state.objective) chips.push(['objective', P.objective(state.objective).name]);
      if (state.type) chips.push(['type', state.type === 'digital' ? 'Digital' : 'Offline']);
      if (state.maxMin) chips.push(['maxMin', 'Min ≤ ' + P.money(state.maxMin)]);
      if (state.q) chips.push(['q', '“' + state.q + '”']);
      $('active-chips').innerHTML = chips.map(function (c) {
        return '<button type="button" class="chip" data-clear="' + c[0] + '" aria-label="Remove filter ' + esc(c[1]) + '">' + esc(c[1]) + '<i data-lucide="x" class="h-3.5 w-3.5" aria-hidden="true"></i></button>';
      }).join('') + (chips.length ? '<button type="button" class="chip" data-reset-filters>Clear all</button>' : '');
      syncUrl();
      P.reveal($('ch-list'));
      P.loadedNow($('ch-list'));
      P.icons();
    }
    function reset() { state = { objective: '', type: '', maxMin: 0, q: '', sort: state.sort }; qEl.value = ''; render(); }
    document.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target : null;
      if (!t) return;
      var f = t.closest('[data-filter]');
      if (f) {
        var k = f.getAttribute('data-filter'), v = f.getAttribute('data-value');
        state[k] = k === 'maxMin' ? Number(v) || 0 : v;
        var keepFocus = f.closest('#filters-sheet') ? 'filters-sheet' : 'filters-desk';
        render();
        var again = document.querySelector('#' + keepFocus + ' [data-filter="' + k + '"][data-value="' + v + '"]');
        if (again) again.focus();
        return;
      }
      var c = t.closest('[data-clear]');
      if (c) { var key = c.getAttribute('data-clear'); state[key] = key === 'maxMin' ? 0 : ''; if (key === 'q') qEl.value = ''; render(); qEl.focus(); return; }
      if (t.closest('[data-reset-filters]')) { reset(); }
    });
    qEl.addEventListener('input', P.debounce(function () { state.q = P.clip(qEl.value, 60); render(); }, 160));
    sortEl.addEventListener('change', function () { state.sort = sortEl.value; render(); });
    P.store.onChange(function () { P.syncAddButtons(); });
    render();
    window.ChannelsDebug = { state: function () { return JSON.parse(JSON.stringify(state)); } };
    return;
  }

  /* =======================================================
     DETAIL
     ======================================================= */
  if (page !== 'channel') return;
  var id = P.param('id');
  var c = id ? P.channel(id) : null;
  if (!c) {
    $('ch-missing').hidden = false;
    $('crumb-name').textContent = 'Not found';
    document.title = 'Channel not found | ' + CFG.brandName;
    P.icons();
    return;
  }
  document.title = c.name + ' — Formats, Sample Benchmarks & Forecast | ' + CFG.brandName;
  var md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute('content', c.pitch + ' Sample benchmarks, formats, minimum budget and an example forecast.');
  $('ch-found').hidden = false;
  $('ch-body').hidden = false;
  $('crumb-name').textContent = c.short;
  $('ch-name').textContent = c.name;
  $('ch-pitch').textContent = c.pitch;
  $('ch-chips').innerHTML = '<span class="chip ' + (c.type === 'digital' ? 'chip-digital' : 'chip-offline') + '">' + (c.type === 'digital' ? 'Digital' : 'Offline') + '</span>' +
    c.objectives.map(function (o) { var x = P.objective(o); return '<span class="chip">' + esc(x ? x.name : o) + '</span>'; }).join('') + '<span class="tag-sample">Sample data</span>';
  $('ch-photo').innerHTML = photoImg(c, 900, 675, true) + '<figcaption class="photo-tag">' + esc(c.short) + '</figcaption>';
  P.loadedNow($('ch-photo'));

  var fcBudget = $('fc-budget'), fcObj = $('fc-objective');
  var objs = OBJ.filter(function (o) { return c.objectives.indexOf(o.id) !== -1; });
  fcObj.innerHTML = objs.map(function (o) { return '<option value="' + esc(o.id) + '">' + esc(o.name) + '</option>'; }).join('');
  var start = Math.max(c.minBudget, 100000);
  fcBudget.min = String(Math.min(20000, c.minBudget));
  fcBudget.value = String(start);

  function ask() {
    var o = P.objective(fcObj.value);
    var msg = '💬 CHANNEL QUESTION — ' + c.name + '\n🎯 Objective: ' + (o ? o.name : '—') + ' · 💰 Budget in mind: ' + P.money(Number(fcBudget.value)) + '\nPlease tell me what this channel could do for us and what you need to start.';
    return P.waUrl(msg);
  }
  function actions() {
    var html = P.addButton(c.id) +
      '<a href="/planner" class="btn btn-ghost">Open the planner</a>' +
      '<button type="button" class="btn btn-soft" data-ask><i data-lucide="message-circle" class="h-4 w-4" aria-hidden="true"></i>Ask about this channel</button>';
    $('ch-actions').innerHTML = html;
    $('ch-sticky-in').innerHTML = P.addButton(c.id, 'flex-1 justify-center') + '<a href="/planner" class="btn btn-primary btn-sm flex-1 justify-center">Open planner</a>';
    $('ch-sticky').hidden = false;
    document.body.classList.add('has-sticky', 'sticky-mobile-only');
  }
  actions();
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ask]');
    if (b) { e.preventDefault(); window.open(ask(), '_blank', 'noopener'); }
  });

  var rows = [['Cost per 1,000 impressions (CPM)', P.money(c.cpm[0]) + ' – ' + P.money(c.cpm[1])],
    ['Click-through rate (CTR)', c.ctr ? c.ctr[0] + '% – ' + c.ctr[1] + '%' : 'Not measured (offline)'],
    ['Click to result rate (CVR)', c.cvr ? c.cvr[0] + '% – ' + c.cvr[1] + '%' : 'Not measured (offline)'],
    ['Average frequency', P.dec(c.frequency, 1) + '× per person'],
    ['Minimum campaign budget', P.money(c.minBudget)],
    ['Lead time to go live', c.leadDays + ' working days']];
  $('bench-table').innerHTML = '<caption class="sr-only">Sample benchmarks for ' + esc(c.name) + '</caption><thead><tr><th scope="col">Metric</th><th scope="col">Sample range</th></tr></thead><tbody>' +
    rows.map(function (r) { return '<tr><th scope="row" class="text-left font-medium">' + esc(r[0]) + '</th><td class="num">' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody>';
  $('ch-best').innerHTML = c.bestFor.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
  $('ch-not').innerHTML = c.notIdeal.map(function (x) { return '<li class="flex gap-2"><i data-lucide="minus" class="mt-1 h-4 w-4 shrink-0 text-coral" aria-hidden="true"></i><span>' + esc(x) + '</span></li>'; }).join('');
  $('ch-lead').textContent = 'Assets are due ' + c.leadDays + ' working days before launch.';
  $('ch-formats').innerHTML = c.formats.map(function (f, i) {
    return '<article class="card card-x col-span-12 p-5 sm:col-span-6 lg:col-span-3"><span class="tile-num">' + P.pad(i + 1) + '</span><h3 class="h-card mt-3">' + esc(f.name) + '</h3><p class="mono-note mt-2 !text-[.8rem] !leading-relaxed">' + esc(f.spec) + '</p></article>';
  }).join('');

  function forecastOut() {
    var b = Number(fcBudget.value) || 0;
    var o = P.objective(fcObj.value);
    $('fc-budget-out').textContent = P.money(b);
    fcBudget.setAttribute('aria-valuetext', P.money(b));
    var pct = (b - Number(fcBudget.min)) / (Number(fcBudget.max) - Number(fcBudget.min)) * 100;
    fcBudget.style.setProperty('--fill', pct + '%');
    var f = P.forecast(c.id, b, fcObj.value);
    var tiles = [['Impressions', P.range(f.impressions)], ['Reach', P.range(f.reach)],
      ['Clicks', f.clicks ? P.range(f.clicks) : '—'],
      [o && o.resultLabel ? o.resultLabel : 'Cost per click', o && o.resultLabel ? (f.results ? P.range(f.results) : '—') : (f.cpc ? P.range(f.cpc, P.money2) : '—')]];
    $('fc-out').innerHTML = tiles.map(function (t) { return '<div class="kpi-tile"><dt class="kpi-label">' + esc(t[0]) + '</dt><dd class="kpi-value m-0">' + esc(t[1]) + '</dd></div>'; }).join('');
    $('fc-min').textContent = b < c.minBudget ? 'Below this channel’s minimum of ' + P.money(c.minBudget) + ': we would suggest another channel at this budget.' : 'Minimum for this channel: ' + P.money(c.minBudget) + '.';
    $('fc-min').className = b < c.minBudget ? 'err' : 'hint';
  }
  fcBudget.addEventListener('input', forecastOut);
  fcObj.addEventListener('change', forecastOut);
  forecastOut();

  $('ch-pairs').innerHTML = c.pairs.map(P.channel).filter(Boolean).map(function (p, i) {
    return '<article class="card col-span-12 overflow-hidden md:col-span-4" data-reveal data-reveal-d="' + i + '">' +
      '<a href="/channel?id=' + encodeURIComponent(p.id) + '" class="photo block aspect-[16/9] !rounded-none" tabindex="-1" aria-hidden="true">' + photoImg(p, 600, 338) + '</a>' +
      '<div class="grid gap-3 p-5"><h3 class="h-card"><a href="/channel?id=' + encodeURIComponent(p.id) + '" class="hover:text-primary">' + esc(p.name) + '</a></h3><p class="text-sm text-muted">' + esc(p.pitch) + '</p><div>' + P.addButton(p.id) + '</div></div></article>';
  }).join('');
  P.store.onChange(function () { P.syncAddButtons(); });
  P.reveal();
  P.loadedNow();
  P.icons();
})();
