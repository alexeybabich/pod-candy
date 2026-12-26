/*
 * Pod Candy — page script loader
 *
 * Linked once per page in Webflow (Page Settings → Before </body>):
 *   <script src="https://pod-candy.webflow.io/code/js/loader.js" data-pc-entry="express"></script>
 *
 * data-pc-entry names one script, or several separated by commas that load in
 * order, e.g. "catalog,custom".
 *
 * Normally loads /code/js/<entry>.js from Webflow Cloud.
 * In dev mode it loads the same files from a local server instead, so you can
 * edit code and refresh the published site without committing.
 *
 *   ?pc-dev=1  turn dev mode on (remembered in this browser)
 *   ?pc-dev=0  turn it off
 *
 * Local server: `npm run dev` in the repo (serves the repo root on port 5173).
 */
(function () {
  var PROD = 'https://pod-candy.webflow.io/code';
  var DEV = 'http://localhost:5173';
  var KEY = 'pc-dev';

  var root = document.documentElement;
  var current = document.currentScript;
  var entries = (current && current.getAttribute('data-pc-entry') || '')
    .split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  // Order scripts require the prepaint guard. Non-order pages (e.g. Home) are independent.
  var orderEntry = entries.some(function (name) { return ['express','look','custom','checkout','confirmation'].indexOf(name) !== -1; });
  var guarded = orderEntry || root.hasAttribute('data-pc-flow');
  var flowTimer;
  var FLOW_TIMEOUT = 60000;
  function flowActions() {
    return Array.prototype.slice.call(document.querySelectorAll('[data-pc-flow-action]'));
  }
  function disableActions() {
    flowActions().forEach(function (a) {
      a.removeAttribute('href');
      a.setAttribute('aria-disabled', 'true');
      a.setAttribute('tabindex', '-1');
    });
  }
  function fail(reason) {
    clearTimeout(flowTimer);
    disableActions();
    root.setAttribute('data-pc-flow', 'error');
    root.classList.remove('pc-wait', 'pc-loading', 'pc-ready');
    console.warn('[pod-candy] order flow unavailable: ' + reason);
    return false;
  }
  function lock() {
    if (root.getAttribute('data-pc-flow') === 'error') return false;
    clearTimeout(flowTimer);
    root.setAttribute('data-pc-flow', 'loading');
    disableActions();
    flowTimer = setTimeout(function () { fail('initialization timed out'); }, FLOW_TIMEOUT);
    return true;
  }
  function ready(expectedActions) {
    if (root.getAttribute('data-pc-flow') === 'error') { disableActions(); return false; }
    if (root.getAttribute('data-pc-flow') !== 'loading') return false;
    var actions = flowActions();
    if (!Number.isInteger(expectedActions) || actions.length !== expectedActions) {
      return fail('unexpected number of order actions');
    }
    // The page must validate its CMS data and set each destination before
    // calling ready(). Reject empty, placeholder and cross-origin links too.
    var valid = actions.every(function (a) {
      var href = a.getAttribute('href');
      if (a.tagName !== 'A' || !href || href.trim().charAt(0) === '#') return false;
      try {
        var url = new URL(href, location.origin);
        return url.origin === location.origin && /^https?:$/.test(url.protocol);
      } catch (e) { return false; }
    });
    if (!valid) return fail('missing or invalid order action');
    clearTimeout(flowTimer);
    actions.forEach(function (a) {
      a.removeAttribute('aria-disabled');
      a.removeAttribute('tabindex');
    });
    root.setAttribute('data-pc-flow', 'ready');
    root.classList.remove('pc-wait', 'pc-loading');
    return true;
  }
  if (orderEntry && !root.hasAttribute('data-pc-flow')) {
    // Reject stale markup rather than running a permissive order script.
    ['order','customize','deposit','point-link','pay','item-link','crumb'].forEach(function (name) {
      var a = document.querySelector('[data-pc="' + name + '"]');
      if (a) {
        a.removeAttribute('href');
        a.setAttribute('aria-disabled', 'true');
        a.setAttribute('tabindex', '-1');
      }
    });
    fail('missing page-head order guard');
    return;
  }
  if (guarded) {
    window.PodCandy = window.PodCandy || {};
    window.PodCandy.flow = { lock: lock, ready: ready, fail: fail };
    // The markup itself must be safe even before this loader executes.
    document.addEventListener('click', function (event) {
      var action = event.target.closest && event.target.closest('[data-pc-flow-action]');
      if (action && root.getAttribute('data-pc-flow') !== 'ready') {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
    if (!lock()) return;
  }

  if (!entries.length) {
    if (guarded) fail('missing data-pc-entry');
    else console.warn('[pod-candy] loader: missing data-pc-entry');
    return;
  }

  var flag = new URLSearchParams(location.search).get(KEY);
  var dev = false;
  try {
    if (flag === '1') localStorage.setItem(KEY, '1');
    if (flag === '0') localStorage.removeItem(KEY);
    dev = localStorage.getItem(KEY) === '1';
  } catch (e) {
    dev = flag === '1';
  }

  // Order flows fail closed. Non-order pages retain their independent loading behavior.
  function giveUp(name) {
    if (guarded) return fail('could not load ' + name + '.js');
    root.classList.remove('pc-wait', 'pc-from', 'pc-loading');
    root.classList.add('pc-ready');
    console.warn('[pod-candy] could not load ' + name + '.js');
  }

  function load(base, bust, name, onLoad, onError) {
    var s = document.createElement('script');
    s.src = base + '/js/' + name + '.js' + (bust ? '?t=' + Date.now() : '');
    s.onload = onLoad;
    s.onerror = onError;
    document.body.appendChild(s);
  }

  // Load entries one after another; from the local server first in dev mode.
  var base = dev ? DEV : PROD;
  if (dev) console.info('[pod-candy] dev mode: loading ' + entries.join(', ') + ' from ' + DEV + ' (turn off with ?pc-dev=0)');

  function next(i) {
    if (guarded && root.getAttribute('data-pc-flow') === 'error') return;
    if (i >= entries.length) return;
    var name = entries[i];
    load(base, base === DEV, name, function () { next(i + 1); }, function () {
      if (base === DEV) {
        console.warn('[pod-candy] local server not reachable, falling back to Webflow Cloud');
        base = PROD;
        load(PROD, false, name, function () { next(i + 1); }, function () { giveUp(name); });
      } else {
        giveUp(name);
      }
    });
  }
  next(0);
})();
