/* ============================================================
   PARIPLAN MEDIA — policy page: table of contents scroll-sync
   ============================================================ */
(function () {
  'use strict';
  var P = window.Plan;
  if (!P || document.body.getAttribute('data-page') !== 'policy') return;
  var links = Array.prototype.slice.call(document.querySelectorAll('#toc a'));
  function setActive(id) {
    links.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  var hash = (window.location.hash || '').replace('#', '');
  setActive(document.getElementById(hash) ? hash : 'privacy');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-20% 0px -65% 0px', threshold: 0 });
    document.querySelectorAll('.policy-sec h2[id]').forEach(function (h) { io.observe(h); });
  }
  links.forEach(function (a) { a.addEventListener('click', function () { setActive(a.getAttribute('href').slice(1)); }); });
  window.addEventListener('hashchange', function () { var h = window.location.hash.slice(1); if (document.getElementById(h)) setActive(h); });
})();
