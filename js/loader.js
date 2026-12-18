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

  var current = document.currentScript;
  var entries = (current && current.getAttribute('data-pc-entry') || '')
    .split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  if (!entries.length) {
    console.warn('[pod-candy] loader: missing data-pc-entry');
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

  // If the page scripts can't load, show whatever a page hid while waiting
  // for them (see the <head> snippets in README).
  function giveUp(name) {
    var root = document.documentElement;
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
