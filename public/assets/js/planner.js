/* ============================================================
   PARIPLAN MEDIA — campaign planner (/planner)
   4 steps · live split (donut + stacked bar) · KPI forecast ·
   fee quote · WhatsApp hand-off · print sheet · local draft
   ============================================================ */
(function () {
  'use strict';
  var P = window.Plan;
  if (!P || document.body.getAttribute('data-page') !== 'planner') return;
  var CFG = P.cfg, LIM = P.lim, KEYS = P.keys, esc = P.esc, STEP = P.STEP;
  var $ = function (id) { return document.getElementById(id); };
  var form = $('plan-form');
  var STEPS = [{ n: 1, name: 'Brief' }, { n: 2, name: 'Budget' }, { n: 3, name: 'Mix' }, { n: 4, name: 'Send' }];
  var AGES = ['13', '18', '25', '35', '45', '55', '65'];
  var MAX_ENCODED = 1800;

  var p = P.store.get();

  /* ---------- URL prefill (?budget=&objective=&channel=) ---------- */
  (function prefill() {
    var b = Number(P.param('budget')), o = P.param('objective');
    var changed = false;
    if (b && b >= LIM.minBudget && b <= LIM.maxBudget) { p.budget = Math.round(b / LIM.budgetStep) * LIM.budgetStep; changed = true; }
    if (o && P.objective(o)) {
      if (p.objective !== o) { p.objective = o; if (!p.mixTouched) { p.channels = P.presetChannels(o); p.split = P.presetSplit(o, p.channels); } }
      changed = true;
    }
    if (changed) p = P.store.set(p, true);
  })();
  if (!p.start) p.start = P.isoDay(P.addDays(P.today(), (LIM.leadDays || 5) + 2));

  function save() { p = P.store.set(p); }
  var saveSoon = P.debounce(save, 250);

  /* ---------- static option lists ---------- */
  $('p-industry').innerHTML = '<option value="">Choose an industry</option>' + P.list('industries').map(function (i) { return '<option value="' + esc(i.id) + '">' + esc(i.name) + '</option>'; }).join('');
  $('p-objectives').innerHTML = P.list('objectives').map(function (o) {
    return '<label class="radio-card"><input type="radio" name="objective" value="' + esc(o.id) + '"><span class="rc-ico"><i data-lucide="' + esc(o.icon) + '" class="h-5 w-5" aria-hidden="true"></i></span><span class="font-semibold">' + esc(o.name) + '</span><span class="text-xs text-muted">' + esc(o.short) + (o.resultLabel ? ' · judged on ' + esc(o.resultLabel.toLowerCase()) : ' · judged on reach') + '</span></label>';
  }).join('');
  $('p-regions').innerHTML = P.list('regions').map(function (r) {
    return '<label class="filter-chip"><input type="checkbox" class="sr-only" name="regions" value="' + esc(r.id) + '"><span>' + esc(r.name) + '</span></label>';
  }).join('');
  $('p-age-min').innerHTML = AGES.slice(0, -1).map(function (a) { return '<option value="' + a + '">From ' + a + '</option>'; }).join('');
  $('p-age-max').innerHTML = AGES.slice(1).map(function (a) { return '<option value="' + a + '">To ' + (a === '65' ? '65+' : a) + '</option>'; }).join('');
  $('p-models').innerHTML = (CFG.models || []).map(function (m) {
    var fee = typeof m.flat === 'number' ? P.money(m.flat) + ' flat' : Math.round(m.rate * 100) + '% of media · min ' + P.money(m.minPerMonth) + '/month' + (m.setup ? ' + ' + P.money(m.setup) + ' setup' : '');
    return '<label class="radio-card"><input type="radio" name="model" value="' + esc(m.id) + '"><span class="font-semibold">' + esc(m.name) + '</span><span class="mono-note">' + esc(fee) + '</span><span class="text-xs text-muted">' + esc(m.summary) + '</span></label>';
  }).join('');
  $('p-addons').innerHTML = (CFG.addons || []).map(function (a) {
    return '<label class="check card px-3 py-2"><input type="checkbox" name="addons" value="' + esc(a.id) + '"><span class="flex-1">' + esc(a.name) + '<span class="mono-note block">' + esc(P.money(a.price)) + (a.per === 'month' ? ' per month' : ' one-off') + '</span></span></label>';
  }).join('');

  var budgetEl = $('p-budget'), budgetRange = $('p-budget-range'), weeksEl = $('p-weeks'), startEl = $('p-start');
  budgetEl.min = budgetRange.min = String(LIM.minBudget);
  budgetEl.max = String(LIM.maxBudget);
  budgetRange.max = String(Math.min(LIM.maxBudget, 5000000));
  budgetRange.step = String(LIM.budgetStep);
  weeksEl.min = String(LIM.minWeeks); weeksEl.max = String(LIM.maxWeeks);
  var minStart = P.addDays(P.today(), LIM.leadDays || 5);
  startEl.min = P.isoDay(minStart);
  startEl.max = P.isoDay(P.addDays(P.today(), 365));
  $('p-start-hint').textContent = 'Earliest start: ' + P.fmtDate(minStart, true) + ' (' + (LIM.leadDays || 5) + ' days to set up).';
  $('p-budget-hint').textContent = 'From ' + P.money(LIM.minBudget) + ' to ' + P.money(LIM.maxBudget) + ', in steps of ' + P.money(LIM.budgetStep) + '.';

  /* ---------- fill form from the draft ---------- */
  function setRadio(name, value) { form.querySelectorAll('input[name="' + name + '"]').forEach(function (r) { r.checked = r.value === value; }); }
  function fillForm() {
    $('p-brand').value = p.brand; $('p-industry').value = p.industry;
    setRadio('objective', p.objective); setRadio('gender', p.gender); setRadio('language', p.language);
    setRadio('pacing', p.pacing); setRadio('model', p.model);
    form.querySelectorAll('input[name="regions"]').forEach(function (c) { c.checked = p.regions.indexOf(c.value) !== -1; c.parentNode.classList.toggle('is-on', c.checked); });
    $('p-age-min').value = p.ageMin; $('p-age-max').value = p.ageMax;
    if (!$('p-age-min').value) $('p-age-min').value = '18';
    if (!$('p-age-max').value) $('p-age-max').value = '45';
    $('p-message').value = p.message;
    budgetEl.value = String(p.budget); budgetRange.value = String(Math.min(p.budget, Number(budgetRange.max)));
    startEl.value = p.start; weeksEl.value = String(p.weeks);
    form.querySelectorAll('input[name="addons"]').forEach(function (c) { c.checked = p.addons.indexOf(c.value) !== -1; });
    ['name', 'role', 'phone', 'email', 'note'].forEach(function (k) { $('p-' + k).value = p[k]; });
    $('p-time').value = p.time;
    $('p-consent').checked = p.consent;
  }

  /* ---------- steps ---------- */
  var step = 1;
  function stepValid(n) { return validate(n, false).length === 0; }
  function renderStepper() {
    $('stepper').innerHTML = STEPS.map(function (s) {
      var reachable = s.n <= step || STEPS.slice(0, s.n - 1).every(function (x) { return stepValid(x.n); });
      var done = s.n < step && stepValid(s.n);
      return '<button type="button" data-step="' + s.n + '"' + (s.n === step ? ' aria-current="step"' : '') + (done ? ' class="is-done"' : '') + (reachable ? '' : ' disabled') + '><span class="s-num">' + P.pad(s.n) + '</span><span class="s-name">' + esc(s.name) + '</span></button>';
    }).join('');
  }
  function show(n, focus) {
    step = P.clamp(n, 1, 4);
    form.querySelectorAll('[data-pane]').forEach(function (pane) { pane.hidden = Number(pane.getAttribute('data-pane')) !== step; });
    $('p-back').disabled = step === 1;
    $('p-next').hidden = step === 4;
    $('p-send').hidden = step !== 4;
    var nextName = step < 4 ? 'Next: ' + STEPS[step].name : 'Send';
    $('p-next-label').textContent = nextName;
    $('sb-next-label').textContent = step < 4 ? 'Next' : 'Send';
    if (step === 3 && !p.channels.length && p.objective) { p.channels = P.presetChannels(p.objective); p.split = P.presetSplit(p.objective, p.channels); save(); }
    if (step === 3) renderMix();
    p.step = step; saveSoon();
    hideErrors();
    renderStepper();
    update();
    if (focus) {
      var pane = form.querySelector('[data-pane="' + step + '"]');
      var h = pane && pane.querySelector('h2');
      if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      try { $('stepper').scrollIntoView({ behavior: P.reduced() ? 'auto' : 'smooth', block: 'start' }); } catch (e) { /* ignore */ }
    }
    P.icons();
  }

  /* ---------- validation ---------- */
  function phoneDigits(v) {
    var d = String(v || '').replace(/[\s\-()]/g, '');
    if (d.indexOf('+880') === 0) d = '0' + d.slice(4); else if (d.indexOf('880') === 0 && d.length === 13) d = '0' + d.slice(3);
    return d;
  }
  function validate(n, mark) {
    var errs = [];
    function err(field, msg) { errs.push({ field: field, msg: msg }); }
    if (n === 1) {
      if (String(p.brand).trim().length < 2) err('brand', 'Enter your brand or company name.');
      if (!p.industry) err('industry', 'Choose an industry.');
      if (!p.objective) err('objective', 'Choose the main objective.');
      if (!p.regions.length) err('regions', 'Choose at least one region.');
      if (Number(p.ageMin) >= Number(p.ageMax)) err('age', 'The “to” age must be higher than the “from” age.');
    }
    if (n === 2) {
      var b = Number(budgetEl.value);
      if (!budgetEl.value || isNaN(b) || b < LIM.minBudget || b > LIM.maxBudget) err('budget', 'Enter a media budget between ' + P.money(LIM.minBudget) + ' and ' + P.money(LIM.maxBudget) + '.');
      var d = P.parseIso(p.start);
      if (!d) err('start', 'Choose a start date.');
      else if (d < minStart) err('start', 'The earliest start is ' + P.fmtDate(minStart) + '.');
      else if (d > P.addDays(P.today(), 365)) err('start', 'Choose a start date within the next 12 months.');
    }
    if (n === 3) {
      if (!p.channels.length) err('mix', 'Add at least one channel to the plan.');
      else {
        var zero = p.channels.filter(function (c) { return !p.split[c]; });
        if (zero.length) err('mix', 'Give ' + zero.map(function (c) { return P.channel(c).name; }).join(', ') + ' a share, or remove ' + (zero.length > 1 ? 'them' : 'it') + '.');
        if (P.sum(p.channels.map(function (c) { return p.split[c] || 0; })) !== 100) err('mix', 'Shares must add up to 100%.');
      }
    }
    if (n === 4) {
      if (String(p.name).trim().length < 2) err('name', 'Enter your name.');
      if (!/^01[3-9]\d{8}$/.test(phoneDigits(p.phone))) err('phone', 'Enter a Bangladeshi mobile number like 01712345678.');
      if (p.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email)) err('email', 'Check the email address, or leave it blank.');
      if (!p.consent) err('consent', 'Please confirm you understand this is a request, not a booking.');
    }
    if (mark) showErrors(errs);
    return errs;
  }
  var FIELD_FOCUS = { brand: 'p-brand', industry: 'p-industry', objective: 'p-objectives', regions: 'p-regions', age: 'p-age-min', budget: 'p-budget', start: 'p-start', mix: 'p-toggles', name: 'p-name', phone: 'p-phone', email: 'p-email', consent: 'p-consent' };
  function hideErrors() {
    $('err-box').hidden = true;
    form.querySelectorAll('.err').forEach(function (e) { e.hidden = true; e.textContent = ''; });
    form.querySelectorAll('[aria-invalid="true"]').forEach(function (e) { e.setAttribute('aria-invalid', 'false'); });
  }
  function showErrors(errs) {
    hideErrors();
    if (!errs.length) return;
    errs.forEach(function (e) {
      var el = $('e-' + e.field);
      if (el && el.hidden) { el.textContent = e.msg; el.hidden = false; }
      var input = $(FIELD_FOCUS[e.field]);
      if (input && /INPUT|SELECT|TEXTAREA/.test(input.tagName)) { input.setAttribute('aria-invalid', 'true'); if (el) input.setAttribute('aria-describedby', el.id); }
    });
    var box = $('err-box');
    box.innerHTML = '<p class="font-semibold">Please fix ' + (errs.length === 1 ? 'this' : 'these ' + errs.length + ' things') + ' to continue:</p><ul>' +
      errs.map(function (e) { return '<li><a href="#' + esc(FIELD_FOCUS[e.field]) + '" data-focus="' + esc(FIELD_FOCUS[e.field]) + '">' + esc(e.msg) + '</a></li>'; }).join('') + '</ul>';
    box.hidden = false;
    try { box.scrollIntoView({ behavior: P.reduced() ? 'auto' : 'smooth', block: 'center' }); } catch (e) { /* ignore */ }
    box.focus({ preventScroll: true });
  }
  $('err-box').addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-focus]');
    if (!a) return;
    e.preventDefault();
    var el = $(a.getAttribute('data-focus'));
    if (el) { var f = /INPUT|SELECT|TEXTAREA/.test(el.tagName) ? el : el.querySelector('input, button'); if (f) f.focus(); }
  });
  function next() {
    if (step < 4) {
      if (validate(step, true).length) return;
      show(step + 1, true);
    } else submit();
  }
  $('p-next').addEventListener('click', next);
  $('sb-next').addEventListener('click', next);
  $('p-back').addEventListener('click', function () { show(step - 1, true); });
  $('stepper').addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-step]');
    if (b && !b.disabled) show(Number(b.getAttribute('data-step')), true);
  });

  /* ---------- inputs → draft ---------- */
  function onField(t) {
    var name = t.name;
    if (t === budgetRange) { budgetEl.value = budgetRange.value; p.budget = Number(budgetRange.value); }
    else if (t === budgetEl) { var b = Math.round(Number(budgetEl.value) || 0); if (b >= LIM.minBudget && b <= LIM.maxBudget) { p.budget = b; budgetRange.value = String(Math.min(b, Number(budgetRange.max))); } }
    else if (t === weeksEl) p.weeks = Number(weeksEl.value);
    else if (name === 'regions') {
      p.regions = Array.prototype.slice.call(form.querySelectorAll('input[name="regions"]:checked')).map(function (c) { return c.value; });
      if (t.value === 'nationwide' && t.checked) { p.regions = ['nationwide']; }
      else if (t.checked && p.regions.indexOf('nationwide') !== -1) p.regions = p.regions.filter(function (r) { return r !== 'nationwide'; });
      form.querySelectorAll('input[name="regions"]').forEach(function (c) { c.checked = p.regions.indexOf(c.value) !== -1; c.parentNode.classList.toggle('is-on', c.checked); });
    }
    else if (name === 'addons') p.addons = Array.prototype.slice.call(form.querySelectorAll('input[name="addons"]:checked')).map(function (c) { return c.value; });
    else if (name === 'consent') p.consent = t.checked;
    else if (name === 'objective') {
      p.objective = t.value;
      if (!p.mixTouched || !p.channels.length) { p.channels = P.presetChannels(p.objective); p.locks = []; p.split = P.presetSplit(p.objective, p.channels); }
    }
    else if (['gender', 'language', 'pacing', 'model'].indexOf(name) !== -1) p[name] = t.value;
    else if (name === 'ageMin' || name === 'ageMax') p[name] = t.value;
    else if (['brand', 'industry', 'message', 'name', 'role', 'phone', 'email', 'time', 'note'].indexOf(name) !== -1) p[name] = t.value;
    else if (t === startEl) p.start = startEl.value;
    else return false;
    if (t.getAttribute('aria-invalid') === 'true') { t.setAttribute('aria-invalid', 'false'); var er = t.getAttribute('aria-describedby'); if (er && $(er)) $(er).hidden = true; }
    return true;
  }
  form.addEventListener('input', function (e) { if (onField(e.target)) { saveSoon(); update(); } });
  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t === budgetEl) {
      var b = Math.round(Number(budgetEl.value) || 0);
      if (b) { p.budget = P.clamp(Math.round(b / LIM.budgetStep) * LIM.budgetStep, LIM.minBudget, LIM.maxBudget); budgetEl.value = String(p.budget); budgetRange.value = String(Math.min(p.budget, Number(budgetRange.max))); }
      save(); update(); return;
    }
    if (t.tagName === 'SELECT' || t.type === 'radio' || t.type === 'checkbox' || t.type === 'date') { if (onField(t)) { save(); update(); } }
  });

  /* ---------- channel mix ---------- */
  function rowAmounts() { return P.amounts(p.budget, p.split, p.channels); }
  function renderToggles() {
    $('p-toggles').innerHTML = P.list('channels').map(function (c) {
      var on = p.channels.indexOf(c.id) !== -1;
      return '<button type="button" class="chan-toggle" data-toggle-channel="' + esc(c.id) + '" aria-pressed="' + on + '">' + P.swatch(c.id) + esc(c.short) + '</button>';
    }).join('');
  }
  function renderMix() {
    renderToggles();
    $('p-mix-empty').hidden = p.channels.length > 0;
    $('p-mix').innerHTML = p.channels.map(function (id) {
      var c = P.channel(id), locked = p.locks.indexOf(id) !== -1;
      return '<div class="mix-row" data-row="' + esc(id) + '">' +
        '<div class="mix-name">' + P.swatch(id) + '<label for="sl-' + esc(id) + '">' + esc(c.name) + '</label></div>' +
        '<div class="mix-ctrl"><input class="range" type="range" id="sl-' + esc(id) + '" min="0" max="100" step="' + STEP + '" data-split="' + esc(id) + '"' + (locked ? ' disabled' : '') + '>' +
          '<input class="input" type="number" inputmode="numeric" min="0" max="100" step="' + STEP + '" data-split-num="' + esc(id) + '" aria-label="' + esc(c.name) + ' share in percent"' + (locked ? ' disabled' : '') + '></div>' +
        '<div class="flex items-center justify-end gap-2"><span class="mix-amt" data-amt="' + esc(id) + '"></span>' +
          '<button type="button" class="lock-btn" data-lock="' + esc(id) + '" aria-pressed="' + locked + '" aria-label="' + (locked ? 'Unlock ' : 'Lock ') + esc(c.name) + '"><i data-lucide="' + (locked ? 'lock' : 'lock-open') + '" class="h-4 w-4" aria-hidden="true"></i></button>' +
          '<button type="button" class="lock-btn" data-remove-channel="' + esc(id) + '" aria-label="Remove ' + esc(c.name) + '"><i data-lucide="x" class="h-4 w-4" aria-hidden="true"></i></button></div>' +
        '<p class="mono-note sm:col-span-3" data-warn="' + esc(id) + '"></p>' +
      '</div>';
    }).join('');
    updateMix();
    P.icons();
  }
  function updateMix() {
    var amt = rowAmounts();
    p.channels.forEach(function (id) {
      var c = P.channel(id), v = p.split[id] || 0;
      var sl = form.querySelector('[data-split="' + id + '"]'), nm = form.querySelector('[data-split-num="' + id + '"]');
      if (sl) {
        if (Number(sl.value) !== v) sl.value = String(v);
        sl.style.setProperty('--fill', v + '%');
        sl.style.setProperty('--rc', P.color(id));
        sl.setAttribute('aria-valuetext', c.name + ', ' + v + ' percent, ' + P.money(amt[id]));
      }
      if (nm && document.activeElement !== nm) nm.value = String(v);
      var a = form.querySelector('[data-amt="' + id + '"]');
      if (a) P.tick(a, P.money(amt[id]));
      var w = form.querySelector('[data-warn="' + id + '"]');
      if (w) {
        var low = v > 0 && amt[id] < c.minBudget;
        w.innerHTML = low ? '<span class="chip chip-warn"><i data-lucide="alert-triangle" class="h-3.5 w-3.5" aria-hidden="true"></i>Below this channel’s minimum of ' + esc(P.money(c.minBudget)) + '</span>' : (v === 0 ? '<span class="chip chip-warn">0% — give it a share or remove it</span>' : '');
        w.hidden = !low && v !== 0;
      }
      var row = form.querySelector('[data-row="' + id + '"]');
      if (row) row.classList.toggle('is-off', v === 0);
    });
    var total = P.sum(p.channels.map(function (id) { return p.split[id] || 0; }));
    var st = $('p-split-total');
    st.textContent = p.channels.length ? total + '%' : '0%';
    st.classList.toggle('is-bad', p.channels.length > 0 && total !== 100);
    renderForecastTable(amt);
    P.icons();
  }
  function setShare(id, value) {
    p.split = P.rebalance(p.split, p.channels, id, value, p.locks);
    p.mixTouched = true;
    saveSoon();
    updateMix();
    updateSummary();
  }
  form.addEventListener('input', function (e) {
    var t = e.target;
    if (t.hasAttribute && t.hasAttribute('data-split')) setShare(t.getAttribute('data-split'), Number(t.value));
  });
  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.hasAttribute && t.hasAttribute('data-split-num')) {
      setShare(t.getAttribute('data-split-num'), Math.round((Number(t.value) || 0) / STEP) * STEP);
      t.value = String(p.split[t.getAttribute('data-split-num')] || 0);
    }
  });
  form.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    var tg = t.closest('[data-toggle-channel]');
    if (tg) {
      e.preventDefault();
      var id = tg.getAttribute('data-toggle-channel');
      var on = P.store.toggle(id);
      p = P.store.get(); p.mixTouched = true; save();
      renderMix(); updateSummary();
      var again = form.querySelector('[data-toggle-channel="' + id + '"]'); if (again) again.focus();
      P.toast(P.channel(id).name + (on ? ' added' : ' removed'), on ? 'success' : 'info');
      return;
    }
    var rm = t.closest('[data-remove-channel]');
    if (rm) { e.preventDefault(); var rid = rm.getAttribute('data-remove-channel'); P.store.removeChannel(rid); p = P.store.get(); p.mixTouched = true; save(); renderMix(); updateSummary(); $('p-toggles').querySelector('[data-toggle-channel="' + rid + '"]').focus(); return; }
    var lk = t.closest('[data-lock]');
    if (lk) {
      e.preventDefault();
      var lid = lk.getAttribute('data-lock');
      if (p.locks.indexOf(lid) === -1) {
        if (p.locks.length >= p.channels.length - 1) { P.toast('Keep at least one channel unlocked so the split can balance', 'error'); return; }
        p.locks.push(lid);
      } else p.locks = p.locks.filter(function (x) { return x !== lid; });
      save(); renderMix();
      var lagain = form.querySelector('[data-lock="' + lid + '"]'); if (lagain) lagain.focus();
    }
  });
  $('p-preset').addEventListener('click', function () {
    var o = p.objective || 'traffic';
    p.channels = P.presetChannels(o); p.locks = []; p.split = P.presetSplit(o, p.channels); p.mixTouched = false;
    save(); renderMix(); updateSummary();
    P.toast('Mix reset to the ' + P.objective(o).name.toLowerCase() + ' preset', 'info');
  });

  function forecastNow() {
    var amt = rowAmounts();
    return P.forecastTotal(p.channels.map(function (id) { return { id: id, budget: amt[id] }; }), p.objective);
  }
  function renderForecastTable(amt) {
    var o = P.objective(p.objective);
    var resLabel = o && o.resultLabel ? o.resultLabel : 'Results';
    var f = P.forecastTotal(p.channels.map(function (id) { return { id: id, budget: amt[id] }; }), p.objective);
    var head = '<caption class="sr-only">Forecast by channel</caption><thead><tr><th scope="col">Channel</th><th scope="col">Share</th><th scope="col">Budget</th><th scope="col">Impressions</th><th scope="col">Reach</th><th scope="col">Clicks</th><th scope="col">' + esc(resLabel) + '</th><th scope="col">CPC</th></tr></thead>';
    var body = f.rows.map(function (r) {
      var c = P.channel(r.id);
      return '<tr><td><span class="row-name">' + P.swatch(r.id) + esc(c.name) + '</span></td><td class="num">' + (p.split[r.id] || 0) + '%</td><td class="num">' + esc(P.money(r.budget)) + '</td><td class="num">' + esc(P.range(r.impressions)) + '</td><td class="num">' + esc(P.range(r.reach)) + '</td><td class="num">' + esc(r.clicks ? P.range(r.clicks) : '—') + '</td><td class="num">' + esc(r.results ? P.range(r.results) : '—') + '</td><td class="num">' + esc(r.cpc ? P.range(r.cpc, P.money2) : '—') + '</td></tr>';
    }).join('');
    var foot = p.channels.length ? '<tfoot><tr><td>Total · blended</td><td class="num">' + P.sum(p.channels.map(function (id) { return p.split[id] || 0; })) + '%</td><td class="num">' + esc(P.money(f.budget)) + '</td><td class="num">' + esc(P.range(f.impressions)) + '</td><td class="num">' + esc(P.range(f.reach)) + '</td><td class="num">' + esc(f.clicks ? P.range(f.clicks) : '—') + '</td><td class="num">' + esc(f.results ? P.range(f.results) : '—') + '</td><td class="num">' + esc(f.cpc ? P.range(f.cpc, P.money2) : '—') + '</td></tr></tfoot>' : '';
    $('p-forecast').innerHTML = head + '<tbody>' + (body || '<tr><td colspan="8">Add channels to see a forecast.</td></tr>') + '</tbody>' + foot;
  }

  /* ---------- live summary ---------- */
  function updatePace() {
    var weeks = P.pace(p.budget, p.weeks, p.pacing);
    $('p-pace-chart').innerHTML = P.barChart(weeks.map(function (v) { return { value: v, color: 'var(--primary)' }; }), { width: 600, height: 120, label: 'Weekly media spend over ' + p.weeks + ' weeks' }) +
      '<div class="mt-2 flex justify-between mono-note"><span>W1</span><span>W' + p.weeks + '</span></div>';
    var peak = Math.max.apply(null, weeks);
    $('p-pace-note').textContent = 'Peak week ' + P.money(peak) + ' · average ' + P.money(p.budget / p.weeks);
    $('p-weeks-out').textContent = p.weeks + ' weeks';
    weeksEl.style.setProperty('--fill', ((p.weeks - LIM.minWeeks) / (LIM.maxWeeks - LIM.minWeeks) * 100) + '%');
    weeksEl.setAttribute('aria-valuetext', p.weeks + ' weeks');
    budgetRange.style.setProperty('--fill', ((Math.min(p.budget, Number(budgetRange.max)) - LIM.minBudget) / (Number(budgetRange.max) - LIM.minBudget) * 100) + '%');
    budgetRange.setAttribute('aria-valuetext', P.money(p.budget));
    var d = P.parseIso(p.start);
    $('p-end').textContent = d ? 'Runs ' + P.fmtDate(d) + ' to ' + P.fmtDate(P.addDays(d, p.weeks * 7 - 1)) + ' · billed as ' + P.months(p.weeks) + ' month' + (P.months(p.weeks) > 1 ? 's' : '') : '';
  }
  function ledger(rows) {
    return rows.map(function (r) { return '<div class="ledger-row' + (r[2] ? ' ledger-row--total' : '') + '"><span class="lbl">' + esc(r[0]) + '</span><span class="dots" aria-hidden="true"></span><span class="val">' + esc(r[1]) + '</span></div>'; }).join('');
  }
  function quoteRows(q) {
    var rows = [['Media budget (at cost)', P.money(q.media)], [q.model.name + ' fee' + (q.minApplied ? ' (monthly minimum)' : ''), P.money(q.fee)]];
    if (q.setup) rows.push(['Setup', P.money(q.setup)]);
    q.addons.forEach(function (a) { rows.push([a.name + (a.per === 'month' ? ' × ' + a.months + ' mo' : ''), P.money(a.amount)]); });
    rows.push(['VAT ' + Math.round((CFG.vatRate || 0) * 100) + '% on fees & add-ons', P.money(q.vat)]);
    rows.push(['Estimated total', P.money(q.total), true]);
    return rows;
  }
  function updateSummary() {
    var segs = p.channels.map(function (id) { return { id: id, value: p.split[id] || 0 }; });
    P.donut($('s-donut'), segs, p.budget < 1e7 ? P.money(p.budget) : CFG.currency + P.compact(p.budget), p.channels.length + ' channel' + (p.channels.length === 1 ? '' : 's'));
    P.stackBar($('s-stack'), segs);
    var amt = rowAmounts();
    $('s-legend').innerHTML = p.channels.length ? p.channels.slice().sort(function (a, b) { return (p.split[b] || 0) - (p.split[a] || 0); }).map(function (id) {
      return '<li>' + P.swatch(id) + '<span class="l-name">' + esc(P.channel(id).name) + '</span><span class="l-val">' + (p.split[id] || 0) + '% · ' + esc(P.money(amt[id])) + '</span></li>';
    }).join('') : '<li class="text-muted">No channels yet — choose an objective or add channels in step 03.</li>';
    var q = P.quote(p);
    $('s-quote').innerHTML = ledger(quoteRows(q));
    var f = forecastNow(), o = P.objective(p.objective);
    var items = [['Impressions', P.range(f.impressions)], ['Reach', P.range(f.reach)], ['Clicks', f.clicks ? P.range(f.clicks) : '—'], [o && o.resultLabel ? o.resultLabel : 'Blended CPM', o && o.resultLabel ? (f.results ? P.range(f.results) : '—') : (f.cpm ? P.range(f.cpm, P.money) : '—')]];
    $('s-forecast').innerHTML = items.map(function (i) { return '<div><dt class="kpi-label">' + esc(i[0]) + '</dt><dd class="m-0 font-display text-lg font-extrabold tnum">' + esc(i[1]) + '</dd></div>'; }).join('');
    $('sb-budget').textContent = P.money(p.budget);
    var tot = P.sum(p.channels.map(function (id) { return p.split[id] || 0; }));
    $('sb-split').textContent = p.channels.length + ' channels · split ' + tot + '% · total ' + P.money(q.total);
  }
  function update() {
    $('p-message-count').textContent = String(p.message || '').length + '/' + (LIM.maxMessage || 90);
    $('p-note-count').textContent = String(p.note || '').length + '/' + (LIM.maxNote || 400);
    updatePace();
    if (step === 3) updateMix();
    updateSummary();
  }

  /* ---------- message ---------- */
  function line(label, value) { return value ? label + value : ''; }
  function buildMessage(ref, noteMax, msgMax, maxCh, compactAddons, tight) {
    var ind = P.industry(p.industry), o = P.objective(p.objective), m = P.model(p.model);
    var q = P.quote(p), amt = rowAmounts(), f = forecastNow();
    var regionNames = p.regions.map(function (r) { var x = P.region(r); return x ? x.name : r; });
    var regions = tight && regionNames.length > 3 ? regionNames.slice(0, 2).join(', ') + ' +' + (regionNames.length - 2) + ' more' : regionNames.join(', ');
    var age = p.ageMin + '–' + (p.ageMax === '65' ? '65+' : p.ageMax);
    var gender = { all: 'All', women: 'Women', men: 'Men' }[p.gender];
    var lang = { bangla: 'Bangla', english: 'English', both: 'Bangla + English' }[p.language];
    var pacing = { even: 'Even', front: 'Front-loaded', pulsed: 'Pulsed' }[p.pacing];
    var chans = p.channels.slice().sort(function (a, b) { return (p.split[b] || 0) - (p.split[a] || 0); });
    var shown = chans.slice(0, maxCh);
    var L = [];
    L.push('📊 MEDIA PLAN REQUEST — Ref: ' + ref);
    L.push('🏢 Brand: ' + P.clip(p.brand, tight ? 32 : 60) + (ind ? ' · Industry: ' + ind.name : ''));
    var who = '👤 ' + P.clip(p.name, tight ? 32 : 60) + (p.role ? ' (' + P.clip(p.role, tight ? 20 : 40) + ')' : '') + ' · 📞 ' + phoneDigits(p.phone) + (p.email ? ' · ✉️ ' + p.email : '');
    L.push(who);
    L.push('🎯 Objective: ' + (o ? o.name : '—') + ' · 📍 Regions: ' + regions + ' · 👥 Age ' + age + (tight && p.gender === 'all' ? '' : ' · Gender: ' + gender) + ' · Language: ' + lang);
    if (p.message && msgMax > 0) L.push('💬 Key message: ' + P.clip(p.message, msgMax));
    L.push('🗓️ Start: ' + P.fmtDate(p.start, true) + ' · ' + p.weeks + ' weeks · Pacing: ' + pacing);
    L.push('💰 Media budget: ' + P.money(p.budget));
    L.push('📐 Channel split:');
    shown.forEach(function (id, i) { L.push((i + 1) + '. ' + P.channel(id).short + ' — ' + (p.split[id] || 0) + '% · ' + P.money(amt[id])); });
    if (chans.length > shown.length) L.push('… and ' + (chans.length - shown.length) + ' more channel' + (chans.length - shown.length > 1 ? 's' : ''));
    var fparts = ['Impressions ' + P.range(f.impressions)];
    if (f.clicks) fparts.push('Clicks ' + P.range(f.clicks));
    if (f.results && o && o.resultLabel) fparts.push(o.resultLabel + ' ' + P.range(f.results));
    if (!f.clicks) fparts.push('Reach ' + P.range(f.reach));
    L.push('📈 Forecast (sample benchmarks): ' + fparts.join(' · '));
    var fee = '🧾 Model: ' + (m ? m.name : '') + ' · Fee ' + P.money(q.fee) + (q.setup ? ' + setup ' + P.money(q.setup) : '');
    if (q.addons.length) fee += ' · Add-ons: ' + (compactAddons ? q.addons.length + ' selected' : q.addons.map(function (a) { return a.name; }).join(', ')) + ' (' + P.money(q.addonTotal) + ')';
    L.push(fee);
    L.push('VAT on fees ' + P.money(q.vat) + ' · Estimated total ' + P.money(q.total));
    if (p.time && !tight) L.push('🕘 Best time to call: ' + p.time);
    else if (p.time) L.push('🕘 Call: ' + p.time.split(' (')[0]);
    if (p.note && noteMax > 0) L.push('📝 Note: ' + P.clip(p.note, noteMax));
    else if (p.note) L.push('📝 Note: I will send it in the next message.');
    L.push('Please review this plan and send a proposal.');
    return L.filter(Boolean).join('\n');
  }
  function message(ref) {
    // Shorten in order: long note → channels past 8 → rest of the note → key message → add-on names → tight header lines → channels past 5 → note.
    var noteMax = LIM.maxNote || 400, msgMax = LIM.maxMessage || 90, maxCh = 12, compact = false, tight = false;
    var text = buildMessage(ref, noteMax, msgMax, maxCh, compact, tight), guard = 0;
    while (encodeURIComponent(text).length > MAX_ENCODED && guard++ < 80) {
      if (noteMax > 160) noteMax -= 40;
      else if (maxCh > 8) maxCh -= 1;
      else if (noteMax > 60) noteMax -= 30;
      else if (msgMax > 30) msgMax -= 20;
      else if (!compact) compact = true;
      else if (!tight) tight = true;
      else if (maxCh > 5) maxCh -= 1;
      else if (noteMax > 0) noteMax = noteMax > 20 ? noteMax - 20 : 0;
      else if (msgMax > 0) msgMax = 0;
      else break;
      text = buildMessage(ref, noteMax, msgMax, maxCh, compact, tight);
    }
    return text;
  }

  /* ---------- print sheet ---------- */
  function printSheet(ref) {
    var q = P.quote(p), amt = rowAmounts(), f = forecastNow(), o = P.objective(p.objective);
    $('print-sheet').innerHTML = '<h1 class="h-section">Media plan · ' + esc(p.brand || 'Draft') + '</h1>' +
      '<p class="mono-note mt-2">' + esc(CFG.brandName) + (ref ? ' · Ref ' + esc(ref) : ' · Draft') + ' · ' + esc(P.fmtDate(P.today())) + ' · Sample rates and benchmarks</p>' +
      '<table class="dtable mt-6"><tbody>' +
        [['Objective', o ? o.name : '—'], ['Regions', p.regions.map(function (r) { var x = P.region(r); return x ? x.name : r; }).join(', ')], ['Flight', P.fmtDate(p.start) + ' · ' + p.weeks + ' weeks · ' + p.pacing], ['Media budget', P.money(p.budget)]]
          .map(function (r) { return '<tr><th scope="row" class="text-left">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') +
      '</tbody></table>' +
      '<table class="dtable mt-6"><thead><tr><th>Channel</th><th>Share</th><th>Budget</th><th>Impressions</th><th>Clicks</th><th>' + esc(o && o.resultLabel ? o.resultLabel : 'Results') + '</th></tr></thead><tbody>' +
        f.rows.map(function (r) { return '<tr><td>' + esc(P.channel(r.id).name) + '</td><td>' + (p.split[r.id] || 0) + '%</td><td>' + esc(P.money(amt[r.id])) + '</td><td>' + esc(P.range(r.impressions)) + '</td><td>' + esc(r.clicks ? P.range(r.clicks) : '—') + '</td><td>' + esc(r.results ? P.range(r.results) : '—') + '</td></tr>'; }).join('') +
      '</tbody></table>' +
      '<div class="ledger mt-6">' + ledger(quoteRows(q)) + '</div>' +
      '<p class="mono-note mt-6">Forecasts are ranges from sample benchmarks, not promises. This is a request for a proposal; nothing is booked or charged.</p>';
  }

  /* ---------- submit ---------- */
  var lastText = '';
  function submit() {
    for (var n = 1; n <= 4; n++) {
      var errs = validate(n, false);
      if (errs.length) { if (n !== step) show(n, false); validate(n, true); return; }
    }
    var ref = P.ref();
    lastText = message(ref);
    var url = P.waUrl(lastText);
    var sent = P.read(KEYS.sent, []);
    sent = (Array.isArray(sent) ? sent : []).filter(function (s) { return s && typeof s.ref === 'string'; });
    sent.unshift({ ref: ref, at: new Date().toISOString(), brand: P.clip(p.brand, 60), total: P.quote(p).total });
    P.write(KEYS.sent, sent.slice(0, LIM.sentMax || 10));
    window.open(url, '_blank', 'noopener');
    $('ok-ref').textContent = ref;
    $('ok-msg').textContent = lastText;
    $('ok-open').setAttribute('href', url);
    $('ok-recent').innerHTML = '<p class="eyebrow">Recent requests on this device</p><ul class="mt-3 grid gap-2 text-sm">' + sent.slice(0, LIM.sentMax || 10).map(function (s) {
      return '<li class="flex flex-wrap justify-between gap-2 border-b border-line pb-2"><span class="font-mono">' + esc(s.ref) + '</span><span class="text-muted">' + esc(s.brand) + ' · ' + esc(P.money(s.total)) + '</span></li>';
    }).join('') + '</ul>';
    printSheet(ref);
    $('plan-wrap').hidden = true;
    $('p-sticky').hidden = true;
    document.body.classList.remove('has-sticky');
    document.querySelector('#main > section').hidden = true;
    $('p-success').hidden = false;
    $('p-success').focus();
    try { window.scrollTo(0, 0); } catch (e) { /* ignore */ }
    P.icons();
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); submit(); });
  $('ok-copy').addEventListener('click', function () { P.copyText(lastText, 'Message copied'); });
  $('ok-print').addEventListener('click', function () { try { window.print(); } catch (e) { /* ignore */ } });
  $('ok-edit').addEventListener('click', function () {
    $('p-success').hidden = true; $('plan-wrap').hidden = false; $('p-sticky').hidden = false;
    document.querySelector('#main > section').hidden = false;
    document.body.classList.add('has-sticky', 'sticky-mobile-only');
    show(4, true);
  });
  window.addEventListener('beforeprint', function () { if ($('p-success').hidden) printSheet(''); });

  /* ---------- new plan ---------- */
  $('p-new').addEventListener('click', function (e) { P.openOverlay('confirm-new', e.currentTarget); });
  $('confirm-yes').addEventListener('click', function () {
    P.store.clear();
    p = P.store.get();
    p.start = P.isoDay(P.addDays(P.today(), (LIM.leadDays || 5) + 2));
    P.closeOverlay('confirm-new');
    fillForm(); show(1, true);
    P.toast('New plan started', 'info');
  });

  /* ---------- boot ---------- */
  document.body.classList.add('has-sticky', 'sticky-mobile-only');
  fillForm();
  var firstInvalid = 1;
  while (firstInvalid < (p.step || 1) && stepValid(firstInvalid)) firstInvalid++;
  show(Math.min(p.step || 1, firstInvalid), false);
  P.store.onChange(function () { /* header badge is handled by Plan */ });

  window.PlannerDebug = { plan: function () { return JSON.parse(JSON.stringify(p)); }, message: function (over) { if (over) p = P.store.validate(over); return message('AD-TEST'); }, show: show, step: function () { return step; } };
})();
