/*
 * Pod Candy — Look
 * Page: Gallery Template (/looks/<slug>). Loaded by js/loader.js with data-pc-entry="look".
 *
 * The published CMS route identifies the current look. Initial markup has no
 * usable order destination. Only a valid route unlocks both next-step links.
 * Gallery media, lightbox and Finsweet navigation remain entirely independent.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var guarded = root.hasAttribute('data-pc-flow');
  var flow = window.PodCandy && window.PodCandy.flow;

  function fail(reason) {
    if (guarded && flow) return flow.fail(reason);
    if (guarded) root.setAttribute('data-pc-flow', 'error');
    return false;
  }

  if (guarded && (!flow || root.getAttribute('data-pc-flow') !== 'loading')) {
    fail('look flow unavailable');
    return;
  }
  try {
    // The CMS template is served at /looks/<slug> only. Do not derive an
    // order from an arbitrary final pathname segment or default product.
    var match = /^\/looks\/([a-z0-9][a-z0-9-]*)\/?$/.exec(location.pathname);
    if (!match) return fail('invalid look route');
    var slug = match[1];
    var order = document.querySelector('[data-pc="order"]');
    var customize = document.querySelector('[data-pc="customize"]');
    if (!order || !customize) return fail('missing look actions');

    var params = new URLSearchParams({ from: 'look', look: slug });
    order.setAttribute('href', '/checkout?' + params.toString());
    customize.setAttribute('href', '/custom?' + params.toString());

    if (guarded) flow.ready(2);
  } catch (e) {
    fail('look initialization failed');
    throw e;
  }
})();
