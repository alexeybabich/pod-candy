/* Pod Candy Home: prevent iOS reload restoration racing early finger scrolling (#68). */
(function () {
  'use strict';
  // iPhone/iPad browsers only: don't alter desktop or Android navigation.
  var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!ios || !('scrollRestoration' in history)) return;
  var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  var reload = nav ? nav.type === 'reload' : performance.navigation && performance.navigation.type === 1;
  if (!reload || history.scrollRestoration !== 'auto') return;
  history.scrollRestoration = 'manual';
  // The iOS restoration jump occurs just after pageshow. Return native history
  // behavior once the reload has settled, including if the visitor leaves early.
  var timer;
  function restore() {
    clearTimeout(timer);
    if (history.scrollRestoration === 'manual') history.scrollRestoration = 'auto';
    window.removeEventListener('pageshow', settled);
    window.removeEventListener('pagehide', restore);
  }
  function settled() { timer = setTimeout(restore, 2500); }
  window.addEventListener('pageshow', settled, {once:true});
  window.addEventListener('pagehide', restore, {once:true});
})();
