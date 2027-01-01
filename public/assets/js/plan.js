/* ============================================================
   PARIPLAN MEDIA — shared module (window.Plan)
   Helpers, forecast engine, split normaliser, fee engine,
   SVG charts, the plan store, theme, toasts, overlays and the
   site chrome (header, menu, footer, WhatsApp bubble).
   Loaded after config.js and data.js on every page.
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.CONFIG || {};
  var DATA = window.DATA || {};
  var KEYS = CFG.storageKeys || {};
  var LIM = CFG.limits || {};
  var STEP = LIM.splitStep || 5;
  var UNITS = Math.round(100 / STEP);

  /* ---------------- helpers ---------------- */
  function esc(v) {
    return String(v === null || v === undefined ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function read(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (raw === null || raw === undefined || raw === '') return fallback;
      var p = JSON.parse(raw);
      return p === null || p === undefined ? fallback : p;
    } catch (e) { return fallback; }
  }
  function write(key, value) { try { window.localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; } }
  function remove(key) { try { window.localStorage.removeItem(key); } catch (e) { /* private mode */ } }
  function pad(n) { return String(n).padStart(2, '0'); }
  function num(n) {
    var v = Math.round(Number(n) || 0);
    try { return v.toLocaleString(CFG.numberLocale || 'en-IN'); } catch (e) { return String(v); }
  }
  function dec(n, d) {
    var v = Number(n) || 0;
    try { return v.toLocaleString(CFG.numberLocale || 'en-IN', { minimumFractionDigits: d, maximumFractionDigits: d }); } catch (e) { return v.toFixed(d); }
  }
  function money(n) { return (CFG.currency || '৳') + num(n); }
  function money2(n) { return (CFG.currency || '৳') + dec(n, 2); }
  function compact(n) {
    var v = Math.round(Number(n) || 0), a = Math.abs(v);
    if (a >= 1e9) return (v / 1e9).toFixed(a >= 1e10 ? 1 : 2).replace(/\.?0+$/, '') + 'B';
    if (a >= 1e6) return (v / 1e6).toFixed(a >= 1e7 ? 1 : 2).replace(/\.?0+$/, '') + 'M';
    if (a >= 1e4) return (v / 1e3).toFixed(a >= 1e5 ? 0 : 1).replace(/\.0$/, '') + 'K';
    return num(v);
  }
  function range(r, fmt) {
    if (!r) return '—';
    fmt = fmt || compact;
    return fmt(r[0]) === fmt(r[1]) ? fmt(r[0]) : fmt(r[0]) + '–' + fmt(r[1]);
  }
  function ref() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 4; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
    var d = new Date();
    return (CFG.refPrefix || 'AD') + '-' + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + s;
  }
  function waUrl(message) {
    var n = String(CFG.whatsappNumber || '').replace(/\D/g, '');
    return 'https://wa.me/' + n + (message ? '?text=' + encodeURIComponent(message) : '');
  }
  function photo(id, w) {
    if (!id) return '/assets/img/fallback.svg';
    if (/^https?:|^\//.test(id)) return id;
    return 'https://images.unsplash.com/' + id + '?w=' + (w || 900) + '&q=80&auto=format&fit=crop';
  }
  function param(name) { try { return new URLSearchParams(window.location.search).get(name); } catch (e) { return null; } }
  function icons() { if (window.lucide && typeof window.lucide.createIcons === 'function') { try { window.lucide.createIcons(); } catch (e) { /* ignore */ } } }
  function reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
  function clip(s, max) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > max ? s.slice(0, max - 1).trim() + '…' : s; }
  function clamp(v, lo, hi) { v = Number(v); if (isNaN(v)) v = lo; return Math.min(hi, Math.max(lo, v)); }
  function sum(a) { var t = 0; for (var i = 0; i < a.length; i++) t += Number(a[i]) || 0; return t; }

  /* dates */
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function addDays(date, n) { var d = new Date(date.getTime()); d.setDate(d.getDate() + n); return d; }
  function isoDay(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseIso(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return null;
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return isNaN(d.getTime()) || d.getDate() !== Number(p[2]) ? null : d;
  }
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDate(d, withDay) {
    if (typeof d === 'string') d = parseIso(d);
    if (!d) return '';
    return (withDay ? WD[d.getDay()] + ' ' : '') + d.getDate() + ' ' + MO[d.getMonth()] + ' ' + d.getFullYear();
  }

  /* ---------------- lookups ---------------- */
  function list(name) { return Array.isArray(DATA[name]) ? DATA[name] : []; }
  function find(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
  function channel(id) { return find(list('channels'), id); }
  function objective(id) { return find(list('objectives'), id); }
  function region(id) { return find(list('regions'), id); }
  function industry(id) { return find(list('industries'), id); }
  function model(id) { return find(CFG.models || [], id); }
  function addon(id) { return find(CFG.addons || [], id); }
  function channelIndex(id) { var l = list('channels'); for (var i = 0; i < l.length; i++) if (l[i].id === id) return i; return 0; }
  function color(id) { return 'var(--c' + (channelIndex(id) % 12 + 1) + ')'; }

  /* ---------------- forecast engine ----------------
     Each benchmark range is narrowed to its middle half (band) first.
     impressions = budget ÷ CPM × 1,000 (low end uses the high CPM)
     reach = impressions ÷ frequency · clicks = impressions × CTR
     results = clicks × CVR × objective factor (traffic: landing rate; awareness: none) */
  function band(r) { if (!r) return null; var q = (r[1] - r[0]) * 0.25; return [r[0] + q, r[1] - q]; }
  function forecast(id, budget, objectiveId) {
    var c = channel(id);
    budget = Math.max(0, Number(budget) || 0);
    if (!c) return null;
    var o = objective(objectiveId);
    var cpm = band(c.cpm), ctr = band(c.ctr), cvr = band(c.cvr);
    var imp = [budget / cpm[1] * 1000, budget / cpm[0] * 1000];
    var out = { id: id, budget: budget, impressions: imp.map(Math.round), reach: imp.map(function (v) { return Math.round(v / (c.frequency || 1)); }), clicks: null, results: null, cpc: null };
    if (ctr) {
      var clicks = [imp[0] * ctr[0] / 100, imp[1] * ctr[1] / 100];
      out.clicks = clicks.map(Math.round);
      if (budget > 0 && clicks[0] > 0) out.cpc = [budget / clicks[1], budget / clicks[0]];
      if (o && o.landing) out.results = [clicks[0] * o.landing[0] / 100, clicks[1] * o.landing[1] / 100].map(Math.round);
      else if (o && o.factor && cvr) out.results = [clicks[0] * cvr[0] / 100 * o.factor, clicks[1] * cvr[1] / 100 * o.factor].map(Math.round);
    }
    return out;
  }
  /** Adds up channel forecasts. Rows: [{ id, budget }]. */
  function forecastTotal(rows, objectiveId) {
    var t = { budget: 0, impressions: [0, 0], reach: [0, 0], clicks: [0, 0], results: [0, 0], hasClicks: false, hasResults: false, clickBudget: 0, rows: [] };
    rows.forEach(function (r) {
      var f = forecast(r.id, r.budget, objectiveId);
      if (!f) return;
      t.rows.push(f);
      t.budget += f.budget;
      t.impressions[0] += f.impressions[0]; t.impressions[1] += f.impressions[1];
      t.reach[0] += f.reach[0]; t.reach[1] += f.reach[1];
      if (f.clicks) { t.hasClicks = true; t.clicks[0] += f.clicks[0]; t.clicks[1] += f.clicks[1]; t.clickBudget += f.budget; }
      if (f.results) { t.hasResults = true; t.results[0] += f.results[0]; t.results[1] += f.results[1]; }
    });
    t.cpm = t.impressions[1] > 0 && t.budget > 0 ? [t.budget / t.impressions[1] * 1000, t.budget / Math.max(1, t.impressions[0]) * 1000] : null;
    t.cpc = t.hasClicks && t.clicks[0] > 0 ? [t.clickBudget / t.clicks[1], t.clickBudget / t.clicks[0]] : null;
    if (!t.hasClicks) t.clicks = null;
    if (!t.hasResults) t.results = null;
    return t;
  }

  /* ---------------- split normaliser (integers in STEP units, always 100) ---------------- */
  function distribute(units, weights) {
    var n = weights.length, total = sum(weights), out = [], rem = [], used = 0, i;
    if (!n) return out;
    if (total <= 0) { weights = weights.map(function () { return 1; }); total = n; }
    for (i = 0; i < n; i++) {
      var exact = units * weights[i] / total, fl = Math.floor(exact);
      out.push(fl); used += fl; rem.push({ i: i, r: exact - fl });
    }
    rem.sort(function (a, b) { return b.r - a.r || a.i - b.i; });
    for (i = 0; i < units - used; i++) out[rem[i % n].i] += 1;
    return out;
  }
  function normalize(split, ids) {
    var res = {};
    if (!ids.length) return res;
    var u = distribute(UNITS, ids.map(function (k) { return Math.max(0, Number(split && split[k]) || 0); }));
    ids.forEach(function (k, i) { res[k] = u[i] * STEP; });
    return res;
  }
  /** Set one channel's share; the unlocked others absorb the change in proportion. Sum stays 100. */
  function rebalance(split, ids, id, value, locks) {
    locks = locks || [];
    var cur = {}; ids.forEach(function (k) { cur[k] = Math.round((Number(split[k]) || 0) / STEP); });
    var lockedUnits = 0;
    ids.forEach(function (k) { if (k !== id && locks.indexOf(k) !== -1) lockedUnits += cur[k]; });
    if (lockedUnits > UNITS) lockedUnits = UNITS;
    var others = ids.filter(function (k) { return k !== id && locks.indexOf(k) === -1; });
    var v = clamp(Math.round((Number(value) || 0) / STEP), 0, UNITS - lockedUnits);
    if (!others.length) v = UNITS - lockedUnits;
    var rest = UNITS - lockedUnits - v;
    var u = distribute(rest, others.map(function (k) { return cur[k]; }));
    var res = {};
    ids.forEach(function (k) { res[k] = (locks.indexOf(k) !== -1 && k !== id ? cur[k] : 0) * STEP; });
    res[id] = v * STEP;
    others.forEach(function (k, i) { res[k] = u[i] * STEP; });
    if (sum(ids.map(function (k) { return res[k]; })) !== 100) return normalize(res, ids);
    return res;
  }
  function presetWeight(objectiveId, id) {
    var p = (DATA.presets || {})[objectiveId] || (DATA.presets || {}).traffic || {};
    return p[id] || 0;
  }
  function presetSplit(objectiveId, ids) {
    var w = {}; ids.forEach(function (k) { w[k] = presetWeight(objectiveId, k) || STEP; });
    return normalize(w, ids);
  }
  function presetChannels(objectiveId) {
    var p = (DATA.presets || {})[objectiveId] || {};
    return list('channels').map(function (c) { return c.id; }).filter(function (id) { return p[id] > 0; });
  }
  function amounts(budget, split, ids) {
    var u = distribute(Math.round(budget), ids.map(function (k) { return split[k] || 0; }));
    var out = {}; ids.forEach(function (k, i) { out[k] = (split[k] || 0) > 0 ? u[i] : 0; });
    return out;
  }

  /* ---------------- pacing + fee engine ---------------- */
  function pace(budget, weeks, mode) {
    weeks = clamp(Math.round(weeks), 1, 52);
    var w = [];
    for (var i = 0; i < weeks; i++) {
      if (mode === 'front') w.push(weeks - i + weeks / 2);
      else if (mode === 'pulsed') w.push(i % 2 === 0 ? 3 : 1);
      else w.push(1);
    }
    return distribute(Math.round(budget), w);
  }
  function months(weeks) { return Math.max(1, Math.ceil((Number(weeks) || 1) / 4)); }
  function quote(p) {
    var m = model(p.model) || (CFG.models || [])[0] || { flat: 0 };
    var mo = months(p.weeks), media = Math.max(0, Math.round(Number(p.budget) || 0));
    var fee = typeof m.flat === 'number' ? m.flat : Math.max(Math.round((m.rate || 0) * media), (m.minPerMonth || 0) * mo);
    var setup = m.setup || 0;
    var items = (p.addons || []).map(addon).filter(Boolean).map(function (a) {
      return { id: a.id, name: a.name, amount: a.per === 'month' ? a.price * mo : a.price, per: a.per, months: mo };
    });
    var addTotal = sum(items.map(function (i) { return i.amount; }));
    var taxable = fee + setup + addTotal;
    var vat = Math.round(taxable * (CFG.vatRate || 0));
    return { model: m, months: mo, media: media, fee: fee, setup: setup, addons: items, addonTotal: addTotal, taxable: taxable, vat: vat, total: media + taxable + vat, minApplied: typeof m.flat !== 'number' && fee > Math.round((m.rate || 0) * media) };
  }

  /* ---------------- SVG charts ---------------- */
  var SVGNS = 'http://www.w3.org/2000/svg';
  /** Donut that glides: one circle per channel, updated in place. segs: [{ id, value (0–100) }] */
  function donut(host, segs, centerTop, centerBottom) {
    if (!host) return;
    var svg = host.querySelector('svg.donut-svg');
    if (!svg) {
      host.innerHTML = '<svg class="donut-svg" viewBox="0 0 42 42" role="img" aria-hidden="true"><circle class="donut-track" cx="21" cy="21" r="15.9155" fill="none" stroke-width="6"></circle></svg>' +
        '<div class="donut-center"><span class="donut-top"></span><span class="donut-bottom"></span></div>';
      svg = host.querySelector('svg');
      list('channels').forEach(function (c) {
        var circle = document.createElementNS(SVGNS, 'circle');
        circle.setAttribute('class', 'donut-seg'); circle.setAttribute('data-seg', c.id);
        circle.setAttribute('cx', '21'); circle.setAttribute('cy', '21'); circle.setAttribute('r', '15.9155');
        circle.setAttribute('fill', 'none'); circle.setAttribute('stroke-width', '6');
        circle.setAttribute('stroke-dasharray', '0 100'); circle.setAttribute('stroke-dashoffset', '25');
        circle.style.stroke = color(c.id);
        svg.appendChild(circle);
      });
    }
    var map = {}; (segs || []).forEach(function (s) { map[s.id] = s.value; });
    var acc = 0;
    list('channels').forEach(function (c) {
      var el = svg.querySelector('[data-seg="' + c.id + '"]');
      var v = Math.max(0, Number(map[c.id]) || 0);
      var gap = v > 0 && v < 100 ? 0.6 : 0;
      el.setAttribute('stroke-dasharray', Math.max(0, v - gap) + ' ' + (100 - Math.max(0, v - gap)));
      el.setAttribute('stroke-dashoffset', String(25 - acc));
      acc += v;
    });
    var top = host.querySelector('.donut-top'), bottom = host.querySelector('.donut-bottom');
    if (top) top.textContent = centerTop || '';
    if (bottom) bottom.textContent = centerBottom || '';
  }
  /** Stacked 100% bar, transform-only animation. */
  function stackBar(host, segs) {
    if (!host) return;
    if (!host.querySelector('.stack-seg')) {
      host.innerHTML = list('channels').map(function (c) {
        return '<span class="stack-seg" data-stack="' + esc(c.id) + '" style="background:' + color(c.id) + '"></span>';
      }).join('');
    }
    var map = {}; (segs || []).forEach(function (s) { map[s.id] = s.value; });
    var acc = 0;
    list('channels').forEach(function (c) {
      var el = host.querySelector('[data-stack="' + c.id + '"]');
      var v = Math.max(0, Number(map[c.id]) || 0);
      el.style.transform = 'translateX(' + acc + '%) scaleX(' + (v / 100) + ')';
      acc += v;
    });
  }
  /** Line chart. series: [{ values:[], cls }]. Returns SVG markup. */
  function lineChart(series, opts) {
    opts = opts || {};
    var W = opts.width || 600, H = opts.height || 220, P = { l: 44, r: 12, t: 14, b: 28 };
    var all = []; series.forEach(function (s) { all = all.concat(s.values); });
    var max = Math.max.apply(null, all.concat([1])) * 1.1, n = series[0] ? series[0].values.length : 0;
    var x = function (i) { return P.l + (n <= 1 ? 0 : i * (W - P.l - P.r) / (n - 1)); };
    var y = function (v) { return H - P.b - v / max * (H - P.t - P.b); };
    var grid = '';
    for (var g = 0; g <= 4; g++) {
      var gy = P.t + g * (H - P.t - P.b) / 4;
      grid += '<line class="chart-grid" x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + gy.toFixed(1) + '" y2="' + gy.toFixed(1) + '"></line>' +
        '<text class="chart-axis" x="' + (P.l - 8) + '" y="' + (gy + 3).toFixed(1) + '" text-anchor="end">' + esc(compact(max * (1 - g / 4))) + '</text>';
    }
    var labels = (opts.labels || []).map(function (l, i) { return '<text class="chart-axis" x="' + x(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(l) + '</text>'; }).join('');
    var paths = series.map(function (s) {
      var d = s.values.map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); }).join(' ');
      var area = opts.area ? '<path class="chart-area ' + esc(s.cls || '') + '" d="' + d + ' L' + x(n - 1).toFixed(1) + ' ' + (H - P.b) + ' L' + x(0).toFixed(1) + ' ' + (H - P.b) + ' Z"></path>' : '';
      var dots = s.values.map(function (v, i) { return '<circle class="chart-dot ' + esc(s.cls || '') + '" cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="3"></circle>'; }).join('');
      return area + '<path class="chart-line draw-line ' + esc(s.cls || '') + '" pathLength="1" d="' + d + '"></path>' + dots;
    }).join('');
    return '<svg class="line-chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="' + esc(opts.label || 'Line chart') + '">' + grid + labels + paths + '</svg>';
  }
  /** Vertical bars. items: [{ id, value, label }] */
  function barChart(items, opts) {
    opts = opts || {};
    var W = opts.width || 320, H = opts.height || 150, gap = 10, n = items.length || 1;
    var max = Math.max.apply(null, items.map(function (i) { return i.value; }).concat([1]));
    var bw = (W - gap * (n - 1)) / n;
    return '<svg class="bar-chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="' + esc(opts.label || 'Bar chart') + '">' +
      items.map(function (it, i) {
        var h = Math.max(2, it.value / max * (H - 4));
        return '<rect class="bar-grow" style="fill:' + (it.color || color(it.id)) + ';animation-delay:' + (i * 70) + 'ms" x="' + (i * (bw + gap)).toFixed(1) + '" y="' + (H - h).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '"></rect>';
      }).join('') + '</svg>';
  }
  function swatch(id) { return '<span class="swatch" style="background:' + color(id) + '" aria-hidden="true"></span>'; }

  /* ---------------- plan store ---------------- */
  var listeners = [];
  function defaultPlan() {
    return { v: 1, step: 1, brand: '', industry: '', objective: '', regions: ['dhaka'], ageMin: '18', ageMax: '44', gender: 'all', language: 'both', message: '',
      budget: LIM.defaultBudget || 500000, start: '', weeks: LIM.defaultWeeks || 6, pacing: 'even',
      channels: [], split: {}, locks: [], mixTouched: false, model: 'managed', addons: [],
      name: '', role: '', phone: '', email: '', time: '', note: '', consent: false };
  }
  function str(v, max) { return typeof v === 'string' ? v.slice(0, max || 200) : ''; }
  function validPlan(raw) {
    var p = defaultPlan();
    if (!raw || typeof raw !== 'object') return p;
    ['brand', 'role', 'name', 'phone', 'email', 'time'].forEach(function (k) { p[k] = str(raw[k], 120); });
    p.message = str(raw.message, LIM.maxMessage || 90);
    p.note = str(raw.note, LIM.maxNote || 400);
    p.industry = industry(raw.industry) ? raw.industry : '';
    p.objective = objective(raw.objective) ? raw.objective : '';
    if (Array.isArray(raw.regions)) p.regions = raw.regions.filter(function (r, i, a) { return region(r) && a.indexOf(r) === i; });
    ['ageMin', 'ageMax'].forEach(function (k) { if (/^\d{2}$/.test(String(raw[k] || ''))) p[k] = String(raw[k]); });
    if (['all', 'women', 'men'].indexOf(raw.gender) !== -1) p.gender = raw.gender;
    if (['bangla', 'english', 'both'].indexOf(raw.language) !== -1) p.language = raw.language;
    p.budget = clamp(Math.round(Number(raw.budget) || p.budget), LIM.minBudget || 0, LIM.maxBudget || 1e9);
    p.weeks = clamp(Math.round(Number(raw.weeks) || p.weeks), LIM.minWeeks || 1, LIM.maxWeeks || 52);
    if (['even', 'front', 'pulsed'].indexOf(raw.pacing) !== -1) p.pacing = raw.pacing;
    if (parseIso(raw.start)) p.start = raw.start;
    if (Array.isArray(raw.channels)) p.channels = raw.channels.filter(function (c, i, a) { return typeof c === 'string' && channel(c) && a.indexOf(c) === i; });
    if (Array.isArray(raw.locks)) p.locks = raw.locks.filter(function (c) { return p.channels.indexOf(c) !== -1; });
    var sp = raw.split && typeof raw.split === 'object' ? raw.split : {};
    var ok = p.channels.length && p.channels.every(function (c) { var v = Number(sp[c]); return v >= 0 && v % STEP === 0; }) && sum(p.channels.map(function (c) { return Number(sp[c]); })) === 100;
    p.split = ok ? p.channels.reduce(function (o, c) { o[c] = Number(sp[c]); return o; }, {}) : normalize(sp, p.channels);
    if (model(raw.model)) p.model = raw.model;
    if (Array.isArray(raw.addons)) p.addons = raw.addons.filter(function (a, i, arr) { return addon(a) && arr.indexOf(a) === i; });
    p.consent = raw.consent === true;
    p.mixTouched = raw.mixTouched === true;
    p.step = clamp(Math.round(Number(raw.step) || 1), 1, 4);
    return p;
  }
  var current = validPlan(read(KEYS.plan, null));
  function emit() {
    updateBadges();
    listeners.forEach(function (fn) { try { fn(current); } catch (e) { /* ignore */ } });
  }
  var store = {
    get: function () { return JSON.parse(JSON.stringify(current)); },
    set: function (p, silent) { current = validPlan(p); write(KEYS.plan, current); if (!silent) emit(); return store.get(); },
    has: function (id) { return current.channels.indexOf(id) !== -1; },
    count: function () { return current.channels.length; },
    addChannel: function (id) {
      if (!channel(id) || store.has(id)) return false;
      var p = store.get();
      p.channels.push(id);
      var share = p.channels.length === 1 ? 100 : Math.max(STEP, presetWeight(p.objective || 'traffic', id) || 10);
      p.split = p.channels.length === 1 ? { } : p.split;
      p.split[id] = 0;
      p.split = p.channels.length === 1 ? (function () { var o = {}; o[id] = 100; return o; })() : rebalance(p.split, p.channels, id, share, p.locks);
      store.set(p); return true;
    },
    removeChannel: function (id) {
      if (!store.has(id)) return false;
      var p = store.get();
      p.channels = p.channels.filter(function (c) { return c !== id; });
      p.locks = p.locks.filter(function (c) { return c !== id; });
      delete p.split[id];
      p.split = normalize(p.split, p.channels);
      store.set(p); return true;
    },
    toggle: function (id) { return store.has(id) ? (store.removeChannel(id), false) : store.addChannel(id); },
    clear: function () { current = defaultPlan(); remove(KEYS.plan); emit(); },
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); },
    defaults: defaultPlan,
    validate: validPlan
  };
  window.addEventListener('storage', function (e) { if (e.key === KEYS.plan) { current = validPlan(read(KEYS.plan, null)); emit(); syncAddButtons(); } });

  /* ---------------- theme ---------------- */
  var THEME_KEY = KEYS.theme || 'ad.theme.v1';
  function isDark() { return document.documentElement.classList.contains('dark'); }
  function syncTheme() {
    var dark = isDark();
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0B1220' : '#FFFFFF');
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', dark ? 'true' : 'false');
      b.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      b.setAttribute('title', dark ? 'Light theme' : 'Dark theme');
    });
    document.querySelectorAll('[data-logo]').forEach(function (img) { img.setAttribute('src', dark ? '/assets/img/logo-dark.svg' : '/assets/img/logo-light.svg'); });
  }
  function applyTheme(mode, persist) {
    var root = document.documentElement;
    if (!reduced()) root.classList.add('theme-fading');
    root.classList.toggle('dark', mode === 'dark');
    if (persist) { try { window.localStorage.setItem(THEME_KEY, mode); } catch (e) { /* ignore */ } }
    syncTheme();
    clearTimeout(applyTheme.t);
    applyTheme.t = setTimeout(function () { root.classList.remove('theme-fading'); }, 320);
  }
  function initTheme() {
    var saved = null;
    try { saved = window.localStorage.getItem(THEME_KEY); } catch (e) { /* ignore */ }
    var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    var mode = saved === 'dark' || saved === 'light' ? saved : (mq && mq.matches ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', mode === 'dark');
    if (!saved && mq) {
      var on = function (e) { var s = null; try { s = window.localStorage.getItem(THEME_KEY); } catch (err) { /* ignore */ } if (!s) applyTheme(e.matches ? 'dark' : 'light', false); };
      if (mq.addEventListener) mq.addEventListener('change', on); else if (mq.addListener) mq.addListener(on);
    }
  }

  /* grid overlay easter egg */
  function applyGrid(on) {
    document.documentElement.classList.toggle('show-grid', !!on);
    document.querySelectorAll('[data-grid-toggle]').forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }

  /* ---------------- toast ---------------- */
  var toastTimer;
  function toast(message, kind) {
    var el = document.getElementById('toast');
    if (!el) return;
    var icon = kind === 'error' ? 'alert-triangle' : (kind === 'info' ? 'info' : 'check');
    el.innerHTML = '<i data-lucide="' + icon + '" class="h-4 w-4 shrink-0" aria-hidden="true"></i><span>' + esc(message) + '</span>';
    el.className = 'toast is-on' + (kind === 'error' ? ' is-error' : '');
    icons();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.className = 'toast'; }, 3200);
  }
  function copyText(text, okMsg) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.className = 'sr-only';
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand && document.execCommand('copy');
        document.body.removeChild(ta);
        toast(ok ? (okMsg || 'Copied') : 'Copy blocked — select the text to copy it', ok ? 'success' : 'error');
      } catch (e) { toast('Copy blocked — select the text to copy it', 'error'); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(okMsg || 'Copied'); }, fallback);
    else fallback();
  }

  /* ---------------- overlays ---------------- */
  var stack = [];
  function focusables(c) {
    return Array.prototype.slice.call(c.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) { return !el.closest('[hidden]'); });
  }
  function openOverlay(id, trigger) {
    var panel = document.getElementById(id);
    if (!panel) return;
    for (var i = 0; i < stack.length; i++) if (stack[i].id === id) return;
    stack.push({ id: id, panel: panel, trigger: trigger || document.activeElement });
    panel.hidden = false;
    panel.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    document.querySelectorAll('[data-open="' + id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    window.requestAnimationFrame(function () {
      panel.classList.add('is-open');
      var t = panel.querySelector('[data-autofocus]') || focusables(panel)[0] || panel;
      try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); }
    });
  }
  function closeOverlay(id) {
    if (!stack.length) return;
    var index = stack.length - 1;
    if (id) { index = -1; for (var i = stack.length - 1; i >= 0; i--) if (stack[i].id === id) { index = i; break; } if (index < 0) return; }
    var entry = stack.splice(index, 1)[0];
    entry.panel.classList.remove('is-open');
    entry.panel.setAttribute('aria-hidden', 'true');
    document.querySelectorAll('[data-open="' + entry.id + '"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    setTimeout(function () { if (!entry.panel.classList.contains('is-open')) entry.panel.hidden = true; }, 260);
    if (!stack.length) document.body.classList.remove('is-locked');
    var t = entry.trigger;
    if (t && typeof t.focus === 'function' && document.contains(t)) { try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); } }
  }
  document.addEventListener('keydown', function (e) {
    if (!stack.length) return;
    var top = stack[stack.length - 1];
    if (e.key === 'Escape') { e.preventDefault(); closeOverlay(); return; }
    if (e.key !== 'Tab') return;
    var l = focusables(top.panel);
    if (!l.length) { e.preventDefault(); return; }
    var first = l[0], last = l[l.length - 1];
    if (e.shiftKey && (document.activeElement === first || !top.panel.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------------- number tick, reveal, counters ---------------- */
  function tick(el, text) {
    if (!el || el.textContent === text) return;
    el.textContent = text;
    if (reduced()) return;
    el.classList.remove('is-ticking'); void el.offsetWidth; el.classList.add('is-ticking');
  }
  function countUp(el, target, fmt, ms) {
    if (!el) return;
    fmt = fmt || num;
    if (reduced() || !window.requestAnimationFrame) { el.textContent = fmt(target); return; }
    var start = null; ms = ms || 1200;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / ms), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * e);
      if (p < 1) window.requestAnimationFrame(step); else el.textContent = fmt(target);
    }
    window.requestAnimationFrame(step);
  }
  var io = null;
  function reveal(root) {
    var els = (root || document).querySelectorAll('[data-reveal]:not(.is-in)');
    if (reduced() || !('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('is-in'); }); return; }
    if (!io) io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); document.dispatchEvent(new CustomEvent('plan:revealed', { detail: { el: en.target } })); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- add-to-plan buttons ---------------- */
  function addButton(id, extra) {
    var on = store.has(id), c = channel(id);
    return '<button type="button" class="btn btn-sm add-btn ' + (extra || '') + (on ? ' is-on' : '') + '" data-add-channel="' + esc(id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove from plan: ' : 'Add to plan: ') + esc(c ? c.name : id) + '">' +
      '<i data-lucide="' + (on ? 'check' : 'plus') + '" class="h-4 w-4" aria-hidden="true"></i><span class="add-label" data-cms-skip>' + (on ? 'In plan' : 'Add to plan') + '</span></button>';
  }
  function syncAddButtons() {
    document.querySelectorAll('[data-add-channel]').forEach(function (b) {
      var id = b.getAttribute('data-add-channel'), on = store.has(id), c = channel(id);
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (c) b.setAttribute('aria-label', (on ? 'Remove from plan: ' : 'Add to plan: ') + c.name);
      var lab = b.querySelector('.add-label');
      if (lab) lab.textContent = on ? 'In plan' : 'Add to plan';
      var ic = b.querySelector('[data-lucide], svg');
      if (ic) { var i = document.createElement('i'); i.setAttribute('data-lucide', on ? 'check' : 'plus'); i.setAttribute('class', 'h-4 w-4'); i.setAttribute('aria-hidden', 'true'); ic.parentNode.replaceChild(i, ic); }
    });
    icons();
  }
  function updateBadges() {
    var n = current.channels.length;
    document.querySelectorAll('[data-plan-count]').forEach(function (el) { el.textContent = String(n); el.classList.toggle('is-empty', n === 0); });
  }

  /* ---------------- delegated clicks ---------------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var opener = t.closest('[data-open]');
    if (opener) { e.preventDefault(); openOverlay(opener.getAttribute('data-open'), opener); return; }
    var closer = t.closest('[data-close]');
    if (closer) {
      var href = closer.getAttribute('href');
      if (closer.tagName === 'A' && href && href.charAt(0) !== '#') { closeOverlay(closer.getAttribute('data-close') || undefined); return; }
      e.preventDefault(); closeOverlay(closer.getAttribute('data-close') || undefined); return;
    }
    var tog = t.closest('[data-theme-toggle]');
    if (tog) { e.preventDefault(); applyTheme(isDark() ? 'light' : 'dark', true); return; }
    var gt = t.closest('[data-grid-toggle]');
    if (gt) { e.preventDefault(); var on = !document.documentElement.classList.contains('show-grid'); applyGrid(on); write(KEYS.grid, on); toast(on ? '12-column grid shown' : 'Grid hidden', 'info'); return; }
    var add = t.closest('[data-add-channel]');
    if (add) {
      e.preventDefault();
      var id = add.getAttribute('data-add-channel'), c = channel(id);
      if (!c) return;
      var added = store.toggle(id);
      syncAddButtons();
      toast(added ? c.name + ' added to your plan' : c.name + ' removed from your plan', added ? 'success' : 'info');
      return;
    }
    var cp = t.closest('[data-copy]');
    if (cp) { e.preventDefault(); copyText(cp.getAttribute('data-copy'), cp.getAttribute('data-copy-msg') || 'Copied'); }
  });

  /* ---------------- chrome ---------------- */
  var NAV = [
    { key: 'channels', label: 'Channels', href: '/channels' },
    { key: 'planner', label: 'Planner', href: '/planner' },
    { key: 'reports', label: 'Reports', href: '/reports' },
    { key: 'models', label: 'Pricing', href: '/#models' },
    { key: 'faq', label: 'FAQ', href: '/#faq' }
  ];
  function logo() {
    return '<img data-logo src="/assets/img/logo-light.svg" alt="' + esc(CFG.brandName) + '" width="168" height="32" class="brand-logo" onerror="this.onerror=null;this.src=\'/assets/img/favicon.svg\'">';
  }
  function themeButton(extra) {
    return '<button type="button" class="icon-btn theme-btn ' + (extra || '') + '" data-theme-toggle aria-pressed="false" aria-label="Switch theme">' +
      '<span class="theme-ico theme-ico-moon" aria-hidden="true"><i data-lucide="moon" class="h-[18px] w-[18px]"></i></span>' +
      '<span class="theme-ico theme-ico-sun" aria-hidden="true"><i data-lucide="sun" class="h-[18px] w-[18px]"></i></span></button>';
  }
  function renderHeader(page) {
    var host = document.getElementById('site-header');
    if (!host) return;
    host.innerHTML =
      '<a href="#main" class="skip-link">Skip to content</a>' +
      '<header class="site-header" data-header>' +
        '<div class="container flex h-[68px] items-center justify-between gap-3">' +
          '<a href="/" class="brand-link" aria-label="' + esc(CFG.brandName) + ' — home">' + logo() + '</a>' +
          '<nav class="hidden items-center lg:flex" aria-label="Main">' +
            NAV.map(function (n, i) {
              var on = n.key === page;
              return '<a href="' + n.href + '" class="nav-link' + (on ? ' is-active' : '') + '"' + (on ? ' aria-current="page"' : '') + '><span class="nav-num">' + pad(i + 1) + '</span>' + esc(n.label) + '</a>';
            }).join('') +
          '</nav>' +
          '<div class="flex items-center gap-2">' +
            '<a href="/planner" class="plan-link" aria-label="Channels in your plan"><i data-lucide="layers" class="h-[18px] w-[18px]" aria-hidden="true"></i><span class="hidden sm:inline">Plan</span><span class="count-badge" data-plan-count data-cms-skip>0</span></a>' +
            themeButton('hidden sm:inline-flex') +
            '<a href="/planner" class="btn btn-primary btn-sm hidden md:inline-flex">Build a plan<i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i></a>' +
            '<button type="button" class="icon-btn lg:hidden" data-open="mobile-menu" aria-controls="mobile-menu" aria-expanded="false" aria-label="Open menu"><i data-lucide="menu" class="h-5 w-5" aria-hidden="true"></i></button>' +
          '</div>' +
        '</div>' +
      '</header>' + renderDrawer(page) +
      '<div id="toast" class="toast" role="status" aria-live="polite"></div>';
  }
  function renderDrawer(page) {
    var links = NAV.concat([{ key: 'policy', label: 'Policies', href: '/policy' }]);
    return '<div class="overlay" id="mobile-menu" hidden aria-hidden="true" role="dialog" aria-modal="true" aria-label="Site menu">' +
      '<div class="overlay-scrim" data-close="mobile-menu"></div>' +
      '<div class="drawer">' +
        '<div class="flex items-center justify-between"><span class="eyebrow">Menu · 0' + links.length + '</span>' +
          '<button type="button" class="icon-btn" data-close="mobile-menu" data-autofocus aria-label="Close menu"><i data-lucide="x" class="h-5 w-5" aria-hidden="true"></i></button></div>' +
        '<nav class="mt-6 flex flex-col" aria-label="Mobile">' +
          links.map(function (n, i) {
            var on = n.key === page;
            return '<a href="' + n.href + '" class="drawer-link' + (on ? ' is-active' : '') + '" data-close="mobile-menu"' + (on ? ' aria-current="page"' : '') + '><span class="drawer-num">' + pad(i + 1) + '</span><span class="flex-1">' + esc(n.label) + '</span><i data-lucide="arrow-up-right" class="h-4 w-4" aria-hidden="true"></i></a>';
          }).join('') +
        '</nav>' +
        '<div class="mt-auto grid gap-3 pt-8">' +
          '<div class="drawer-theme"><div><p class="text-sm font-semibold">Appearance</p><p class="text-xs text-muted">White paper or night desk</p></div>' + themeButton('') + '</div>' +
          '<a href="/planner" class="btn btn-primary w-full justify-center" data-close="mobile-menu">Build a plan</a>' +
          '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="btn btn-ghost w-full justify-center"><i data-lucide="message-circle" class="h-4 w-4" aria-hidden="true"></i>WhatsApp a planner</a>' +
          '<p class="mono-note">' + esc((CFG.contact || {}).hours || '') + '</p>' +
        '</div>' +
      '</div></div>';
  }
  function social(href, icon, label) {
    return '<a href="' + esc(href || '#') + '" class="social-btn" aria-label="' + esc(label) + '" target="_blank" rel="noopener"><i data-lucide="' + icon + '" class="h-4 w-4" aria-hidden="true"></i></a>';
  }
  function renderFooter() {
    var host = document.getElementById('site-footer');
    if (!host) return;
    var c = CFG.contact || {}, s = CFG.social || {};
    host.innerHTML =
      '<footer class="site-footer">' +
        '<div class="container">' +
          '<div class="footer-cta grid grid-cols-12 gap-6">' +
            '<p class="eyebrow eyebrow--light col-span-12 md:col-span-2">08 — Brief</p>' +
            '<p class="footer-cta-title col-span-12 md:col-span-7">Send us a brief. A planner replies within one working day with a first split and questions.</p>' +
            '<div class="col-span-12 flex flex-wrap gap-3 md:col-span-3 md:justify-end md:self-end">' +
              '<a href="/planner" class="btn btn-invert">Build a plan<i data-lucide="arrow-right" class="h-4 w-4" aria-hidden="true"></i></a>' +
              '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" target="_blank" rel="noopener" class="btn btn-outline-light"><i data-lucide="message-circle" class="h-4 w-4" aria-hidden="true"></i>WhatsApp</a>' +
            '</div>' +
          '</div>' +
          '<div class="footer-grid grid grid-cols-12 gap-x-6 gap-y-10">' +
            '<div class="col-span-12 md:col-span-4">' +
              '<img src="/assets/img/logo-dark.svg" alt="' + esc(CFG.brandName) + '" width="168" height="32" class="brand-logo" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/favicon.svg\'">' +
              '<p class="mt-4 max-w-sm text-sm text-white/70">' + esc(CFG.tagline) + ' A paid-media planning and buying team in Dhaka. Sample theme: every brand, benchmark and fee here is fictional.</p>' +
              '<div class="mt-5 flex gap-2">' + social(s.linkedin, 'linkedin', 'LinkedIn') + social(s.facebook, 'facebook', 'Facebook') + social(s.youtube, 'youtube', 'YouTube') + '</div>' +
            '</div>' +
            '<div class="col-span-6 md:col-span-2"><p class="footer-h">Plan</p><ul class="footer-list">' +
              '<li><a href="/channels">Channels</a></li><li><a href="/planner">Planner</a></li><li><a href="/reports">Sample reports</a></li><li><a href="/#models">Pricing</a></li></ul></div>' +
            '<div class="col-span-6 md:col-span-2"><p class="footer-h">Policies</p><ul class="footer-list">' +
              '<li><a href="/policy#privacy">Privacy</a></li><li><a href="/policy#terms">Terms</a></li><li><a href="/policy#forecasts">Forecasts</a></li><li><a href="/policy#billing">Billing</a></li></ul></div>' +
            '<div class="col-span-12 md:col-span-4"><p class="footer-h">Desk</p><ul class="footer-list footer-list--plain">' +
              '<li><a href="tel:' + esc(String(c.phone || '').replace(/[^\d+]/g, '')) + '">' + esc(c.phone || '') + '</a></li>' +
              '<li><a href="mailto:' + esc(c.email || '') + '">' + esc(c.email || '') + '</a></li>' +
              '<li>' + esc(c.address || '') + '</li><li class="mono-note !text-white/60">' + esc(c.hours || '') + '</li></ul></div>' +
          '</div>' +
          '<div class="footer-base">' +
            '<p>© <span data-year data-cms-skip>' + new Date().getFullYear() + '</span> ' + esc(CFG.brandName) + '. Sample data · forecasts are ranges, not promises.</p>' +
            '<button type="button" class="grid-btn" data-grid-toggle aria-pressed="false"><i data-lucide="columns-3" class="h-4 w-4" aria-hidden="true"></i><span>Grid</span></button>' +
          '</div>' +
        '</div>' +
      '</footer>' +
      '<div class="grid-overlay" aria-hidden="true"><div class="container">' + new Array(13).join('<span></span>') + '</div></div>' +
      '<a href="' + esc(waUrl(CFG.whatsappHello)) + '" class="wa-bubble" target="_blank" rel="noopener" aria-label="Chat with a planner on WhatsApp">' +
        '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg></a>';
  }
  function onScroll() {
    var h = document.querySelector('[data-header]');
    if (h) h.classList.toggle('is-scrolled', (window.scrollY || 0) > 8);
  }

  /* ---------------- public API ---------------- */
  window.Plan = {
    cfg: CFG, data: DATA, keys: KEYS, lim: LIM, STEP: STEP,
    esc: esc, read: read, write: write, remove: remove, pad: pad, num: num, dec: dec, money: money, money2: money2, compact: compact, range: range,
    ref: ref, waUrl: waUrl, photo: photo, param: param, icons: icons, reduced: reduced, debounce: debounce, clip: clip, clamp: clamp, sum: sum,
    today: today, addDays: addDays, isoDay: isoDay, parseIso: parseIso, fmtDate: fmtDate,
    list: list, channel: channel, objective: objective, region: region, industry: industry, model: model, addon: addon, color: color, swatch: swatch,
    band: band, forecast: forecast, forecastTotal: forecastTotal,
    distribute: distribute, normalize: normalize, rebalance: rebalance, presetSplit: presetSplit, presetChannels: presetChannels, presetWeight: presetWeight, amounts: amounts,
    pace: pace, months: months, quote: quote,
    donut: donut, stackBar: stackBar, lineChart: lineChart, barChart: barChart,
    store: store, addButton: addButton, syncAddButtons: syncAddButtons,
    toast: toast, copyText: copyText, openOverlay: openOverlay, closeOverlay: closeOverlay,
    tick: tick, countUp: countUp, reveal: reveal, applyTheme: applyTheme, loadedNow: loadedNow
  };

  initTheme();
  document.documentElement.classList.add('js');
  function markLoaded(img) { if (img && img.tagName === 'IMG') img.classList.add('is-loaded'); }
  document.addEventListener('load', function (e) { markLoaded(e.target); }, true);
  document.addEventListener('error', function (e) { markLoaded(e.target); }, true);
  function loadedNow(root) { (root || document).querySelectorAll('.photo img').forEach(function (img) { if (img.complete) markLoaded(img); }); }
  function boot() {
    var page = document.body.getAttribute('data-page') || 'index';
    renderHeader(page);
    renderFooter();
    syncTheme();
    applyGrid(read(KEYS.grid, false) === true);
    updateBadges();
    reveal();
    loadedNow();
    icons();
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
