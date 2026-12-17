/*
 * Pod Candy — page script loader
 *
 * Linked once per page in Webflow (Page Settings → Before </body>):
 *   <script src="https://pod-candy.webflow.io/code/js/loader.js" data-pc-entry="express"></script>
 *
 * Normally loads /code/js/<entry>.js from Webflow Cloud.
 * In dev mode it loads the same file from a local server instead, so you can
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
  var entry = current && current.getAttribute('data-pc-entry');
  if (!entry) {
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

  // If the page script can't load at all, show whatever a page hid while
  // waiting for it (see the Express <head> snippet in README).
  function giveUp() {
    document.documentElement.classList.remove('pc-wait');
    document.documentElement.classList.add('pc-ready');
    console.warn('[pod-candy] could not load ' + entry + '.js');
  }

  function load(base, bust, onError) {
    var s = document.createElement('script');
    s.src = base + '/js/' + entry + '.js' + (bust ? '?t=' + Date.now() : '');
    s.onerror = onError || giveUp;
    document.body.appendChild(s);
  }

  if (!dev) {
    load(PROD, false);
    return;
  }

  console.info('[pod-candy] dev mode: loading ' + entry + '.js from ' + DEV + ' (turn off with ?pc-dev=0)');
  load(DEV, true, function () {
    console.warn('[pod-candy] local server not reachable, falling back to Webflow Cloud');
    load(PROD, false);
  });
})();
